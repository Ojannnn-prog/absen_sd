"use client";

import { useState, useEffect, useRef } from "react";
import { 
  BUG_HUNTER_CASES, 
  BugHunterCase, 
  Direction, 
  BlockType 
} from "@/lib/gamesData";
import { 
  Search, 
  Wrench, 
  Play, 
  RotateCcw, 
  Trash2, 
  Star, 
  ArrowRight, 
  ChevronLeft, 
  AlertTriangle, 
  CheckCircle2, 
  ArrowUp, 
  CornerUpLeft, 
  CornerUpRight, 
  Repeat,
  ShieldAlert,
  Sparkles
} from "lucide-react";
import toast from "react-hot-toast";
import { saveStudentGameProgress } from "@/app/actions/studentGames";

interface BugHunterGameProps {
  onBackToLibrary: () => void;
  savedLevelsProgress?: {
    [level: number]: {
      stars: number;
      score: number;
    };
  };
}

export default function BugHunterGame({
  onBackToLibrary,
  savedLevelsProgress = {},
}: BugHunterGameProps) {
  const [currentCaseIdx, setCurrentCaseIdx] = useState(0);
  const currentCase: BugHunterCase = BUG_HUNTER_CASES[currentCaseIdx];

  // User's working code sequence
  const [codeBlocks, setCodeBlocks] = useState<BlockType[]>([...currentCase.buggyBlocks]);
  const [selectedBlockIdx, setSelectedBlockIdx] = useState<number | null>(null);

  // Simulation State
  const [robotPos, setRobotPos] = useState({
    row: currentCase.start.row,
    col: currentCase.start.col,
    dir: currentCase.start.dir,
  });
  const [isSimulating, setIsSimulating] = useState(false);
  const [activeStepIndex, setActiveStepIndex] = useState<number | null>(null);
  const [simulationStatus, setSimulationStatus] = useState<"IDLE" | "CRASHED" | "SUCCESS">("IDLE");
  const [crashMessage, setCrashMessage] = useState<string>("");

  // Victory Dialog State
  const [winModal, setWinModal] = useState<{
    show: boolean;
    stars: number;
    score: number;
    earnedXp: number;
    isFirstClear: boolean;
  }>({
    show: false,
    stars: 3,
    score: 100,
    earnedXp: 0,
    isFirstClear: false,
  });

  const [caseStarsMap, setCaseStarsMap] = useState<{ [lvl: number]: number }>(() => {
    const map: { [lvl: number]: number } = {};
    Object.entries(savedLevelsProgress).forEach(([lvl, data]) => {
      map[Number(lvl)] = data.stars;
    });
    return map;
  });

  const abortSimulationRef = useRef(false);

  // Reset when switching case
  useEffect(() => {
    resetCase();
  }, [currentCaseIdx]);

  const resetCase = () => {
    abortSimulationRef.current = true;
    setIsSimulating(false);
    setActiveStepIndex(null);
    setCodeBlocks([...currentCase.buggyBlocks]);
    setSelectedBlockIdx(null);
    setRobotPos({
      row: currentCase.start.row,
      col: currentCase.start.col,
      dir: currentCase.start.dir,
    });
    setSimulationStatus("IDLE");
    setCrashMessage("");
    setWinModal({ show: false, stars: 3, score: 100, earnedXp: 0, isFirstClear: false });
  };

  // Direction helpers
  const turnLeft = (dir: Direction): Direction => {
    if (dir === "UP") return "LEFT";
    if (dir === "LEFT") return "DOWN";
    if (dir === "DOWN") return "RIGHT";
    return "UP";
  };

  const turnRight = (dir: Direction): Direction => {
    if (dir === "UP") return "RIGHT";
    if (dir === "RIGHT") return "DOWN";
    if (dir === "DOWN") return "LEFT";
    return "UP";
  };

  const getNextPos = (row: number, col: number, dir: Direction) => {
    if (dir === "UP") return { row: row - 1, col };
    if (dir === "DOWN") return { row: row + 1, col };
    if (dir === "LEFT") return { row, col: col - 1 };
    return { row, col: col + 1 };
  };

  const isObstacle = (r: number, c: number) => {
    return currentCase.obstacles.some((obs) => obs.row === r && obs.col === c);
  };

  // Replace selected block with a new instruction
  const handleReplaceBlock = (newBlock: BlockType) => {
    if (selectedBlockIdx === null || isSimulating) return;
    const updated = [...codeBlocks];
    updated[selectedBlockIdx] = newBlock;
    setCodeBlocks(updated);
    toast.success("Balok berhasil diganti! Uji simulasi lagi.");
  };

  const handleDeleteSelectedBlock = () => {
    if (selectedBlockIdx === null || isSimulating) return;
    const updated = codeBlocks.filter((_, idx) => idx !== selectedBlockIdx);
    setCodeBlocks(updated);
    setSelectedBlockIdx(null);
    toast("Balok error telah dihapus.", { icon: "🗑️" });
  };

  const handleAppendBlock = (newBlock: BlockType) => {
    if (isSimulating) return;
    if (codeBlocks.length >= 10) {
      toast.error("Maksimal 10 balok instruksi.");
      return;
    }
    setCodeBlocks((prev) => [...prev, newBlock]);
  };

  // Run simulation of current codeBlocks
  const runSimulation = async (isTestingFix: boolean) => {
    abortSimulationRef.current = false;
    setIsSimulating(true);
    setSimulationStatus("IDLE");
    setCrashMessage("");

    setRobotPos({
      row: currentCase.start.row,
      col: currentCase.start.col,
      dir: currentCase.start.dir,
    });

    await new Promise((r) => setTimeout(r, 100));

    let curRow = currentCase.start.row;
    let curCol = currentCase.start.col;
    let curDir = currentCase.start.dir;

    const executionList: Array<{ block: BlockType; stepIdx: number }> = [];
    codeBlocks.forEach((block, qIdx) => {
      if (block === "LOOP_2") {
        executionList.push({ block: "MOVE", stepIdx: qIdx });
        executionList.push({ block: "MOVE", stepIdx: qIdx });
      } else if (block === "LOOP_3") {
        executionList.push({ block: "MOVE", stepIdx: qIdx });
        executionList.push({ block: "MOVE", stepIdx: qIdx });
        executionList.push({ block: "MOVE", stepIdx: qIdx });
      } else {
        executionList.push({ block, stepIdx: qIdx });
      }
    });

    for (let i = 0; i < executionList.length; i++) {
      if (abortSimulationRef.current) break;

      const { block, stepIdx } = executionList[i];
      setActiveStepIndex(stepIdx);

      if (block === "TURN_LEFT") {
        curDir = turnLeft(curDir);
        setRobotPos({ row: curRow, col: curCol, dir: curDir });
      } else if (block === "TURN_RIGHT") {
        curDir = turnRight(curDir);
        setRobotPos({ row: curRow, col: curCol, dir: curDir });
      } else if (block === "MOVE") {
        const next = getNextPos(curRow, curCol, curDir);

        // Collision or Out of Bounds
        if (
          next.row < 0 ||
          next.row >= currentCase.gridSize.rows ||
          next.col < 0 ||
          next.col >= currentCase.gridSize.cols ||
          isObstacle(next.row, next.col)
        ) {
          setIsSimulating(false);
          setActiveStepIndex(null);
          setSimulationStatus("CRASHED");
          setCrashMessage("Robot menabrak pembatas di langkah ini! Ada instruksi yang salah.");
          toast.error("Bug Terdeteksi! Terjadi tabrakan di petak tersebut.", { id: "crash" });
          return;
        }

        curRow = next.row;
        curCol = next.col;
        setRobotPos({ row: curRow, col: curCol, dir: curDir });
      }

      await new Promise((resolve) => setTimeout(resolve, 450));
    }

    setIsSimulating(false);
    setActiveStepIndex(null);

    // Check if reached destination
    if (curRow === currentCase.target.row && curCol === currentCase.target.col) {
      setSimulationStatus("SUCCESS");

      if (isTestingFix) {
        // Kasus Solved!
        const starsCount = 3;
        const score = 150;

        const saveRes = await saveStudentGameProgress({
          gameKey: "bug-hunter",
          level: currentCase.caseNumber,
          stars: starsCount,
          score,
        });

        setCaseStarsMap((prev) => ({
          ...prev,
          [currentCase.caseNumber]: Math.max(prev[currentCase.caseNumber] || 0, starsCount),
        }));

        setWinModal({
          show: true,
          stars: starsCount,
          score,
          earnedXp: saveRes.earnedXp,
          isFirstClear: saveRes.isFirstClear,
        });
      } else {
        toast.success("Kode ini sudah benar dan mencapai target!");
      }
    } else {
      setSimulationStatus("CRASHED");
      setCrashMessage("Robot berhenti sebelum mencapai portal. Jumlah langkah masih kurang tepat!");
      toast("Robot belum sampai tujuan. Periksa kembali balok perintah!", { icon: "🔍" });
    }
  };

  const handleNextCase = () => {
    setWinModal({ show: false, stars: 3, score: 100, earnedXp: 0, isFirstClear: false });
    if (currentCaseIdx < BUG_HUNTER_CASES.length - 1) {
      setCurrentCaseIdx((prev) => prev + 1);
    } else {
      toast.success("Luar Biasa! Semua kasus Detektif Bug telah terpecahkan!");
      onBackToLibrary();
    }
  };

  return (
    <div className="w-full flex flex-col gap-6">
      {/* Top Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white p-4 rounded-2xl border border-gray-100 shadow-sm">
        <div className="flex items-center gap-3">
          <button
            onClick={onBackToLibrary}
            className="p-2 rounded-xl hover:bg-gray-100 text-gray-500 hover:text-gray-900 transition-colors"
            title="Kembali ke Library"
          >
            <ChevronLeft className="w-6 h-6" />
          </button>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-black px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-800">
                Kasus {currentCase.caseNumber} dari {BUG_HUNTER_CASES.length}
              </span>
              <span className="text-xs text-gray-400">Misi: Temukan & Perbaiki Bug</span>
            </div>
            <h2 className="text-lg font-extrabold text-gray-900">{currentCase.title}</h2>
          </div>
        </div>

        {/* Case Selector Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0">
          {BUG_HUNTER_CASES.map((item, idx) => {
            const isUnlocked = idx === 0 || (caseStarsMap[idx] && caseStarsMap[idx] > 0);
            const isCurrent = idx === currentCaseIdx;
            const stars = caseStarsMap[item.caseNumber] || 0;

            return (
              <button
                key={item.caseNumber}
                disabled={!isUnlocked || isSimulating}
                onClick={() => setCurrentCaseIdx(idx)}
                className={`px-3 py-1.5 rounded-xl font-bold text-xs flex items-center gap-1 transition-all ${
                  isCurrent
                    ? "bg-amber-600 text-white shadow-md shadow-amber-600/30 scale-105"
                    : isUnlocked
                    ? "bg-gray-100 text-gray-700 hover:bg-gray-200"
                    : "bg-gray-50 text-gray-300 cursor-not-allowed"
                }`}
              >
                <span>Kasus {item.caseNumber}</span>
                {stars > 0 && <Star className="w-3 h-3 fill-amber-400 text-amber-400" />}
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Detective Interface */}
      <div className="grid grid-cols-1 lg:grid-cols-[1fr_400px] gap-6 items-start">
        {/* Left: Simulation Grid & Case Report */}
        <div className="bg-white rounded-3xl border border-gray-100 p-5 sm:p-6 shadow-sm flex flex-col gap-4">
          {/* Scenario Dossier */}
          <div className="p-4 rounded-2xl bg-amber-50/80 border border-amber-200/80 flex items-start gap-3">
            <div className="p-2.5 rounded-xl bg-amber-500 text-white shrink-0 mt-0.5">
              <ShieldAlert className="w-5 h-5" />
            </div>
            <div className="text-xs">
              <h3 className="font-extrabold text-amber-950 text-sm mb-0.5">Laporan Kasus Error:</h3>
              <p className="text-amber-900 leading-relaxed">{currentCase.scenario}</p>
            </div>
          </div>

          {/* Grid Visualizer */}
          <div className="flex flex-col items-center">
            <div
              className="grid gap-2 bg-slate-900 p-3 sm:p-4 rounded-3xl shadow-inner border-4 border-slate-800"
              style={{
                gridTemplateColumns: `repeat(${currentCase.gridSize.cols}, minmax(0, 1fr))`,
                width: "100%",
                maxWidth: "380px",
                aspectRatio: `${currentCase.gridSize.cols} / ${currentCase.gridSize.rows}`,
              }}
            >
              {Array.from({ length: currentCase.gridSize.rows }).map((_, rIdx) =>
                Array.from({ length: currentCase.gridSize.cols }).map((_, cIdx) => {
                  const isRoboHere = robotPos.row === rIdx && robotPos.col === cIdx;
                  const isTarget = currentCase.target.row === rIdx && currentCase.target.col === cIdx;
                  const obstacle = isObstacle(rIdx, cIdx);

                  const rotationDeg =
                    robotPos.dir === "UP" ? 0 : robotPos.dir === "RIGHT" ? 90 : robotPos.dir === "DOWN" ? 180 : 270;

                  return (
                    <div
                      key={`${rIdx}-${cIdx}`}
                      className={`rounded-xl flex items-center justify-center relative aspect-square ${
                        obstacle
                          ? "bg-rose-950/80 border border-rose-800 shadow-md text-sm"
                          : isTarget
                          ? "bg-emerald-950/70 border-2 border-dashed border-emerald-400"
                          : "bg-slate-800/70 border border-slate-700/50"
                      }`}
                    >
                      {obstacle && <span>⚠️</span>}
                      {isTarget && !isRoboHere && (
                        <div className="w-7 h-7 rounded-full bg-emerald-500/30 border border-emerald-400 animate-pulse flex items-center justify-center text-xs">
                          🎯
                        </div>
                      )}
                      {isRoboHere && (
                        <div
                          className="w-9 h-9 rounded-2xl bg-amber-500 border-2 border-amber-200 shadow-md flex items-center justify-center text-white transition-transform duration-300 z-10"
                          style={{ transform: `rotate(${rotationDeg}deg)` }}
                        >
                          <ArrowUp className="w-5 h-5" />
                        </div>
                      )}
                    </div>
                  );
                })
              )}
            </div>
          </div>

          {/* Simulation Status Feedback */}
          {simulationStatus === "CRASHED" && (
            <div className="p-3 bg-red-50 border border-red-200 rounded-2xl flex items-start gap-2 text-xs text-red-700">
              <AlertTriangle className="w-4 h-4 shrink-0 text-red-600 mt-0.5" />
              <div>
                <span className="font-bold">Kecelakaan Terjadi!</span>
                <p className="mt-0.5">{crashMessage}</p>
              </div>
            </div>
          )}

          {simulationStatus === "SUCCESS" && (
            <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-2xl flex items-center gap-2 text-xs font-bold text-emerald-800">
              <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600" />
              <span>Luar biasa! Jalur berhasil diperbaiki tanpa ada tabrakan.</span>
            </div>
          )}
        </div>

        {/* Right: Code Inspector & Debugging Tools */}
        <div className="bg-white rounded-3xl border border-gray-100 p-5 sm:p-6 shadow-sm flex flex-col gap-5">
          {/* Code Inspection List */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <h3 className="font-bold text-gray-900 text-xs sm:text-sm uppercase tracking-wider flex items-center gap-1.5">
                <Search className="w-4 h-4 text-amber-600" />
                <span>Barisan Kode Program</span>
              </h3>
              <span className="text-[11px] text-gray-400">Klik balok untuk edit/hapus</span>
            </div>

            <div className="bg-gray-900 rounded-2xl p-3 border border-gray-800 space-y-1.5 min-h-[160px] max-h-[240px] overflow-y-auto">
              {codeBlocks.map((block, idx) => {
                const isSelected = selectedBlockIdx === idx;
                const isCurrentStep = activeStepIndex === idx;

                return (
                  <div
                    key={idx}
                    onClick={() => !isSimulating && setSelectedBlockIdx(idx)}
                    className={`px-3 py-2 rounded-xl text-xs font-mono font-bold flex items-center justify-between cursor-pointer transition-all ${
                      isCurrentStep
                        ? "bg-amber-500 text-white shadow-md scale-102"
                        : isSelected
                        ? "bg-indigo-600 text-white ring-2 ring-indigo-400"
                        : "bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700"
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <span className="text-gray-500 text-[10px] w-4">#{idx + 1}</span>
                      {block === "MOVE" && <span>⬆️ moveForward()</span>}
                      {block === "TURN_LEFT" && <span>↩️ turnLeft()</span>}
                      {block === "TURN_RIGHT" && <span>↪️ turnRight()</span>}
                      {block === "LOOP_2" && <span>🔁 repeat(2x, move)</span>}
                      {block === "LOOP_3" && <span>🔁 repeat(3x, move)</span>}
                    </div>

                    {isSelected && (
                      <span className="text-[10px] bg-indigo-500 px-1.5 py-0.5 rounded text-white">
                        Dipilih
                      </span>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Detective Repair Box */}
          <div className="p-4 rounded-2xl bg-gray-50 border border-gray-100 flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-gray-700 flex items-center gap-1.5">
                <Wrench className="w-3.5 h-3.5 text-indigo-600" />
                {selectedBlockIdx !== null
                  ? `Ganti Balok #${selectedBlockIdx + 1}:`
                  : "Tambah Balok ke Akhir:"}
              </span>
              {selectedBlockIdx !== null && (
                <button
                  disabled={isSimulating}
                  onClick={handleDeleteSelectedBlock}
                  className="text-xs text-red-500 hover:text-red-700 font-bold flex items-center gap-1 transition-colors"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  Hapus Balok Ini
                </button>
              )}
            </div>

            {/* Quick Action Palette */}
            <div className="grid grid-cols-2 gap-2">
              <button
                disabled={isSimulating}
                onClick={() =>
                  selectedBlockIdx !== null
                    ? handleReplaceBlock("MOVE")
                    : handleAppendBlock("MOVE")
                }
                className="p-2.5 rounded-xl bg-white hover:bg-indigo-50 active:scale-95 text-gray-700 font-bold text-xs flex items-center gap-1.5 border border-gray-200 transition-all"
              >
                <ArrowUp className="w-3.5 h-3.5 text-indigo-600" />
                <span>Maju 1 Langkah</span>
              </button>

              <button
                disabled={isSimulating}
                onClick={() =>
                  selectedBlockIdx !== null
                    ? handleReplaceBlock("TURN_LEFT")
                    : handleAppendBlock("TURN_LEFT")
                }
                className="p-2.5 rounded-xl bg-white hover:bg-amber-50 active:scale-95 text-gray-700 font-bold text-xs flex items-center gap-1.5 border border-gray-200 transition-all"
              >
                <CornerUpLeft className="w-3.5 h-3.5 text-amber-600" />
                <span>Belok Kiri ↩️</span>
              </button>

              <button
                disabled={isSimulating}
                onClick={() =>
                  selectedBlockIdx !== null
                    ? handleReplaceBlock("TURN_RIGHT")
                    : handleAppendBlock("TURN_RIGHT")
                }
                className="p-2.5 rounded-xl bg-white hover:bg-amber-50 active:scale-95 text-gray-700 font-bold text-xs flex items-center gap-1.5 border border-gray-200 transition-all"
              >
                <CornerUpRight className="w-3.5 h-3.5 text-amber-600" />
                <span>Belok Kanan ↪️</span>
              </button>

              <button
                disabled={isSimulating}
                onClick={() =>
                  selectedBlockIdx !== null
                    ? handleReplaceBlock("LOOP_2")
                    : handleAppendBlock("LOOP_2")
                }
                className="p-2.5 rounded-xl bg-white hover:bg-purple-50 active:scale-95 text-gray-700 font-bold text-xs flex items-center gap-1.5 border border-gray-200 transition-all"
              >
                <Repeat className="w-3.5 h-3.5 text-purple-600" />
                <span>Ulangi 2x</span>
              </button>
            </div>
          </div>

          {/* Action Simulation Buttons */}
          <div className="flex flex-col sm:flex-row gap-2 pt-2 border-t border-gray-100">
            <button
              disabled={isSimulating}
              onClick={() => runSimulation(false)}
              className="py-3 px-4 rounded-xl border border-gray-300 hover:bg-gray-100 font-bold text-xs text-gray-700 flex items-center justify-center gap-1.5 transition-colors"
            >
              <Search className="w-4 h-4 text-amber-600" />
              <span>Simulasi Bug 🔍</span>
            </button>

            <button
              disabled={isSimulating}
              onClick={() => runSimulation(true)}
              className="flex-1 py-3 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 active:scale-95 text-white font-extrabold text-xs sm:text-sm flex items-center justify-center gap-2 shadow-lg shadow-emerald-600/25 transition-all"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>Uji Solusi Perbaikan ✅</span>
            </button>
          </div>
        </div>
      </div>

      {/* Case Solved Victory Modal */}
      {winModal.show && (
        <div className="fixed inset-0 z-[130] bg-gray-950/70 backdrop-blur-sm p-4 flex items-center justify-center animate-in fade-in">
          <div className="bg-white rounded-3xl w-full max-w-sm overflow-hidden shadow-2xl border border-gray-100 p-6 flex flex-col items-center text-center animate-in zoom-in-95">
            <div className="w-16 h-16 rounded-3xl bg-emerald-100 text-emerald-600 flex items-center justify-center mb-3 shadow-lg shadow-emerald-500/20">
              <Sparkles className="w-8 h-8" />
            </div>

            <h3 className="text-xl font-black text-gray-900">Kasus Terpecahkan! 🎉</h3>
            <p className="text-xs text-gray-500 mt-1">Bug berhasil ditemukan dan kode mesin kini berjalan sempurna.</p>

            {/* Stars */}
            <div className="flex items-center gap-2 my-4">
              {[1, 2, 3].map((s) => (
                <Star
                  key={s}
                  className={`w-9 h-9 ${
                    s <= winModal.stars ? "fill-amber-400 text-amber-400 animate-bounce" : "text-gray-200"
                  }`}
                />
              ))}
            </div>

            {winModal.isFirstClear && winModal.earnedXp > 0 && (
              <div className="px-4 py-2 rounded-2xl bg-amber-50 border border-amber-100 text-amber-800 font-extrabold text-xs mb-4">
                +{winModal.earnedXp} XP Detektif Koding Ditambahkan!
              </div>
            )}

            <div className="flex gap-2 w-full">
              <button
                onClick={resetCase}
                className="flex-1 py-3 bg-gray-100 hover:bg-gray-200 text-gray-700 font-bold text-xs rounded-xl transition-colors"
              >
                Uji Ulang
              </button>
              <button
                onClick={handleNextCase}
                className="flex-1 py-3 bg-amber-600 hover:bg-amber-700 text-white font-extrabold text-xs rounded-xl shadow-md transition-colors flex items-center justify-center gap-1.5"
              >
                <span>Kasus Selanjutnya</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
