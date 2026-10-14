"use client";

import { useState, useEffect } from "react";
import { CYBER_GUARD_LEVELS, CyberGuardLevel } from "@/lib/gamesData";
import { 
  ShieldCheck, 
  ShieldAlert, 
  KeyRound, 
  Lock, 
  Unlock, 
  RotateCcw, 
  Star, 
  ChevronLeft, 
  Lightbulb, 
  ArrowRight,
  Terminal,
  CheckCircle2,
  AlertTriangle,
  Cpu,
  Zap,
  Globe
} from "lucide-react";
import toast from "react-hot-toast";
import { saveStudentGameProgress } from "@/app/actions/studentGames";

interface CyberGuardGameProps {
  onBackToLibrary: () => void;
  savedLevelsProgress?: {
    [level: number]: {
      stars: number;
      score: number;
    };
  };
}

export default function CyberGuardGame({
  onBackToLibrary,
  savedLevelsProgress = {},
}: CyberGuardGameProps) {
  const [currentLevelIdx, setCurrentLevelIdx] = useState(0);
  const currentLevel: CyberGuardLevel = CYBER_GUARD_LEVELS[currentLevelIdx];

  // State untuk level biner: 4 bit [b3, b2, b1, b0] (nilai 8, 4, 2, 1)
  const [bits, setBits] = useState<number[]>([0, 0, 0, 0]);
  
  // State untuk level password
  const [selectedPasswordId, setSelectedPasswordId] = useState<string | null>(null);

  // State untuk level firewall: { [packetId]: "ALLOW" | "BLOCK" }
  const [firewallDecisions, setFirewallDecisions] = useState<{ [id: string]: "ALLOW" | "BLOCK" }>({});

  const [showHint, setShowHint] = useState(false);
  const [showVictoryModal, setShowVictoryModal] = useState(false);
  const [attempts, setAttempts] = useState(0);

  // Reset state saat ganti level
  useEffect(() => {
    setBits([0, 0, 0, 0]);
    setSelectedPasswordId(null);
    setFirewallDecisions({});
    setShowHint(false);
    setShowVictoryModal(false);
    setAttempts(0);
  }, [currentLevelIdx]);

  // Kalkulasi nilai desimal dari 4 bit biner
  const currentDecimalValue = bits[0] * 8 + bits[1] * 4 + bits[2] * 2 + bits[3] * 1;

  const toggleBit = (idx: number) => {
    setBits((prev) => {
      const next = [...prev];
      next[idx] = next[idx] === 1 ? 0 : 1;
      return next;
    });
  };

  const handleVerifyMission = async () => {
    setAttempts((prev) => prev + 1);

    if (currentLevel.missionType === "BINARY_CONVERT") {
      if (currentDecimalValue === currentLevel.targetDecimal) {
        handleSuccess();
      } else {
        toast.error(`Nilai biner saat ini adalah ${currentDecimalValue}, sedangkan targetnya ${currentLevel.targetDecimal}. Periksa saklar bit lagi!`, { icon: "⚡" });
      }
    } else if (currentLevel.missionType === "PASSWORD_STRENGTH") {
      const chosen = currentLevel.passwordChallenges?.find((p) => p.id === selectedPasswordId);
      if (chosen && chosen.isStrong) {
        handleSuccess();
      } else {
        toast.error("Password ini masih terlalu lemah dan rentan dibobol hacker. Pilih yang lebih aman!", { icon: "🛡️" });
      }
    } else if (currentLevel.missionType === "FIREWALL_FILTER") {
      const allRules = currentLevel.firewallRules || [];
      const isAllDecided = allRules.every((r) => firewallDecisions[r.id]);
      if (!isAllDecided) {
        toast.error("Tentukan tindakan (IZINKAN / BLOKIR) untuk semua paket data terlebih dahulu!", { icon: "⚠️" });
        return;
      }

      const isAllCorrect = allRules.every((r) => {
        const expected = r.isMalware ? "BLOCK" : "ALLOW";
        return firewallDecisions[r.id] === expected;
      });

      if (isAllCorrect) {
        handleSuccess();
      } else {
        toast.error("Masih ada paket malware yang terlewat atau file resmi yang terblokir. Periksa kembali!", { icon: "🛡️" });
      }
    }
  };

  const handleSuccess = async () => {
    const starsEarned = attempts <= 1 ? 3 : attempts <= 3 ? 2 : 1;
    const scoreEarned = starsEarned * 30 + 10;

    try {
      await saveStudentGameProgress({
        gameKey: "cyber-guard",
        level: currentLevel.levelNumber,
        stars: starsEarned,
        score: scoreEarned,
      });
    } catch (err) {
      console.error("Save cyber guard progress error:", err);
    }

    toast.success("Sistem Pertahanan Aktif! Server Sekolah Aman!", { icon: "🛡️" });
    setShowVictoryModal(true);
  };

  const handleNextLevel = () => {
    setShowVictoryModal(false);
    if (currentLevelIdx < CYBER_GUARD_LEVELS.length - 1) {
      setCurrentLevelIdx((prev) => prev + 1);
    } else {
      toast.success("Selamat! Kamu telah lulus sebagai Satpam Siber Sekolah SD!", { icon: "🏆" });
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
              Cyber Guard: Satpam Sandi Digital
            </h2>
            <p className="text-xs text-slate-400">
              Logika Sandi Biner (0 & 1) & Pertahanan Jaringan Sekolah
            </p>
          </div>
        </div>

        {/* Level Tabs */}
        <div className="flex items-center gap-1 p-1 bg-slate-900/80 rounded-xl border border-slate-700/60">
          {CYBER_GUARD_LEVELS.map((lvl, idx) => {
            const saved = savedLevelsProgress[lvl.levelNumber];
            const isCurrent = idx === currentLevelIdx;
            return (
              <button
                key={lvl.levelNumber}
                onClick={() => setCurrentLevelIdx(idx)}
                className={`w-7 h-7 sm:w-8 sm:h-8 rounded-lg text-xs font-bold transition-all flex items-center justify-center relative ${
                  isCurrent
                    ? "bg-gradient-to-r from-blue-600 to-cyan-500 text-white shadow-md scale-105"
                    : saved
                    ? "bg-slate-800 text-cyan-400 hover:bg-slate-700"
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

      {/* Main Mission Card */}
      <div className="bg-slate-800/90 border border-slate-700 rounded-2xl p-4 sm:p-5 shadow-xl">
        <div className="flex items-start justify-between gap-3">
          <div>
            <span className="inline-block px-2.5 py-0.5 rounded-full bg-blue-500/20 text-blue-300 text-xs font-bold border border-blue-500/30 mb-2">
              Protokol {currentLevel.levelNumber}
            </span>
            <h3 className="text-base sm:text-lg font-bold text-white flex items-center gap-2">
              <span>{currentLevel.title}</span>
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
            <div className="font-bold mb-1">Tips Satpam Siber:</div>
            <p>{currentLevel.hint}</p>
          </div>
        )}
      </div>

      {/* Interactive Gameplay Panel */}
      <div className="bg-slate-950 border border-slate-800 rounded-3xl p-5 sm:p-7 shadow-2xl flex flex-col items-center gap-6">
        {/* Mode 1: Binary Converter */}
        {currentLevel.missionType === "BINARY_CONVERT" && (
          <div className="w-full flex flex-col items-center gap-6">
            <div className="flex items-center gap-3 bg-slate-900 px-5 py-3 rounded-2xl border border-slate-800">
              <span className="text-xs text-slate-400 font-bold uppercase tracking-wider">Target Angka Desimal:</span>
              <span className="text-2xl font-black text-amber-400">{currentLevel.targetDecimal}</span>
            </div>

            {/* 4 Binary Switches */}
            <div className="grid grid-cols-4 gap-3 sm:gap-5 w-full max-w-md">
              {[8, 4, 2, 1].map((weight, idx) => {
                const isActive = bits[idx] === 1;
                return (
                  <div
                    key={weight}
                    className="flex flex-col items-center gap-2 bg-slate-900/80 p-3 sm:p-4 rounded-2xl border border-slate-800"
                  >
                    <span className="text-xs font-mono font-bold text-slate-400">
                      Nilai: {weight}
                    </span>

                    <button
                      type="button"
                      onClick={() => toggleBit(idx)}
                      className={`w-14 h-16 sm:w-16 sm:h-20 rounded-2xl font-mono text-2xl sm:text-3xl font-black transition-all shadow-lg flex items-center justify-center active:scale-95 ${
                        isActive
                          ? "bg-gradient-to-t from-blue-600 to-cyan-400 text-white shadow-cyan-500/30 scale-105 border-2 border-cyan-300"
                          : "bg-slate-800 text-slate-500 border border-slate-700 hover:border-slate-600"
                      }`}
                    >
                      {bits[idx]}
                    </button>

                    <span className={`text-[11px] font-bold ${isActive ? "text-cyan-400" : "text-slate-600"}`}>
                      {isActive ? "ON (1)" : "OFF (0)"}
                    </span>
                  </div>
                );
              })}
            </div>

            {/* Real-time Calculation Display */}
            <div className="bg-slate-900/60 p-4 rounded-2xl border border-slate-800 text-center font-mono text-xs sm:text-sm text-slate-300">
              <span>Perhitungan: </span>
              <span className="text-cyan-300 font-bold">
                ({bits[0]} × 8) + ({bits[1]} × 4) + ({bits[2]} × 2) + ({bits[3]} × 1) = {currentDecimalValue}
              </span>
            </div>
          </div>
        )}

        {/* Mode 2: Password Strength */}
        {currentLevel.missionType === "PASSWORD_STRENGTH" && (
          <div className="w-full flex flex-col gap-3 max-w-lg">
            <span className="text-xs text-slate-400 font-bold mb-1">
              Pilih satu kata sandi yang memenuhi standar keamanan maksimal:
            </span>

            {currentLevel.passwordChallenges?.map((p) => {
              const isSelected = selectedPasswordId === p.id;
              return (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => setSelectedPasswordId(p.id)}
                  className={`p-4 rounded-2xl border text-left transition-all flex items-center justify-between ${
                    isSelected
                      ? "bg-blue-950/40 border-cyan-400 text-white shadow-lg shadow-cyan-500/10"
                      : "bg-slate-900 border-slate-800 text-slate-300 hover:border-slate-700"
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <KeyRound className={`w-5 h-5 ${isSelected ? "text-cyan-400" : "text-slate-500"}`} />
                    <span className="font-mono text-sm sm:text-base font-bold">{p.password}</span>
                  </div>
                  <span className="w-4 h-4 rounded-full border-2 border-slate-600 flex items-center justify-center">
                    {isSelected && <span className="w-2 h-2 rounded-full bg-cyan-400" />}
                  </span>
                </button>
              );
            })}
          </div>
        )}

        {/* Mode 3: Firewall Filter */}
        {currentLevel.missionType === "FIREWALL_FILTER" && (
          <div className="w-full flex flex-col gap-3 max-w-xl">
            <span className="text-xs text-slate-400 font-bold mb-1">
              Tinjau daftar paket data yang mencoba masuk ke server sekolah:
            </span>

            {currentLevel.firewallRules?.map((rule) => {
              const decision = firewallDecisions[rule.id];
              return (
                <div
                  key={rule.id}
                  className="p-3.5 sm:p-4 bg-slate-900 rounded-2xl border border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-3">
                    <Globe className="w-5 h-5 text-indigo-400 shrink-0" />
                    <div>
                      <div className="font-mono text-xs sm:text-sm font-bold text-white">
                        {rule.packetName}
                      </div>
                      <span className="text-[11px] text-slate-500 font-mono">Port: {rule.port}</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 self-end sm:self-auto">
                    <button
                      type="button"
                      onClick={() => setFirewallDecisions((prev) => ({ ...prev, [rule.id]: "ALLOW" }))}
                      className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                        decision === "ALLOW"
                          ? "bg-emerald-600 text-white shadow-md shadow-emerald-600/30 font-black"
                          : "bg-slate-800 text-slate-400 hover:text-white"
                      }`}
                    >
                      IZINKAN
                    </button>
                    <button
                      type="button"
                      onClick={() => setFirewallDecisions((prev) => ({ ...prev, [rule.id]: "BLOCK" }))}
                      className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                        decision === "BLOCK"
                          ? "bg-rose-600 text-white shadow-md shadow-rose-600/30 font-black"
                          : "bg-slate-800 text-slate-400 hover:text-white"
                      }`}
                    >
                      BLOKIR
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Action Button */}
        <button
          type="button"
          onClick={handleVerifyMission}
          className="mt-2 px-8 py-3 rounded-2xl bg-gradient-to-r from-blue-600 via-indigo-600 to-cyan-500 hover:brightness-110 active:scale-95 text-white font-black text-sm shadow-xl shadow-cyan-500/20 flex items-center gap-2 transition-all"
        >
          <ShieldCheck className="w-5 h-5" />
          <span>Verifikasi Pertahanan Siber</span>
        </button>
      </div>

      {/* Cyber Fact Banner */}
      <div className="bg-slate-800/40 border border-slate-700/50 rounded-2xl p-4 flex items-center gap-3 text-xs text-slate-400">
        <Cpu className="w-5 h-5 text-cyan-400 shrink-0" />
        <span>
          💡 <span className="font-bold text-slate-300">Fakta Siber:</span> {currentLevel.cyberFact}
        </span>
      </div>

      {/* Victory Modal */}
      {showVictoryModal && (
        <div className="fixed inset-0 z-[140] bg-gray-950/80 backdrop-blur-sm p-4 flex items-center justify-center animate-in zoom-in-95 duration-200">
          <div className="bg-slate-900 border border-slate-700 rounded-3xl p-6 sm:p-8 max-w-sm w-full text-center shadow-2xl flex flex-col items-center">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-blue-600 to-cyan-400 flex items-center justify-center text-white shadow-lg shadow-cyan-500/30 mb-4 animate-bounce">
              <ShieldCheck className="w-9 h-9" />
            </div>

            <h3 className="text-2xl font-black text-white">Sistem Diamankan!</h3>
            <p className="text-xs text-slate-300 mt-1">
              Pertahanan siber berhasil menangkal ancaman dengan sukses!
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
                <span>Status Jaringan:</span>
                <span className="font-bold text-cyan-400">100% Protected 🛡️</span>
              </div>
            </div>

            <div className="flex flex-col gap-2.5 w-full">
              <button
                onClick={handleNextLevel}
                className="w-full py-3 rounded-xl bg-gradient-to-r from-blue-600 to-cyan-500 hover:brightness-110 text-white font-black text-sm shadow-lg shadow-cyan-500/30 flex items-center justify-center gap-2 active:scale-95 transition-all"
              >
                <span>Protokol Selanjutnya</span>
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
