"use client";

import { useState, useEffect } from "react";
import { SORTING_LIBRARIAN_LEVELS, SortingLevel } from "@/lib/gamesData";
import { 
  BookOpen, 
  ArrowLeftRight, 
  Search, 
  RotateCcw, 
  Star, 
  ChevronLeft, 
  Lightbulb, 
  ArrowRight,
  CheckCircle2,
  Trophy,
  Sparkles,
  ArrowUp,
  ArrowDown
} from "lucide-react";
import toast from "react-hot-toast";
import { saveStudentGameProgress } from "@/app/actions/studentGames";

interface SortingLibrarianGameProps {
  onBackToLibrary: () => void;
  savedLevelsProgress?: {
    [level: number]: {
      stars: number;
      score: number;
    };
  };
}

export default function SortingLibrarianGame({
  onBackToLibrary,
  savedLevelsProgress = {},
}: SortingLibrarianGameProps) {
  const [currentLevelIdx, setCurrentLevelIdx] = useState(0);
  const currentLevel: SortingLevel = SORTING_LIBRARIAN_LEVELS[currentLevelIdx];

  // State untuk Sorting Mode
  const [books, setBooks] = useState<number[]>([]);
  const [swapCount, setSwapCount] = useState(0);

  // State untuk Binary Search Mode
  const [guessInput, setGuessInput] = useState("");
  const [searchHistory, setSearchHistory] = useState<Array<{ guess: number; clue: "HIGH" | "LOW" | "CORRECT" }>>([]);
  const [currentRange, setCurrentRange] = useState<{ min: number; max: number }>({ min: 1, max: 20 });

  const [showHint, setShowHint] = useState(false);
  const [showVictoryModal, setShowVictoryModal] = useState(false);
  const [attempts, setAttempts] = useState(0);

  // Reset state when level changes
  useEffect(() => {
    setBooks([...currentLevel.initialBooks]);
    setSwapCount(0);
    setGuessInput("");
    setSearchHistory([]);
    setCurrentRange({ min: currentLevel.minSearch || 1, max: currentLevel.maxSearch || 20 });
    setShowHint(false);
    setShowVictoryModal(false);
    setAttempts(0);
  }, [currentLevelIdx, currentLevel.initialBooks, currentLevel.minSearch, currentLevel.maxSearch]);

  // Swap dua buku yang bersebelahan (Bubble Sort Step)
  const handleSwap = (idx: number) => {
    if (idx < 0 || idx >= books.length - 1) return;
    const newBooks = [...books];
    const temp = newBooks[idx];
    newBooks[idx] = newBooks[idx + 1];
    newBooks[idx + 1] = temp;
    setBooks(newBooks);
    setSwapCount((prev) => prev + 1);

    // Cek apakah sudah terurut naik
    const isSorted = newBooks.every((val, i, arr) => i === 0 || arr[i - 1] <= val);
    if (isSorted) {
      setTimeout(() => {
        handleSuccess();
      }, 300);
    }
  };

  // Binary search guess submit
  const handleBinaryGuess = () => {
    const val = parseInt(guessInput, 10);
    if (isNaN(val)) {
      toast.error("Masukkan angka tebakan yang valid!", { icon: "🔢" });
      return;
    }

    const target = currentLevel.targetBookNumber || 10;
    setAttempts((prev) => prev + 1);

    if (val === target) {
      setSearchHistory((prev) => [...prev, { guess: val, clue: "CORRECT" }]);
      toast.success("Tepat sekali! Buku rahasia ditemukan!", { icon: "🎯" });
      handleSuccess();
    } else if (val < target) {
      setSearchHistory((prev) => [...prev, { guess: val, clue: "LOW" }]);
      setCurrentRange((prev) => ({ ...prev, min: Math.max(prev.min, val + 1) }));
      toast.error(`Nomor ${val} TERLALU KECIL! Coba cari yang lebih besar.`, { icon: "⬆️" });
    } else {
      setSearchHistory((prev) => [...prev, { guess: val, clue: "HIGH" }]);
      setCurrentRange((prev) => ({ ...prev, max: Math.min(prev.max, val - 1) }));
      toast.error(`Nomor ${val} TERLALU BESAR! Coba cari yang lebih kecil.`, { icon: "⬇️" });
    }
    setGuessInput("");
  };

  const handleSuccess = async () => {
    const totalSteps = currentLevel.mode === "SORT" ? swapCount : attempts;
    const starsEarned = totalSteps <= 3 ? 3 : totalSteps <= 6 ? 2 : 1;
    const scoreEarned = starsEarned * 30 + 10;

    try {
      await saveStudentGameProgress({
        gameKey: "sorting-librarian",
        level: currentLevel.levelNumber,
        stars: starsEarned,
        score: scoreEarned,
      });
    } catch (err) {
      console.error("Save sorting progress error:", err);
    }

    setShowVictoryModal(true);
  };

  const handleNextLevel = () => {
    setShowVictoryModal(false);
    if (currentLevelIdx < SORTING_LIBRARIAN_LEVELS.length - 1) {
      setCurrentLevelIdx((prev) => prev + 1);
    } else {
      toast.success("Luar biasa! Seluruh buku perpustakaan telah terorganisir rapi!", { icon: "📚" });
      onBackToLibrary();
    }
  };

  const bookGradients = [
    "from-indigo-600 to-blue-500",
    "from-emerald-600 to-teal-500",
    "from-amber-600 to-orange-500",
    "from-rose-600 to-pink-500",
    "from-purple-600 to-violet-500",
  ];

  return (
    <div className="flex-1 max-w-5xl w-full mx-auto p-3 sm:p-4 md:p-6 flex flex-col gap-5">
      {/* Top Header */}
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
              Robot Pustakawan: Sorting & Searching
            </h2>
            <p className="text-xs text-slate-400">
              Algoritma Pengurutan & Pencarian Cepat Data
            </p>
          </div>
        </div>

        {/* Level Tabs */}
        <div className="flex items-center gap-1 p-1 bg-slate-900/80 rounded-xl border border-slate-700/60">
          {SORTING_LIBRARIAN_LEVELS.map((lvl, idx) => {
            const saved = savedLevelsProgress[lvl.levelNumber];
            const isCurrent = idx === currentLevelIdx;
            return (
              <button
                key={lvl.levelNumber}
                onClick={() => setCurrentLevelIdx(idx)}
                className={`w-7 h-7 sm:w-8 sm:h-8 rounded-lg text-xs font-bold transition-all flex items-center justify-center relative ${
                  isCurrent
                    ? "bg-gradient-to-r from-amber-500 to-orange-500 text-white shadow-md scale-105"
                    : saved
                    ? "bg-slate-800 text-amber-400 hover:bg-slate-700"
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

      {/* Mission Card */}
      <div className="bg-slate-800/90 border border-slate-700 rounded-2xl p-4 sm:p-5 shadow-xl">
        <div className="flex items-start justify-between gap-3">
          <div>
            <span className="inline-block px-2.5 py-0.5 rounded-full bg-amber-500/20 text-amber-300 text-xs font-bold border border-amber-500/30 mb-2">
              {currentLevel.mode === "SORT" ? "Misi Pengurutan Data" : "Misi Binary Search"}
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

        <p className="text-sm font-semibold text-slate-200 mt-2">
          🎯 {currentLevel.storyPrompt}
        </p>

        {showHint && (
          <div className="mt-3 p-3 bg-amber-950/40 border border-amber-500/30 rounded-xl text-xs text-amber-200">
            <div className="font-bold mb-1">Tips Algoritma:</div>
            <p>{currentLevel.hint}</p>
          </div>
        )}
      </div>

      {/* Main Interactive Stage */}
      <div className="bg-slate-950 border border-slate-800 rounded-3xl p-5 sm:p-8 shadow-2xl flex flex-col items-center gap-6">
        {/* MODE A: SORTING BOOK SHELF */}
        {currentLevel.mode === "SORT" && (
          <div className="w-full flex flex-col items-center gap-6">
            <div className="flex items-center justify-between w-full max-w-lg text-xs text-slate-400">
              <span>Langkah Tukar: <strong className="text-amber-400 font-mono text-sm">{swapCount}</strong></span>
              <span>Target: Urut Terkecil ke Terbesar</span>
            </div>

            {/* Books Shelf Display */}
            <div className="flex items-end justify-center gap-3 sm:gap-4 p-5 sm:p-7 bg-slate-900/80 rounded-2xl border-b-8 border-amber-800/80 shadow-2xl w-full max-w-xl overflow-x-auto">
              {books.map((num, idx) => (
                <div key={idx} className="flex flex-col items-center gap-2 shrink-0">
                  <div
                    className={`w-14 sm:w-16 h-36 sm:h-44 rounded-xl bg-gradient-to-t ${
                      bookGradients[idx % bookGradients.length]
                    } p-3 flex flex-col justify-between items-center text-white shadow-xl border-l-4 border-white/20 transition-all duration-300`}
                  >
                    <BookOpen className="w-4 h-4 text-white/80" />
                    <span className="text-2xl sm:text-3xl font-black font-mono tracking-tight drop-shadow">
                      {num}
                    </span>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-white/70">
                      Buku
                    </span>
                  </div>

                  {/* Swap Button with next book */}
                  {idx < books.length - 1 && (
                    <button
                      type="button"
                      onClick={() => handleSwap(idx)}
                      className="px-2 py-1 rounded-lg bg-slate-800 hover:bg-amber-600 text-slate-300 hover:text-white text-[11px] font-bold border border-slate-700 flex items-center gap-1 transition-all active:scale-95 shadow"
                      title={`Tukar buku ${num} dengan ${books[idx + 1]}`}
                    >
                      <ArrowLeftRight className="w-3.5 h-3.5" />
                      <span>Tukar</span>
                    </button>
                  )}
                </div>
              ))}
            </div>

            <button
              type="button"
              onClick={() => {
                setBooks([...currentLevel.initialBooks]);
                setSwapCount(0);
              }}
              className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white text-xs font-semibold flex items-center gap-1.5 transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset Posisi Buku</span>
            </button>
          </div>
        )}

        {/* MODE B: BINARY SEARCH GUESSER */}
        {currentLevel.mode === "BINARY_SEARCH" && (
          <div className="w-full flex flex-col items-center gap-5 max-w-lg">
            {/* Clue Bar */}
            <div className="w-full bg-slate-900 p-4 rounded-2xl border border-slate-800 flex items-center justify-between text-xs sm:text-sm">
              <span className="text-slate-400">Rentang Pencarian Saat Ini:</span>
              <span className="font-mono font-bold text-amber-400 text-base">
                [{currentRange.min} s.d. {currentRange.max}]
              </span>
            </div>

            {/* Input Form */}
            <div className="flex items-center gap-2 w-full">
              <input
                type="number"
                value={guessInput}
                onChange={(e) => setGuessInput(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleBinaryGuess()}
                placeholder={`Tebak nomor buku (${currentRange.min} - ${currentRange.max})...`}
                className="flex-1 px-4 py-3 rounded-xl bg-slate-900 border border-slate-800 text-white font-mono text-base outline-none focus:border-amber-500 transition-colors"
              />

              <button
                type="button"
                onClick={handleBinaryGuess}
                className="px-6 py-3 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 hover:brightness-110 active:scale-95 text-white font-bold text-sm shadow-lg shadow-orange-500/20 flex items-center gap-1.5 transition-all shrink-0"
              >
                <Search className="w-4 h-4" />
                <span>Tebak!</span>
              </button>
            </div>

            {/* Guess History Clues */}
            {searchHistory.length > 0 && (
              <div className="w-full bg-slate-900/60 p-4 rounded-2xl border border-slate-800 flex flex-col gap-2 max-h-48 overflow-y-auto">
                <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-1">
                  Riwayat Petunjuk Mesin:
                </span>
                {searchHistory.map((item, idx) => (
                  <div
                    key={idx}
                    className={`p-2.5 rounded-xl border text-xs font-mono flex items-center justify-between ${
                      item.clue === "CORRECT"
                        ? "bg-emerald-950/40 border-emerald-500/40 text-emerald-300"
                        : item.clue === "LOW"
                        ? "bg-blue-950/40 border-blue-500/40 text-blue-300"
                        : "bg-rose-950/40 border-rose-500/40 text-rose-300"
                    }`}
                  >
                    <span>Tebakan: {item.guess}</span>
                    <span className="font-bold flex items-center gap-1">
                      {item.clue === "CORRECT" && "TEPAT BANGET! 🎯"}
                      {item.clue === "LOW" && (
                        <>
                          <span>TERLALU RENDAH</span>
                          <ArrowUp className="w-3.5 h-3.5 text-blue-400" />
                        </>
                      )}
                      {item.clue === "HIGH" && (
                        <>
                          <span>TERLALU TINGGI</span>
                          <ArrowDown className="w-3.5 h-3.5 text-rose-400" />
                        </>
                      )}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Algorithm Fun Fact Banner */}
      <div className="bg-slate-800/40 border border-slate-700/50 rounded-2xl p-4 flex items-center gap-3 text-xs text-slate-400">
        <Sparkles className="w-5 h-5 text-amber-400 shrink-0" />
        <span>
          💡 <span className="font-bold text-slate-300">Wawasan Algoritma:</span> {currentLevel.funFact}
        </span>
      </div>

      {/* Victory Modal */}
      {showVictoryModal && (
        <div className="fixed inset-0 z-[140] bg-gray-950/80 backdrop-blur-sm p-4 flex items-center justify-center animate-in zoom-in-95 duration-200">
          <div className="bg-slate-900 border border-slate-700 rounded-3xl p-6 sm:p-8 max-w-sm w-full text-center shadow-2xl flex flex-col items-center">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-amber-500 to-orange-400 flex items-center justify-center text-white shadow-lg shadow-orange-500/30 mb-4 animate-bounce">
              <Trophy className="w-9 h-9" />
            </div>

            <h3 className="text-2xl font-black text-white">Rak Tertata Sempurna!</h3>
            <p className="text-xs text-slate-300 mt-1">
              {currentLevel.mode === "SORT"
                ? `Buku berhasil diurutkan dengan algoritma sorting rapi!`
                : `Buku rahasia ditemukan dengan teknik Binary Search!`}
            </p>

            <div className="flex items-center justify-center gap-2 my-5">
              {[1, 2, 3].map((s) => (
                <Star
                  key={s}
                  className="w-9 h-9 fill-amber-400 text-amber-400 drop-shadow-[0_0_8px_rgba(251,191,36,0.6)]"
                />
              ))}
            </div>

            <div className="w-full bg-slate-800/80 rounded-2xl p-3.5 border border-slate-700/80 mb-6 text-xs text-slate-300">
              <div className="flex items-center justify-between mb-1">
                <span>Bonus XP Belajar:</span>
                <span className="font-bold text-amber-400">+45 XP</span>
              </div>
              <div className="flex items-center justify-between">
                <span>Algoritma:</span>
                <span className="font-bold text-amber-400">Efisiensi Maksimal ⚡</span>
              </div>
            </div>

            <div className="flex flex-col gap-2.5 w-full">
              <button
                onClick={handleNextLevel}
                className="w-full py-3 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 hover:brightness-110 text-white font-black text-sm shadow-lg shadow-orange-500/30 flex items-center justify-center gap-2 active:scale-95 transition-all"
              >
                <span>Misi Selanjutnya</span>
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
