"use client";

import { useState, useEffect } from "react";
import { PIXEL_ARTIST_LEVELS, PixelLevel } from "@/lib/gamesData";
import { 
  Palette, 
  RotateCcw, 
  CheckCircle2, 
  Star, 
  Sparkles, 
  ChevronLeft, 
  Lightbulb, 
  ArrowRight,
  Eye,
  Eraser,
  HelpCircle
} from "lucide-react";
import toast from "react-hot-toast";
import { saveStudentGameProgress } from "@/app/actions/studentGames";

interface PixelArtistGameProps {
  onBackToLibrary: () => void;
  savedLevelsProgress?: {
    [level: number]: {
      stars: number;
      score: number;
    };
  };
}

export default function PixelArtistGame({
  onBackToLibrary,
  savedLevelsProgress = {},
}: PixelArtistGameProps) {
  const [currentLevelIdx, setCurrentLevelIdx] = useState(0);
  const currentLevel: PixelLevel = PIXEL_ARTIST_LEVELS[currentLevelIdx];

  // Grid state: { [key: `${x},${y}`]: color }
  const [userGrid, setUserGrid] = useState<{ [key: string]: string }>({});
  const [selectedColor, setSelectedColor] = useState<string>(currentLevel.palette[0]);
  const [showHint, setShowHint] = useState(false);
  const [showVictoryModal, setShowVictoryModal] = useState(false);
  const [attempts, setAttempts] = useState(0);
  const [accuracy, setAccuracy] = useState<number | null>(null);

  // Reset when level changes
  useEffect(() => {
    setUserGrid({});
    setSelectedColor(currentLevel.palette[0]);
    setShowHint(false);
    setShowVictoryModal(false);
    setAttempts(0);
    setAccuracy(null);
  }, [currentLevelIdx, currentLevel.palette]);

  const handleCellClick = (x: number, y: number) => {
    const key = `${x},${y}`;
    setUserGrid((prev) => {
      const next = { ...prev };
      if (selectedColor === "#ffffff") {
        delete next[key];
      } else {
        next[key] = selectedColor;
      }
      return next;
    });
  };

  const handleCheckAccuracy = async () => {
    setAttempts((prev) => prev + 1);

    // Hitung akurasi piksel
    const targetMap: { [key: string]: string } = {};
    currentLevel.targetPixels.forEach((p) => {
      targetMap[`${p.x},${p.y}`] = p.color;
    });

    let correctCount = 0;
    const totalTarget = currentLevel.targetPixels.length;

    currentLevel.targetPixels.forEach((p) => {
      const key = `${p.x},${p.y}`;
      if (userGrid[key] === p.color) {
        correctCount += 1;
      }
    });

    // Periksa jika ada piksel salah di luar target
    let extraWrong = 0;
    Object.keys(userGrid).forEach((key) => {
      if (!targetMap[key] || userGrid[key] !== targetMap[key]) {
        extraWrong += 1;
      }
    });

    const calculatedAccuracy = Math.max(0, Math.round(((correctCount - extraWrong * 0.5) / totalTarget) * 100));
    setAccuracy(calculatedAccuracy);

    if (calculatedAccuracy >= 95) {
      const starsEarned = attempts <= 1 ? 3 : attempts <= 3 ? 2 : 1;
      const scoreEarned = starsEarned * 30 + 10;

      try {
        await saveStudentGameProgress({
          gameKey: "pixel-artist",
          level: currentLevel.levelNumber,
          stars: starsEarned,
          score: scoreEarned,
        });
      } catch (err) {
        console.error("Save pixel progress error:", err);
      }

      toast.success("Luar biasa! Gambar pikselmu cocok 100%!", { icon: "🎨" });
      setShowVictoryModal(true);
    } else {
      toast.error(`Kesesuaian ${calculatedAccuracy}%. Coba periksa titik koordinatnya lagi!`, { icon: "📍" });
    }
  };

  const handleNextLevel = () => {
    setShowVictoryModal(false);
    if (currentLevelIdx < PIXEL_ARTIST_LEVELS.length - 1) {
      setCurrentLevelIdx((prev) => prev + 1);
    } else {
      toast.success("Selamat! Kamu telah menyelesaikan seluruh lukisan piksel koding!", { icon: "🏆" });
      onBackToLibrary();
    }
  };

  return (
    <div className="flex-1 max-w-5xl w-full mx-auto p-3 sm:p-4 md:p-6 flex flex-col gap-5">
      {/* Top Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-slate-800/80 backdrop-blur-md p-4 rounded-2xl border border-slate-700/80 shadow-lg">
        <div className="flex items-center gap-3">
          <button
            onClick={onBackToLibrary}
            className="p-2 bg-slate-700/60 hover:bg-slate-700 rounded-xl text-slate-300 hover:text-white transition-colors flex items-center gap-1.5 text-xs font-bold"
          >
            <ChevronLeft className="w-4 h-4" />
            Library
          </button>

          <div>
            <h2 className="text-lg sm:text-xl font-black text-white">
              Pixel Art Coordinate Builder
            </h2>
            <p className="text-xs text-slate-400">
              Grafika Game, Matriks Warna & Koordinat (X, Y)
            </p>
          </div>
        </div>

        {/* Level Tabs */}
        <div className="flex items-center gap-1 p-1 bg-slate-900/80 rounded-xl border border-slate-700/60">
          {PIXEL_ARTIST_LEVELS.map((lvl, idx) => {
            const saved = savedLevelsProgress[lvl.levelNumber];
            const isCurrent = idx === currentLevelIdx;
            return (
              <button
                key={lvl.levelNumber}
                onClick={() => setCurrentLevelIdx(idx)}
                className={`w-7 h-7 sm:w-8 sm:h-8 rounded-lg text-xs font-bold transition-all flex items-center justify-center relative ${
                  isCurrent
                    ? "bg-gradient-to-r from-pink-500 to-rose-500 text-white shadow-md scale-105"
                    : saved
                    ? "bg-slate-800 text-pink-400 hover:bg-slate-700"
                    : "bg-slate-800 text-slate-400 hover:bg-slate-700"
                }`}
              >
                {lvl.levelNumber}
                {saved && saved.stars > 0 && (
                  <span className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-amber-400 rounded-full" />
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Game Interface */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Left Column: Mission Info & Color Palette (5 cols) */}
        <div className="lg:col-span-5 flex flex-col gap-4">
          <div className="bg-slate-800/90 border border-slate-700 rounded-2xl p-4 sm:p-5 shadow-xl">
            <div className="flex items-start justify-between gap-3">
              <div>
                <span className="inline-block px-2.5 py-0.5 rounded-full bg-pink-500/20 text-pink-300 text-xs font-bold border border-pink-500/30 mb-2">
                  Level {currentLevel.levelNumber}
                </span>
                <h3 className="text-base sm:text-lg font-bold text-white">
                  {currentLevel.title}
                </h3>
              </div>

              <button
                onClick={() => setShowHint(!showHint)}
                className={`p-2 rounded-xl text-xs font-semibold flex items-center gap-1 transition-colors ${
                  showHint ? "bg-amber-500/20 text-amber-300 border border-amber-500/40" : "bg-slate-700/60 text-slate-300 hover:text-white"
                }`}
              >
                <Lightbulb className="w-4 h-4 text-amber-400" />
                <span className="hidden sm:inline">Petunjuk</span>
              </button>
            </div>

            <p className="text-xs text-slate-300 mt-2.5 leading-relaxed">
              {currentLevel.storyPrompt}
            </p>

            {showHint && (
              <div className="mt-3 p-3 bg-amber-950/40 border border-amber-500/30 rounded-xl text-xs text-amber-200">
                <div className="font-bold mb-1">Tips Koordinat:</div>
                <p>{currentLevel.hint}</p>
              </div>
            )}
          </div>

          {/* Target Preview Box */}
          <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-4 flex flex-col items-center shadow-lg">
            <div className="text-xs font-bold text-slate-300 flex items-center gap-1.5 mb-3 self-start">
              <Eye className="w-4 h-4 text-pink-400" />
              <span>Target Blueprint: {currentLevel.targetName}</span>
            </div>

            {/* Mini Blueprint Grid */}
            <div className="grid grid-cols-5 gap-1 bg-slate-950 p-2.5 rounded-xl border border-slate-800">
              {Array.from({ length: currentLevel.gridSize }).map((_, y) =>
                Array.from({ length: currentLevel.gridSize }).map((_, x) => {
                  const targetPixel = currentLevel.targetPixels.find((p) => p.x === x && p.y === y);
                  return (
                    <div
                      key={`preview-${x}-${y}`}
                      className="w-5 h-5 sm:w-6 sm:h-6 rounded-md border border-slate-800/80"
                      style={{ backgroundColor: targetPixel ? targetPixel.color : "#1e293b" }}
                      title={`(${x}, ${y})`}
                    />
                  );
                })
              )}
            </div>
            <span className="text-[11px] text-slate-500 mt-2">Ukuran Kanvas: {currentLevel.gridSize} x {currentLevel.gridSize} Koordinat</span>
          </div>

          {/* Color Palette Selector */}
          <div className="bg-slate-800/90 border border-slate-700 rounded-2xl p-4 shadow-xl">
            <div className="text-xs font-bold text-slate-300 flex items-center gap-1.5 mb-3">
              <Palette className="w-4 h-4 text-rose-400" />
              <span>Pilih Cat Warna:</span>
            </div>

            <div className="flex items-center gap-2.5 flex-wrap">
              {currentLevel.palette.map((c, idx) => {
                const isSelected = selectedColor === c;
                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setSelectedColor(c)}
                    className={`w-9 h-9 sm:w-10 sm:h-10 rounded-xl transition-all flex items-center justify-center border-2 ${
                      isSelected
                        ? "scale-110 shadow-lg border-white drop-shadow-[0_0_8px_rgba(255,255,255,0.4)]"
                        : "border-transparent opacity-85 hover:opacity-100"
                    }`}
                    style={{ backgroundColor: c }}
                  >
                    {c === "#ffffff" ? <Eraser className="w-4 h-4 text-slate-700" /> : null}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right Column: Interactive Canvas & Actions (7 cols) */}
        <div className="lg:col-span-7 flex flex-col gap-4 items-center">
          <div className="w-full bg-slate-950 border border-slate-800 rounded-3xl p-4 sm:p-6 shadow-2xl flex flex-col items-center">
            {/* Coordinate X Labels */}
            <div className="flex items-center gap-1.5 sm:gap-2 mb-2 ml-6 sm:ml-8">
              {Array.from({ length: currentLevel.gridSize }).map((_, x) => (
                <div
                  key={`x-${x}`}
                  className="w-10 sm:w-12 text-center text-xs font-mono font-bold text-slate-400"
                >
                  X={x}
                </div>
              ))}
            </div>

            {/* Canvas Rows with Y Labels */}
            <div className="flex flex-col gap-1.5 sm:gap-2">
              {Array.from({ length: currentLevel.gridSize }).map((_, y) => (
                <div key={`row-${y}`} className="flex items-center gap-1.5 sm:gap-2">
                  <div className="w-5 sm:w-6 text-right text-xs font-mono font-bold text-slate-400">
                    Y={y}
                  </div>
                  {Array.from({ length: currentLevel.gridSize }).map((_, x) => {
                    const key = `${x},${y}`;
                    const pixelColor = userGrid[key] || "#1e293b";
                    return (
                      <button
                        key={key}
                        type="button"
                        onClick={() => handleCellClick(x, y)}
                        className="w-10 h-10 sm:w-12 sm:h-12 rounded-xl border border-slate-800 hover:border-slate-500 active:scale-95 transition-all shadow-inner flex items-center justify-center text-[10px] text-slate-500/50 hover:text-slate-300 font-mono"
                        style={{ backgroundColor: pixelColor }}
                      >
                        {x},{y}
                      </button>
                    );
                  })}
                </div>
              ))}
            </div>

            {/* Bottom Actions */}
            <div className="w-full flex items-center justify-between gap-3 mt-6 pt-4 border-t border-slate-800">
              <button
                type="button"
                onClick={() => setUserGrid({})}
                className="px-3.5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white text-xs font-bold flex items-center gap-1.5 transition-colors"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Bersihkan</span>
              </button>

              <button
                type="button"
                onClick={handleCheckAccuracy}
                className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-pink-500 via-rose-500 to-amber-500 hover:brightness-110 active:scale-95 text-white font-black text-xs sm:text-sm shadow-lg shadow-rose-500/25 flex items-center gap-2 transition-all"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>Cek Hasil Lukisan</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Victory Modal */}
      {showVictoryModal && (
        <div className="fixed inset-0 z-[140] bg-gray-950/80 backdrop-blur-sm p-4 flex items-center justify-center animate-in zoom-in-95 duration-200">
          <div className="bg-slate-900 border border-slate-700 rounded-3xl p-6 sm:p-8 max-w-sm w-full text-center shadow-2xl flex flex-col items-center">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-pink-500 to-rose-400 flex items-center justify-center text-white shadow-lg shadow-rose-500/30 mb-4 animate-bounce">
              <Sparkles className="w-9 h-9" />
            </div>

            <h3 className="text-2xl font-black text-white">Lukisan Piksel Sempurna!</h3>
            <p className="text-xs text-slate-300 mt-1">
              Koordinat dan warna yang kamu susun 100% tepat!
            </p>

            <div className="flex items-center justify-center gap-2 my-5">
              {[1, 2, 3].map((s) => {
                const earned = attempts <= 1 ? 3 : attempts <= 3 ? 2 : 1;
                return (
                  <Star
                    key={s}
                    className={`w-9 h-9 ${
                      s <= earned
                        ? "fill-amber-400 text-amber-400 drop-shadow-[0_0_8px_rgba(251,191,36,0.6)]"
                        : "text-slate-700"
                    }`}
                  />
                );
              })}
            </div>

            <div className="w-full bg-slate-800/80 rounded-2xl p-3.5 border border-slate-700/80 mb-6 text-xs text-slate-300">
              <div className="flex items-center justify-between mb-1">
                <span>Bonus XP Belajar:</span>
                <span className="font-bold text-amber-400">
                  +{attempts <= 1 ? 45 : attempts <= 3 ? 30 : 15} XP
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span>Akurasi Seni:</span>
                <span className="font-bold text-pink-400">100% Match ✨</span>
              </div>
            </div>

            <div className="flex flex-col gap-2.5 w-full">
              <button
                onClick={handleNextLevel}
                className="w-full py-3 rounded-xl bg-gradient-to-r from-pink-500 to-rose-500 hover:brightness-110 text-white font-black text-sm shadow-lg shadow-rose-500/30 flex items-center justify-center gap-2 active:scale-95 transition-all"
              >
                <span>Level Selanjutnya</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <button
                onClick={onBackToLibrary}
                className="w-full py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white font-bold text-xs transition-colors"
              >
                Kembali ke Library
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
