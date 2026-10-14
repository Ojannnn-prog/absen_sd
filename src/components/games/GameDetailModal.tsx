"use client";

import { GameMetadata } from "@/lib/gamesData";
import { 
  X, 
  Play, 
  Users, 
  Sparkles, 
  CheckCircle2, 
  Lightbulb, 
  BookOpen, 
  Gamepad2,
  Star,
  Award
} from "lucide-react";

interface GameDetailModalProps {
  game: GameMetadata | null;
  isOpen: boolean;
  onClose: () => void;
  onPlay: (gameId: GameMetadata["id"]) => void;
  completedLevelsCount: number;
  totalLevelsCount: number;
  totalStarsEarned: number;
}

export default function GameDetailModal({
  game,
  isOpen,
  onClose,
  onPlay,
  completedLevelsCount,
  totalLevelsCount,
  totalStarsEarned,
}: GameDetailModalProps) {
  if (!isOpen || !game) return null;

  return (
    <div className="fixed inset-0 z-[120] bg-gray-950/70 backdrop-blur-sm p-3 sm:p-4 md:p-6 flex items-center justify-center animate-in fade-in duration-200">
      <div className="bg-white rounded-3xl w-full max-w-2xl max-h-[92vh] overflow-hidden shadow-2xl border border-gray-100 flex flex-col">
        {/* Steam / Store Style Hero Banner */}
        <div className={`p-6 sm:p-8 bg-gradient-to-r ${game.themeColor} text-white relative overflow-hidden shrink-0`}>
          <div className="absolute top-0 right-0 -mt-6 -mr-6 w-36 h-36 bg-white/10 rounded-full blur-2xl pointer-events-none" />
          <button
            onClick={onClose}
            className="absolute top-4 right-4 p-2 rounded-full bg-black/20 hover:bg-black/40 text-white transition-colors"
            title="Tutup"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="flex items-center gap-2 mb-2">
            <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-black/20 text-white/90">
              {game.category}
            </span>
            <span className="text-xs bg-white/20 px-2.5 py-0.5 rounded-full font-semibold backdrop-blur-sm">
              {game.ageRecommendation}
            </span>
          </div>

          <h2 className="text-2xl sm:text-3xl font-black tracking-tight leading-tight">
            {game.title}
          </h2>
          <p className="text-white/80 text-xs sm:text-sm mt-1 max-w-lg">
            {game.subtitle}
          </p>

          {/* Progress Mini Badges */}
          <div className="flex items-center gap-3 mt-4 pt-3 border-t border-white/20 text-xs">
            <div className="flex items-center gap-1.5 font-bold">
              <Award className="w-4 h-4 text-amber-300" />
              <span>Progres: {completedLevelsCount}/{totalLevelsCount} Level</span>
            </div>
            <div className="flex items-center gap-1 font-bold">
              <Star className="w-4 h-4 fill-amber-300 text-amber-300" />
              <span>{totalStarsEarned} Bintang</span>
            </div>
          </div>
        </div>

        {/* Scrollable Modal Content */}
        <div className="p-5 sm:p-6 overflow-y-auto space-y-6 text-gray-800 text-sm">
          {/* Target Umur & Sasaran */}
          <div className="flex items-center gap-3 p-3.5 rounded-2xl bg-indigo-50/70 border border-indigo-100 text-indigo-900">
            <div className="w-10 h-10 rounded-xl bg-indigo-600 text-white flex items-center justify-center shrink-0">
              <Users className="w-5 h-5" />
            </div>
            <div>
              <span className="block text-[11px] font-bold text-indigo-600 uppercase tracking-wide">Rekomendasi Pemain</span>
              <span className="font-extrabold text-xs sm:text-sm">{game.ageRecommendation}</span>
            </div>
          </div>

          {/* Cerita Pengantar (Lore) */}
          <div>
            <h3 className="font-black text-gray-900 text-base mb-1.5 flex items-center gap-2">
              <BookOpen className="w-4 h-4 text-indigo-600" />
              Cerita Petualangan
            </h3>
            <p className="text-xs sm:text-sm text-gray-600 leading-relaxed bg-gray-50 p-4 rounded-2xl border border-gray-100">
              {game.lore}
            </p>
          </div>

          {/* Materi & Keterampilan yang Dipelajari */}
          <div>
            <h3 className="font-black text-gray-900 text-base mb-2 flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-purple-600" />
              Konsep Koding yang Dipelajari
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {game.skillsLearned.map((skill, index) => (
                <div key={index} className="flex items-center gap-2 p-2.5 rounded-xl bg-gray-50 border border-gray-100 text-xs font-bold text-gray-700">
                  <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                  <span>{skill}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Cara Memainkan (3 Langkah Praktis) */}
          <div>
            <h3 className="font-black text-gray-900 text-base mb-3 flex items-center gap-2">
              <Gamepad2 className="w-4 h-4 text-indigo-600" />
              Cara Memainkan Game Ini
            </h3>
            <div className="space-y-2.5">
              {game.instructions.map((inst) => (
                <div key={inst.step} className="flex items-start gap-3 p-3 rounded-2xl bg-white border border-gray-200/80 shadow-xs">
                  <span className="w-7 h-7 rounded-xl bg-indigo-600 text-white font-black text-xs flex items-center justify-center shrink-0">
                    {inst.step}
                  </span>
                  <div>
                    <h4 className="font-bold text-xs sm:text-sm text-gray-900">{inst.title}</h4>
                    <p className="text-xs text-gray-500 mt-0.5 leading-relaxed">{inst.description}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Tips Detektif Koding */}
          <div className="p-4 rounded-2xl bg-amber-50/70 border border-amber-200/60">
            <h4 className="font-bold text-xs sm:text-sm text-amber-900 flex items-center gap-1.5 mb-1">
              <Lightbulb className="w-4 h-4 text-amber-600 shrink-0" />
              Tips Penting dari Guru Koding:
            </h4>
            <ul className="list-disc list-inside space-y-1 text-xs text-amber-800/90 pl-1">
              {game.tips.map((tip, idx) => (
                <li key={idx} className="leading-relaxed">{tip}</li>
              ))}
            </ul>
          </div>
        </div>

        {/* Action Bottom Bar */}
        <div className="p-4 sm:p-5 border-t border-gray-100 bg-gray-50/70 flex items-center justify-end gap-3 shrink-0">
          <button
            onClick={onClose}
            className="px-5 py-2.5 rounded-xl border border-gray-200 text-gray-600 hover:bg-gray-100 font-bold text-xs sm:text-sm transition-colors"
          >
            Kembali
          </button>
          <button
            onClick={() => {
              onClose();
              onPlay(game.id);
            }}
            className="px-6 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-xs sm:text-sm flex items-center gap-2 shadow-lg shadow-emerald-600/25 transition-all hover:scale-105 active:scale-95"
          >
            <Play className="w-4 h-4 fill-white" />
            <span>Mainkan Sekarang</span>
          </button>
        </div>
      </div>
    </div>
  );
}
