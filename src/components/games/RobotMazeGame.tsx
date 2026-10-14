"use client";

import { useState, useEffect, useRef } from "react";
import { 
  ROBOT_MAZE_LEVELS, 
  MazeLevel, 
  Direction, 
  BlockType 
} from "@/lib/gamesData";
import { 
  Play, 
  RotateCcw, 
  Trash2, 
  ArrowUp, 
  CornerUpLeft, 
  CornerUpRight, 
  Repeat, 
  Star, 
  CheckCircle, 
  AlertCircle, 
  ArrowRight, 
  ChevronLeft,
  Sparkles,
  Bot
} from "lucide-react";
import toast from "react-hot-toast";
import { saveStudentGameProgress } from "@/app/actions/studentGames";

interface RobotMazeGameProps {
  onBackToLibrary: () => void;
  savedLevelsProgress?: {
    [level: number]: {
      stars: number;
      score: number;
    };
  };
}

export default function RobotMazeGame({
  onBackToLibrary,
  savedLevelsProgress = {},
}: RobotMazeGameProps) {
  const [currentLevelIdx, setCurrentLevelIdx] = useState(0);
  const currentLevel: MazeLevel = ROBOT_MAZE_LEVELS[currentLevelIdx];

  // Robot State in Grid
  const [robotPos, setRobotPos] = useState({
    row: currentLevel.start.row,
    col: currentLevel.start.col,
    dir: currentLevel.start.dir,
  });

  // Collected Stars in current run
  const [collectedStars, setCollectedStars] = useState<number[]>([]);

  // User Program Sequence
  const [programQueue, setProgramQueue] = useState<BlockType[]>([]);
  const [isRunning, setIsRunning] = useState(false);
  const [activeStepIndex, setActiveStepIndex] = useState<number | null>(null);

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

  // Unlocked levels tracker
  const [levelStarsMap, setLevelStarsMap] = useState<{ [lvl: number]: number }>(() => {
    const map: { [lvl: number]: number } = {};
    Object.entries(savedLevelsProgress).forEach(([lvl, data]) => {
      map[Number(lvl)] = data.stars;
    });
    return map;
  });

  const abortExecutionRef = useRef(false);

  // Reset grid when level changes
  useEffect(() => {
    resetLevel();
  }, [currentLevelIdx]);

  const resetLevel = () => {
    abortExecutionRef.current = true;
    setIsRunning(false);
    setActiveStepIndex(null);
    setRobotPos({
      row: currentLevel.start.row,
      col: currentLevel.start.col,
      dir: currentLevel.start.dir,
    });
    setCollectedStars([]);
    setWinModal({ show: false, stars: 3, score: 100, earnedXp: 0, isFirstClear: false });
  };

  const handleAddBlock = (block: BlockType) => {
    if (isRunning) return;
    if (programQueue.length >= currentLevel.maxBlocks + 4) {
      toast.error(`Maksimal ${currentLevel.maxBlocks + 4} balok perintah.`);
      return;
    }
    setProgramQueue((prev) => [...prev, block]);
  };

  const handleRemoveBlock = (index: number) => {
    if (isRunning) return;
    setProgramQueue((prev) => prev.filter((_, i) => i !== index));
  };

  const handleClearAll = () => {
    if (isRunning) return;
    setProgramQueue([]);
    resetLevel();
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
    return currentLevel.obstacles.some((obs) => obs.row === r && obs.col === c);
  };

  // Run the user's program step-by-step
  const handleRunCode = async () => {
    if (programQueue.length === 0) {
      toast("Susun balok perintah terlebih dahulu!", { icon: "🧩" });
      return;
    }

    resetLevel();
    await new Promise((r) => setTimeout(r, 100));

    abortExecutionRef.current = false;
    setIsRunning(true);

    let curRow = currentLevel.start.row;
    let curCol = currentLevel.start.col;
    let curDir = currentLevel.start.dir;
    const collected: number[] = [];

    // Expand loops into atomic steps for visual trace
    const executionList: Array<{ block: BlockType; stepIdx: number }> = [];
    programQueue.forEach((block, qIdx) => {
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
      if (abortExecutionRef.current) break;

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

        // Check Out of bounds
        if (
          next.row < 0 ||
          next.row >= currentLevel.gridSize.rows ||
          next.col < 0 ||
          next.col >= currentLevel.gridSize.cols
        ) {
          toast.error("Oops! Robo menabrak batas lorong server.", { id: "crash" });
          setIsRunning(false);
          setActiveStepIndex(null);
          return;
        }

        // Check Obstacle collision
        if (isObstacle(next.row, next.col)) {
          toast.error("Oops! Robo menabrak rintangan batu.", { id: "crash" });
          setIsRunning(false);
          setActiveStepIndex(null);
          return;
        }

        curRow = next.row;
        curCol = next.col;
        setRobotPos({ row: curRow, col: curCol, dir: curDir });

        // Check star collection
        currentLevel.stars.forEach((star, sIdx) => {
          if (star.row === curRow && star.col === curCol && !collected.includes(sIdx)) {
            collected.push(sIdx);
            setCollectedStars([...collected]);
          }
        });
      }

      await new Promise((resolve) => setTimeout(resolve, 450));
    }

    setIsRunning(false);
    setActiveStepIndex(null);

    // Check Win Condition: Reached Target portal?
    if (curRow === currentLevel.target.row && curCol === currentLevel.target.col) {
      // Hitung Bintang:
      // 3 Bintang = Semua bintang diambil dan jumlah balok <= maxBlocks
      // 2 Bintang = Sampai portal dan balok wajar
      // 1 Bintang = Sampai portal
      let starsCount = 1;
      const gotAllStars = collected.length === currentLevel.stars.length;
      const isEfficient = programQueue.length <= currentLevel.maxBlocks;

      if (gotAllStars && isEfficient) {
        starsCount = 3;
      } else if (gotAllStars || isEfficient) {
        starsCount = 2;
      }

      const score = starsCount * 50;

      // Simpan Progres Aman ke Server Action
      const saveRes = await saveStudentGameProgress({
        gameKey: "robot-maze",
        level: currentLevel.levelNumber,
        stars: starsCount,
        score,
      });

      setLevelStarsMap((prev) => ({
        ...prev,
        [currentLevel.levelNumber]: Math.max(prev[currentLevel.levelNumber] || 0, starsCount),
      }));

      setWinModal({
        show: true,
        stars: starsCount,
        score,
        earnedXp: saveRes.earnedXp,
        isFirstClear: saveRes.isFirstClear,
      });
    } else {
      toast("Robo belum mencapai portal tujuan. Coba periksa kembali alur balokmu!", {
        icon: "🧭",
      });
    }
  };

  const handleNextLevel = () => {
    setWinModal({ show: false, stars: 3, score: 100, earnedXp: 0, isFirstClear: false });
    if (currentLevelIdx < ROBOT_MAZE_LEVELS.length - 1) {
      setCurrentLevelIdx((prev) => prev + 1);
    } else {
      toast.success("Hebat! Kamu telah menamatkan semua level Petualangan Robot!");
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
              <span className="text-xs font-black px-2.5 py-0.5 rounded-full bg-indigo-100 text-indigo-700">
                Level {currentLevel.levelNumber} dari {ROBOT_MAZE_LEVELS.length}
              </span>
              <span className="text-xs text-gray-400">Target: Portal Keluar</span>
            </div>
            <h2 className="text-lg font-extrabold text-gray-900">{currentLevel.title}</h2>
          </div>
        </div>

        {/* Level Selector Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0">
          {ROBOT_MAZE_LEVELS.map((lvl, idx) => {
            const isUnlocked = idx === 0 || (levelStarsMap[idx] && levelStarsMap[idx] > 0);
            const isCurrent = idx === currentLevelIdx;
            const stars = levelStarsMap[lvl.levelNumber] || 0;

            return (
              <button
                key={lvl.levelNumber}
                disabled={!isUnlocked || isRunning}
                onClick={() => setCurrentLevelIdx(idx)}
                className={`px-3 py-1.5 rounded-xl font-bold text-xs flex items-center gap-1 transition-all ${
                  isCurrent
                    ? "bg-indigo-600 text-white shadow-md shadow-indigo-600/30 scale-105"
                    : isUnlocked
                    ? "bg-gray-100 text-gray-700 hover:bg-gray-200"
                    : "bg-gray-50 text-gray-300 cursor-not-allowed"
                }`}
              >
                <span>Lvl {lvl.levelNumber}</span>
                {stars > 0 && <Star className="w-3 h-3 fill-amber-400 text-amber-400" />}
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Game Interface (Split: Grid Arena vs Coding Deck) */}
      <div className="grid grid-cols-1 lg:grid-cols-[1fr_380px] gap-6 items-start">
        {/* Left Arena: Grid Visualizer */}
        <div className="bg-white rounded-3xl border border-gray-100 p-5 sm:p-6 shadow-sm flex flex-col items-center">
          <div className="w-full flex items-center justify-between mb-3 text-xs text-gray-500">
            <span className="font-semibold flex items-center gap-1">
              <Bot className="w-4 h-4 text-indigo-600" />
              Arena Laboratorium Server
            </span>
            <span className="bg-amber-50 text-amber-700 px-2.5 py-1 rounded-lg font-bold">
              Bintang: {collectedStars.length}/{currentLevel.stars.length}
            </span>
          </div>

          {/* Grid Container */}
          <div
            className="grid gap-2 bg-slate-900 p-3 sm:p-4 rounded-3xl shadow-inner border-4 border-slate-800"
            style={{
              gridTemplateColumns: `repeat(${currentLevel.gridSize.cols}, minmax(0, 1fr))`,
              width: "100%",
              maxWidth: "420px",
              aspectRatio: `${currentLevel.gridSize.cols} / ${currentLevel.gridSize.rows}`,
            }}
          >
            {Array.from({ length: currentLevel.gridSize.rows }).map((_, rIdx) =>
              Array.from({ length: currentLevel.gridSize.cols }).map((_, cIdx) => {
                const isRoboHere = robotPos.row === rIdx && robotPos.col === cIdx;
                const isExitPortal = currentLevel.target.row === rIdx && currentLevel.target.col === cIdx;
                const obstacle = isObstacle(rIdx, cIdx);
                const starIdx = currentLevel.stars.findIndex((s) => s.row === rIdx && s.col === cIdx);
                const hasStar = starIdx !== -1 && !collectedStars.includes(starIdx);

                // Rotasi panah robot
                const rotationDeg =
                  robotPos.dir === "UP" ? 0 : robotPos.dir === "RIGHT" ? 90 : robotPos.dir === "DOWN" ? 180 : 270;

                return (
                  <div
                    key={`${rIdx}-${cIdx}`}
                    className={`rounded-xl flex items-center justify-center relative transition-all duration-300 aspect-square ${
                      obstacle
                        ? "bg-stone-700 border border-stone-600 shadow-md"
                        : isExitPortal
                        ? "bg-violet-900/60 border-2 border-dashed border-violet-400"
                        : "bg-slate-800/70 border border-slate-700/50"
                    }`}
                  >
                    {/* Obstacle Icon */}
                    {obstacle && <span className="text-sm select-none">🧱</span>}

                    {/* Exit Portal Icon */}
                    {isExitPortal && !isRoboHere && (
                      <div className="w-8 h-8 rounded-full bg-violet-500/30 border-2 border-violet-400 animate-pulse flex items-center justify-center text-xs">
                        🌀
                      </div>
                    )}

                    {/* Star Coin */}
                    {hasStar && !isRoboHere && (
                      <Star className="w-5 h-5 fill-amber-400 text-amber-400 animate-bounce" />
                    )}

                    {/* Robot Sprite */}
                    {isRoboHere && (
                      <div
                        className="w-9 h-9 sm:w-10 sm:h-10 rounded-2xl bg-indigo-600 border-2 border-indigo-300 shadow-lg shadow-indigo-500/50 flex items-center justify-center text-white transition-transform duration-300 z-10"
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

          {/* Hint Card */}
          <div className="w-full mt-4 p-3 bg-indigo-50/70 rounded-2xl border border-indigo-100 flex items-start gap-2 text-xs text-indigo-900">
            <span className="font-bold shrink-0">💡 Petunjuk:</span>
            <span>{currentLevel.hint}</span>
          </div>
        </div>

        {/* Right Coding Deck: Toolbox & Queue */}
        <div className="bg-white rounded-3xl border border-gray-100 p-5 sm:p-6 shadow-sm flex flex-col gap-5">
          {/* Toolbox Balok Perintah */}
          <div>
            <h3 className="font-bold text-gray-900 text-xs sm:text-sm uppercase tracking-wider mb-2.5 flex items-center gap-1.5">
              <span>Toolbox Balok Perintah</span>
              <span className="text-gray-400 font-normal text-[11px]">(Klik untuk pasang)</span>
            </h3>

            <div className="grid grid-cols-2 gap-2">
              {currentLevel.allowedBlocks.includes("MOVE") && (
                <button
                  disabled={isRunning}
                  onClick={() => handleAddBlock("MOVE")}
                  className="p-3 rounded-2xl bg-indigo-50 hover:bg-indigo-100 active:scale-95 text-indigo-800 font-bold text-xs flex items-center gap-2 border border-indigo-100 transition-all shadow-xs"
                >
                  <ArrowUp className="w-4 h-4 text-indigo-600" />
                  <span>Maju 1 Langkah</span>
                </button>
              )}

              {currentLevel.allowedBlocks.includes("TURN_LEFT") && (
                <button
                  disabled={isRunning}
                  onClick={() => handleAddBlock("TURN_LEFT")}
                  className="p-3 rounded-2xl bg-amber-50 hover:bg-amber-100 active:scale-95 text-amber-800 font-bold text-xs flex items-center gap-2 border border-amber-100 transition-all shadow-xs"
                >
                  <CornerUpLeft className="w-4 h-4 text-amber-600" />
                  <span>Belok Kiri ↩️</span>
                </button>
              )}

              {currentLevel.allowedBlocks.includes("TURN_RIGHT") && (
                <button
                  disabled={isRunning}
                  onClick={() => handleAddBlock("TURN_RIGHT")}
                  className="p-3 rounded-2xl bg-amber-50 hover:bg-amber-100 active:scale-95 text-amber-800 font-bold text-xs flex items-center gap-2 border border-amber-100 transition-all shadow-xs"
                >
                  <CornerUpRight className="w-4 h-4 text-amber-600" />
                  <span>Belok Kanan ↪️</span>
                </button>
              )}

              {currentLevel.allowedBlocks.includes("LOOP_2") && (
                <button
                  disabled={isRunning}
                  onClick={() => handleAddBlock("LOOP_2")}
                  className="p-3 rounded-2xl bg-purple-50 hover:bg-purple-100 active:scale-95 text-purple-800 font-bold text-xs flex items-center gap-2 border border-purple-100 transition-all shadow-xs col-span-2 sm:col-span-1"
                >
                  <Repeat className="w-4 h-4 text-purple-600" />
                  <span>Ulangi 2x (Maju)</span>
                </button>
              )}

              {currentLevel.allowedBlocks.includes("LOOP_3") && (
                <button
                  disabled={isRunning}
                  onClick={() => handleAddBlock("LOOP_3")}
                  className="p-3 rounded-2xl bg-purple-50 hover:bg-purple-100 active:scale-95 text-purple-800 font-bold text-xs flex items-center gap-2 border border-purple-100 transition-all shadow-xs col-span-2 sm:col-span-1"
                >
                  <Repeat className="w-4 h-4 text-purple-600" />
                  <span>Ulangi 3x (Maju)</span>
                </button>
              )}
            </div>
          </div>

          {/* Program Execution Queue */}
          <div className="flex-1 min-h-[160px] flex flex-col">
            <div className="flex items-center justify-between mb-2">
              <span className="font-bold text-xs text-gray-700">
                Alur Program ({programQueue.length}/{currentLevel.maxBlocks} Balok Ideal)
              </span>
              {programQueue.length > 0 && (
                <button
                  disabled={isRunning}
                  onClick={handleClearAll}
                  className="text-[11px] text-red-500 hover:text-red-700 font-bold flex items-center gap-1"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  Hapus Semua
                </button>
              )}
            </div>

            <div className="bg-gray-50 rounded-2xl p-3 border border-gray-100 min-h-[130px] max-h-[220px] overflow-y-auto flex flex-col gap-1.5">
              {programQueue.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center text-gray-400 py-6 text-xs">
                  <span>Belum ada balok perintah.</span>
                  <span className="text-[11px] mt-0.5">Pilih balok di atas untuk mulai menyusun.</span>
                </div>
              ) : (
                programQueue.map((block, idx) => (
                  <div
                    key={idx}
                    onClick={() => handleRemoveBlock(idx)}
                    className={`px-3 py-2 rounded-xl text-xs font-bold flex items-center justify-between cursor-pointer transition-all ${
                      activeStepIndex === idx
                        ? "bg-indigo-600 text-white shadow-md scale-102"
                        : "bg-white hover:bg-red-50 hover:text-red-600 text-gray-700 border border-gray-200/80 shadow-2xs"
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] w-4 text-gray-400 font-mono">{idx + 1}.</span>
                      {block === "MOVE" && <span>⬆️ Maju 1 Langkah</span>}
                      {block === "TURN_LEFT" && <span>↩️ Belok Kiri</span>}
                      {block === "TURN_RIGHT" && <span>↪️ Belok Kanan</span>}
                      {block === "LOOP_2" && <span>🔁 Ulangi Maju 2x</span>}
                      {block === "LOOP_3" && <span>🔁 Ulangi Maju 3x</span>}
                    </div>
                    <span className="text-[10px] opacity-60">✕</span>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex items-center gap-2 pt-2 border-t border-gray-100">
            <button
              disabled={isRunning}
              onClick={resetLevel}
              className="p-3.5 rounded-2xl border border-gray-200 hover:bg-gray-100 text-gray-600 font-bold text-xs transition-colors"
              title="Reset Posisi Robot"
            >
              <RotateCcw className="w-5 h-5" />
            </button>

            <button
              disabled={isRunning || programQueue.length === 0}
              onClick={handleRunCode}
              className="flex-1 py-3.5 px-4 rounded-2xl bg-emerald-600 hover:bg-emerald-700 active:scale-95 disabled:opacity-60 text-white font-extrabold text-sm flex items-center justify-center gap-2 shadow-lg shadow-emerald-600/25 transition-all"
            >
              <Play className={`w-5 h-5 fill-white ${isRunning ? "animate-spin" : ""}`} />
              <span>{isRunning ? "Mengeksekusi..." : "Jalankan Kode ▶️"}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Victory Celebration Modal */}
      {winModal.show && (
        <div className="fixed inset-0 z-[130] bg-gray-950/70 backdrop-blur-sm p-4 flex items-center justify-center animate-in fade-in">
          <div className="bg-white rounded-3xl w-full max-w-sm overflow-hidden shadow-2xl border border-gray-100 p-6 flex flex-col items-center text-center animate-in zoom-in-95">
            <div className="w-16 h-16 rounded-3xl bg-amber-100 text-amber-600 flex items-center justify-center mb-3 shadow-lg shadow-amber-500/20">
              <Sparkles className="w-8 h-8" />
            </div>

            <h3 className="text-xl font-black text-gray-900">Misi Berhasil! 🎉</h3>
            <p className="text-xs text-gray-500 mt-1">Robo-231 berhasil mencapai portal dengan aman.</p>

            {/* Stars Rating */}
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

            {/* XP Badge */}
            {winModal.isFirstClear && winModal.earnedXp > 0 && (
              <div className="px-4 py-2 rounded-2xl bg-indigo-50 border border-indigo-100 text-indigo-700 font-extrabold text-xs mb-4">
                +{winModal.earnedXp} XP Koding Ditambahkan ke Profilmu!
              </div>
            )}

            <div className="flex gap-2 w-full">
              <button
                onClick={resetLevel}
                className="flex-1 py-3 bg-gray-100 hover:bg-gray-200 text-gray-700 font-bold text-xs rounded-xl transition-colors"
              >
                Ulangi
              </button>
              <button
                onClick={handleNextLevel}
                className="flex-1 py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-extrabold text-xs rounded-xl shadow-md transition-colors flex items-center justify-center gap-1.5"
              >
                <span>Lanjut</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
