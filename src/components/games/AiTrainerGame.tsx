"use client";

import { useState, useEffect } from "react";
import { AI_TRAINER_LEVELS, AiTrainerLevel } from "@/lib/gamesData";
import { 
  Bot, 
  Brain, 
  CheckCircle2, 
  XCircle, 
  RotateCcw, 
  Star, 
  ChevronLeft, 
  Lightbulb, 
  ArrowRight,
  Sparkles,
  GitFork,
  Cpu,
  Layers,
  Award
} from "lucide-react";
import toast from "react-hot-toast";
import { saveStudentGameProgress } from "@/app/actions/studentGames";

interface AiTrainerGameProps {
  onBackToLibrary: () => void;
  savedLevelsProgress?: {
    [level: number]: {
      stars: number;
      score: number;
    };
  };
}

export default function AiTrainerGame({
  onBackToLibrary,
  savedLevelsProgress = {},
}: AiTrainerGameProps) {
  const [currentLevelIdx, setCurrentLevelIdx] = useState(0);
  const currentLevel: AiTrainerLevel = AI_TRAINER_LEVELS[currentLevelIdx];

  // State untuk branching decision rule:
  // JIKA YA -> [yesPrediction], JIKA TIDAK -> [noPrediction]
  const [yesPrediction, setYesPrediction] = useState<string>("");
  const [noPrediction, setNoPrediction] = useState<string>("");

  const [testResults, setTestResults] = useState<Array<{ name: string; predicted: string; expected: string; isCorrect: boolean }> | null>(null);
  const [isTesting, setIsTesting] = useState(false);
  const [showHint, setShowHint] = useState(false);
  const [showVictoryModal, setShowVictoryModal] = useState(false);
  const [attempts, setAttempts] = useState(0);

  // Reset when level changes
  useEffect(() => {
    setYesPrediction("");
    setNoPrediction("");
    setTestResults(null);
    setIsTesting(false);
    setShowHint(false);
    setShowVictoryModal(false);
    setAttempts(0);
  }, [currentLevelIdx]);

  const categoryOptions = [currentLevel.options.yesLabel, currentLevel.options.noLabel];

  const handleTestModel = () => {
    if (!yesPrediction || !noPrediction) {
      toast.error("Tentukan kedua cabang keputusan (JIKA YA dan JIKA TIDAK) terlebih dahulu!", { icon: "🧠" });
      return;
    }

    setIsTesting(true);
    setAttempts((prev) => prev + 1);

    setTimeout(async () => {
      const results = currentLevel.sampleCards.map((sample) => {
        const predicted = sample.hasFeature ? yesPrediction : noPrediction;
        return {
          name: sample.name,
          predicted,
          expected: sample.category,
          isCorrect: predicted === sample.category,
        };
      });

      setTestResults(results);
      setIsTesting(false);

      const correctCount = results.filter((r) => r.isCorrect).length;
      const totalCount = results.length;
      const accuracy = Math.round((correctCount / totalCount) * 100);

      if (accuracy === 100) {
        const starsEarned = attempts <= 1 ? 3 : attempts <= 3 ? 2 : 1;
        const scoreEarned = starsEarned * 30 + 10;

        try {
          await saveStudentGameProgress({
            gameKey: "ai-trainer",
            level: currentLevel.levelNumber,
            stars: starsEarned,
            score: scoreEarned,
          });
        } catch (err) {
          console.error("Save AI trainer progress error:", err);
        }

        toast.success("Akurasi 100%! Model Machine Learning buatanmu sempurna!", { icon: "🧠" });
        setShowVictoryModal(true);
      } else {
        toast.error(`Akurasi ${accuracy}%. Beberapa tebakan AI masih keliru. Coba tukar cabang keputusan!`, { icon: "💡" });
      }
    }, 700);
  };

  const handleNextLevel = () => {
    setShowVictoryModal(false);
    if (currentLevelIdx < AI_TRAINER_LEVELS.length - 1) {
      setCurrentLevelIdx((prev) => prev + 1);
    } else {
      toast.success("Selamat! Kamu telah lulus sebagai Insinyur AI Cilik SDN 231!", { icon: "🎓" });
      onBackToLibrary();
    }
  };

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
              AI Vision Trainer: Klasifikasi Cilik
            </h2>
            <p className="text-xs text-slate-400">
              Melatih Model Machine Learning & Pohon Keputusan (Decision Tree)
            </p>
          </div>
        </div>

        {/* Level Tabs */}
        <div className="flex items-center gap-1 p-1 bg-slate-900/80 rounded-xl border border-slate-700/60">
          {AI_TRAINER_LEVELS.map((lvl, idx) => {
            const saved = savedLevelsProgress[lvl.levelNumber];
            const isCurrent = idx === currentLevelIdx;
            return (
              <button
                key={lvl.levelNumber}
                onClick={() => setCurrentLevelIdx(idx)}
                className={`w-7 h-7 sm:w-8 sm:h-8 rounded-lg text-xs font-bold transition-all flex items-center justify-center relative ${
                  isCurrent
                    ? "bg-gradient-to-r from-violet-600 to-purple-500 text-white shadow-md scale-105"
                    : saved
                    ? "bg-slate-800 text-purple-400 hover:bg-slate-700"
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
            <span className="inline-block px-2.5 py-0.5 rounded-full bg-purple-500/20 text-purple-300 text-xs font-bold border border-purple-500/30 mb-2">
              Model Training #{currentLevel.levelNumber}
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
            <div className="font-bold mb-1">Tips Insinyur AI:</div>
            <p>{currentLevel.hint}</p>
          </div>
        )}
      </div>

      {/* Main Studio Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Left: Dataset Sample Cards (5 cols) */}
        <div className="lg:col-span-5 flex flex-col gap-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 shadow-lg">
            <div className="flex items-center gap-2 text-xs font-bold text-slate-300 mb-3">
              <Layers className="w-4 h-4 text-purple-400" />
              <span>Dataset Latihan ({currentLevel.sampleCards.length} Sampel)</span>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              {currentLevel.sampleCards.map((card, idx) => (
                <div
                  key={idx}
                  className="bg-slate-950 p-3 rounded-xl border border-slate-800 flex flex-col items-center text-center gap-1.5 shadow"
                >
                  <span className="text-3xl">{card.icon}</span>
                  <div className="font-bold text-white text-xs">{card.name}</div>
                  <span className="text-[11px] px-2 py-0.5 rounded-full bg-slate-800 text-purple-300 font-semibold">
                    Kategori: {card.category}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right: Decision Tree Builder (7 cols) */}
        <div className="lg:col-span-7 flex flex-col gap-4">
          <div className="bg-slate-950 border border-slate-800 rounded-3xl p-5 sm:p-6 shadow-2xl flex flex-col gap-5">
            {/* Tree Root: Question Feature */}
            <div className="flex flex-col items-center text-center">
              <span className="text-xs font-mono text-purple-400 uppercase tracking-wider font-bold mb-1">
                Pohon Keputusan AI (Decision Node)
              </span>
              <div className="p-4 bg-slate-900 border border-purple-500/40 rounded-2xl text-sm sm:text-base font-bold text-white shadow-lg w-full max-w-md">
                ❓ {currentLevel.questionLabel}
              </div>
            </div>

            {/* Tree Branches (YES & NO) */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Branch A: YES */}
              <div className="bg-slate-900/80 p-4 rounded-2xl border border-emerald-500/30 flex flex-col gap-3">
                <div className="flex items-center gap-1.5 text-xs font-black text-emerald-400">
                  <CheckCircle2 className="w-4 h-4" />
                  <span>JIKA JAWABANNYA YA:</span>
                </div>
                <span className="text-xs text-slate-400">Tebak sebagai kategori apa?</span>
                <div className="flex flex-col gap-1.5">
                  {categoryOptions.map((opt) => (
                    <button
                      key={`yes-${opt}`}
                      type="button"
                      onClick={() => setYesPrediction(opt)}
                      className={`p-2.5 rounded-xl text-xs font-bold transition-all border text-left ${
                        yesPrediction === opt
                          ? "bg-emerald-600 text-white border-emerald-400 shadow-md shadow-emerald-600/30 font-black"
                          : "bg-slate-950 text-slate-300 border-slate-800 hover:border-slate-700"
                      }`}
                    >
                      {opt}
                    </button>
                  ))}
                </div>
              </div>

              {/* Branch B: NO */}
              <div className="bg-slate-900/80 p-4 rounded-2xl border border-rose-500/30 flex flex-col gap-3">
                <div className="flex items-center gap-1.5 text-xs font-black text-rose-400">
                  <XCircle className="w-4 h-4" />
                  <span>JIKA JAWABANNYA TIDAK:</span>
                </div>
                <span className="text-xs text-slate-400">Tebak sebagai kategori apa?</span>
                <div className="flex flex-col gap-1.5">
                  {categoryOptions.map((opt) => (
                    <button
                      key={`no-${opt}`}
                      type="button"
                      onClick={() => setNoPrediction(opt)}
                      className={`p-2.5 rounded-xl text-xs font-bold transition-all border text-left ${
                        noPrediction === opt
                          ? "bg-rose-600 text-white border-rose-400 shadow-md shadow-rose-600/30 font-black"
                          : "bg-slate-950 text-slate-300 border-slate-800 hover:border-slate-700"
                      }`}
                    >
                      {opt}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Test Model Action */}
            <button
              type="button"
              onClick={handleTestModel}
              disabled={isTesting}
              className="mt-2 w-full py-3 rounded-2xl bg-gradient-to-r from-violet-600 via-purple-600 to-pink-600 hover:brightness-110 active:scale-95 text-white font-black text-sm shadow-xl shadow-purple-500/20 flex items-center justify-center gap-2 transition-all disabled:opacity-50"
            >
              {isTesting ? (
                <>
                  <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  <span>Menguji Akurasi Model AI...</span>
                </>
              ) : (
                <>
                  <Brain className="w-4 h-4" />
                  <span>Uji Akurasi Model Machine Learning</span>
                </>
              )}
            </button>

            {/* Real-time Test Results */}
            {testResults && (
              <div className="mt-2 bg-slate-900/90 p-4 rounded-2xl border border-slate-800 flex flex-col gap-2">
                <span className="text-xs font-bold text-slate-300">Hasil Evaluasi Akurasi:</span>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs font-mono">
                  {testResults.map((res, i) => (
                    <div
                      key={i}
                      className={`p-2 rounded-lg border flex items-center justify-between ${
                        res.isCorrect
                          ? "bg-emerald-950/30 border-emerald-500/30 text-emerald-300"
                          : "bg-rose-950/30 border-rose-500/30 text-rose-300"
                      }`}
                    >
                      <span>{res.name}</span>
                      <span className="font-bold">{res.isCorrect ? "BENAR ✓" : "SALAH ✗"}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* AI Fact Banner */}
      <div className="bg-slate-800/40 border border-slate-700/50 rounded-2xl p-4 flex items-center gap-3 text-xs text-slate-400">
        <Cpu className="w-5 h-5 text-purple-400 shrink-0" />
        <span>
          💡 <span className="font-bold text-slate-300">Konsep Machine Learning:</span> {currentLevel.aiFact}
        </span>
      </div>

      {/* Victory Modal */}
      {showVictoryModal && (
        <div className="fixed inset-0 z-[140] bg-gray-950/80 backdrop-blur-sm p-4 flex items-center justify-center animate-in zoom-in-95 duration-200">
          <div className="bg-slate-900 border border-slate-700 rounded-3xl p-6 sm:p-8 max-w-sm w-full text-center shadow-2xl flex flex-col items-center">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-violet-600 to-purple-400 flex items-center justify-center text-white shadow-lg shadow-purple-500/30 mb-4 animate-bounce">
              <Brain className="w-9 h-9" />
            </div>

            <h3 className="text-2xl font-black text-white">Model AI Terlatih!</h3>
            <p className="text-xs text-slate-300 mt-1">
              Pohon keputusanmu berhasil mengklasifikasikan 100% sampel data dengan benar!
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
                <span>Skor Akurasi:</span>
                <span className="font-bold text-purple-400">100% Validated 🧠</span>
              </div>
            </div>

            <div className="flex flex-col gap-2.5 w-full">
              <button
                onClick={handleNextLevel}
                className="w-full py-3 rounded-xl bg-gradient-to-r from-violet-600 to-purple-500 hover:brightness-110 text-white font-black text-sm shadow-lg shadow-purple-500/30 flex items-center justify-center gap-2 active:scale-95 transition-all"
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
