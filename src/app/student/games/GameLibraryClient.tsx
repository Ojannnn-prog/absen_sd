"use client";

import { useState, useTransition } from "react";
import {
  GAMES_CATALOG,
  GameMetadata,
  UPCOMING_GAMES,
  UpcomingGame,
} from "@/lib/gamesData";
import {
  StudentGameProgressData,
  getStudentGamesProgress,
} from "@/app/actions/studentGames";
import GameDetailModal from "@/components/games/GameDetailModal";
import RobotMazeGame from "@/components/games/RobotMazeGame";
import BugHunterGame from "@/components/games/BugHunterGame";
import PythonRunnerGame from "@/components/games/PythonRunnerGame";
import PixelArtistGame from "@/components/games/PixelArtistGame";
import CyberGuardGame from "@/components/games/CyberGuardGame";
import SortingLibrarianGame from "@/components/games/SortingLibrarianGame";
import AiTrainerGame from "@/components/games/AiTrainerGame";
import {
  Gamepad2,
  Star,
  Trophy,
  Zap,
  Play,
  BookOpen,
  Bot,
  Layers,
  Award,
  Lock,
  X,
  CheckCircle2,
  Sparkles,
} from "lucide-react";

interface GameLibraryClientProps {
  initialProgress: StudentGameProgressData | null;
  studentName: string;
}

export default function GameLibraryClient({
  initialProgress,
  studentName,
}: GameLibraryClientProps) {
  const [activeGame, setActiveGame] = useState<GameMetadata["id"] | null>(null);
  const [selectedModalGame, setSelectedModalGame] = useState<GameMetadata | null>(null);
  const [selectedUpcomingGame, setSelectedUpcomingGame] = useState<UpcomingGame | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [activeFilter, setActiveFilter] = useState<
    "ALL" | "LOGIC" | "DEBUG" | "PYTHON" | "PIXEL" | "CYBER_AI"
  >("ALL");

  const [progress, setProgress] = useState<StudentGameProgressData | null>(initialProgress);
  const [, startTransition] = useTransition();

  // Refresh progress from database when exiting games
  const handleBackToLibrary = () => {
    setActiveGame(null);
    startTransition(async () => {
      const refreshed = await getStudentGamesProgress();
      if (refreshed) {
        setProgress(refreshed);
      }
    });
  };

  const openGameModal = (game: GameMetadata) => {
    setSelectedModalGame(game);
    setIsModalOpen(true);
  };

  const handlePlayFromModal = (gameId: GameMetadata["id"]) => {
    setIsModalOpen(false);
    setActiveGame(gameId);
  };

  // Kalkulasi statistik pemain (Total 7 Game x 5 Level = 35 Misi)
  const totalStars = progress?.totalStars || 0;
  const completedLevels = progress?.totalCompletedLevels || 0;
  const earnedXp = completedLevels * 30;

  // Filter game catalog
  const filteredGames = GAMES_CATALOG.filter((game) => {
    if (activeFilter === "ALL") return true;
    if (activeFilter === "LOGIC")
      return game.id === "robot-maze" || game.id === "sorting-librarian";
    if (activeFilter === "DEBUG") return game.id === "bug-hunter";
    if (activeFilter === "PYTHON") return game.id === "python-runner";
    if (activeFilter === "PIXEL") return game.id === "pixel-artist";
    if (activeFilter === "CYBER_AI")
      return game.id === "cyber-guard" || game.id === "ai-trainer";
    return true;
  });

  // Switch ke Game yang sedang aktif (Light games native; Console games dalam frame rapi)
  if (activeGame === "robot-maze") {
    return (
      <div className="flex flex-col pb-12">
        <RobotMazeGame
          onBackToLibrary={handleBackToLibrary}
          savedLevelsProgress={progress?.gamesProgress?.["robot-maze"]}
        />
      </div>
    );
  }

  if (activeGame === "bug-hunter") {
    return (
      <div className="flex flex-col pb-12">
        <BugHunterGame
          onBackToLibrary={handleBackToLibrary}
          savedLevelsProgress={progress?.gamesProgress?.["bug-hunter"]}
        />
      </div>
    );
  }

  if (activeGame === "python-runner") {
    return (
      <div className="rounded-3xl bg-slate-900 text-white p-2 sm:p-4 shadow-xl border border-slate-800 flex flex-col">
        <PythonRunnerGame
          onBackToLibrary={handleBackToLibrary}
          savedLevelsProgress={progress?.gamesProgress?.["python-runner"]}
        />
      </div>
    );
  }

  if (activeGame === "pixel-artist") {
    return (
      <div className="rounded-3xl bg-slate-900 text-white p-2 sm:p-4 shadow-xl border border-slate-800 flex flex-col">
        <PixelArtistGame
          onBackToLibrary={handleBackToLibrary}
          savedLevelsProgress={progress?.gamesProgress?.["pixel-artist"]}
        />
      </div>
    );
  }

  if (activeGame === "cyber-guard") {
    return (
      <div className="rounded-3xl bg-slate-900 text-white p-2 sm:p-4 shadow-xl border border-slate-800 flex flex-col">
        <CyberGuardGame
          onBackToLibrary={handleBackToLibrary}
          savedLevelsProgress={progress?.gamesProgress?.["cyber-guard"]}
        />
      </div>
    );
  }

  if (activeGame === "sorting-librarian") {
    return (
      <div className="rounded-3xl bg-slate-900 text-white p-2 sm:p-4 shadow-xl border border-slate-800 flex flex-col">
        <SortingLibrarianGame
          onBackToLibrary={handleBackToLibrary}
          savedLevelsProgress={progress?.gamesProgress?.["sorting-librarian"]}
        />
      </div>
    );
  }

  if (activeGame === "ai-trainer") {
    return (
      <div className="rounded-3xl bg-slate-900 text-white p-2 sm:p-4 shadow-xl border border-slate-800 flex flex-col">
        <AiTrainerGame
          onBackToLibrary={handleBackToLibrary}
          savedLevelsProgress={progress?.gamesProgress?.["ai-trainer"]}
        />
      </div>
    );
  }

  const playerRank =
    totalStars >= 60
      ? "Grandmaster AI"
      : totalStars >= 40
      ? "Code Architect"
      : totalStars >= 20
      ? "Logic Pioneer"
      : totalStars >= 8
      ? "Algorithm Explorer"
      : "Junior Coder";

  return (
    <div className="flex flex-col gap-6 sm:gap-8 pb-12 w-full min-w-0">
      {/* Hero Banner Card — Selaras dengan Soft UI Light tema utama aplikasi */}
      <div className="card-soft p-4 sm:p-6 md:p-8 bg-gradient-to-r from-white via-[var(--theme-primary,var(--color-primary))]/5 to-amber-50/40 shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-gray-100 relative overflow-hidden">
        <div className="absolute -top-12 -right-12 w-56 h-56 bg-[var(--theme-primary,var(--color-primary))] opacity-5 blur-3xl rounded-full pointer-events-none" />

        <div className="flex flex-col md:flex-row md:items-center justify-between gap-5 sm:gap-6 relative z-10">
          <div className="space-y-2.5 min-w-0">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-50 border border-amber-200/80 text-amber-700 text-xs font-extrabold uppercase tracking-wider">
              <Gamepad2 className="w-3.5 h-3.5" />
              <span>Arena Belajar Interaktif</span>
            </div>
            <h1 className="text-2xl sm:text-3xl md:text-4xl font-black tracking-tight text-gray-900 flex items-center gap-3">
              <span>Game Lab Koding & AI</span>
            </h1>
            <p className="text-sm sm:text-base text-gray-600 max-w-xl leading-relaxed">
              Halo, <span className="text-[var(--theme-primary,var(--color-primary))] font-extrabold">{studentName}</span>! Selamat datang di pusat arena koding SDN 231 Sukaasih. Pilih game favoritmu, kumpulkan bintang, dan asah kemampuan problem solving!
            </p>
          </div>

          {/* Quick Player Rank Card */}
          <div className="bg-white border-2 border-indigo-100 rounded-2xl p-4 sm:p-5 flex items-center gap-4 w-full md:w-auto shrink-0 shadow-sm">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-amber-400 to-orange-400 flex items-center justify-center text-white font-black shadow-md shadow-amber-400/25">
              <Award className="w-7 h-7" />
            </div>
            <div>
              <div className="text-xs text-gray-400 font-bold uppercase tracking-wider">
                Pangkat Koding Siswa
              </div>
              <div className="text-base sm:text-lg font-black text-gray-900 mt-0.5">
                {playerRank}
              </div>
              <div className="text-xs text-amber-600 flex items-center gap-1 font-bold mt-0.5">
                <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" /> {totalStars} Bintang Terkumpul
              </div>
            </div>
          </div>
        </div>

        {/* Stats Bar */}
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 sm:gap-4 mt-7 relative z-10">
          <div className="bg-white border border-gray-100 rounded-2xl p-4 flex items-center gap-3.5 shadow-xs">
            <div className="w-11 h-11 rounded-xl bg-amber-50 text-amber-500 border border-amber-100 flex items-center justify-center shrink-0">
              <Star className="w-5 h-5 fill-amber-400 text-amber-500" />
            </div>
            <div>
              <div className="text-xs font-semibold text-gray-500">Total Bintang</div>
              <div className="text-lg sm:text-xl font-black text-gray-900">{totalStars} ⭐</div>
            </div>
          </div>

          <div className="bg-white border border-gray-100 rounded-2xl p-4 flex items-center gap-3.5 shadow-xs">
            <div className="w-11 h-11 rounded-xl bg-emerald-50 text-emerald-600 border border-emerald-100 flex items-center justify-center shrink-0">
              <Trophy className="w-5 h-5" />
            </div>
            <div>
              <div className="text-xs font-semibold text-gray-500">Level Dituntaskan</div>
              <div className="text-lg sm:text-xl font-black text-gray-900">
                {completedLevels} / 35 Misi
              </div>
            </div>
          </div>

          <div className="col-span-2 sm:col-span-1 bg-white border border-gray-100 rounded-2xl p-4 flex items-center gap-3.5 shadow-xs">
            <div className="w-11 h-11 rounded-xl bg-violet-50 text-violet-600 border border-violet-100 flex items-center justify-center shrink-0">
              <Zap className="w-5 h-5" />
            </div>
            <div>
              <div className="text-xs font-semibold text-gray-500">Bonus XP Belajar</div>
              <div className="text-lg sm:text-xl font-black text-gray-900">+{earnedXp} XP</div>
            </div>
          </div>
        </div>
      </div>

      {/* Katalog Permainan & Filter Bar */}
      <div>
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-5 border-b border-gray-200/80">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-[var(--theme-primary,var(--color-primary))]/10 text-[var(--theme-primary,var(--color-primary))] flex items-center justify-center">
              <Layers className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-extrabold text-lg text-gray-900">
                Katalog Permainan ({GAMES_CATALOG.length} Game Aktif)
              </h2>
              <p className="text-xs text-gray-500">
                Pilih kategori koding sesuai tantangan yang ingin kamu mainkan
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 p-1.5 bg-white rounded-2xl border border-gray-200/80 shadow-xs text-xs sm:text-sm font-bold flex-wrap">
            <button
              type="button"
              onClick={() => setActiveFilter("ALL")}
              className={`px-3.5 py-1.5 rounded-xl transition-all cursor-pointer ${
                activeFilter === "ALL"
                  ? "bg-[var(--theme-primary,var(--color-primary))] text-white shadow-sm"
                  : "text-gray-600 hover:bg-gray-100 hover:text-gray-900"
              }`}
            >
              Semua ({GAMES_CATALOG.length})
            </button>
            <button
              type="button"
              onClick={() => setActiveFilter("LOGIC")}
              className={`px-3.5 py-1.5 rounded-xl transition-all cursor-pointer ${
                activeFilter === "LOGIC"
                  ? "bg-indigo-600 text-white shadow-sm"
                  : "text-gray-600 hover:bg-gray-100 hover:text-gray-900"
              }`}
            >
              Logika & Algoritma
            </button>
            <button
              type="button"
              onClick={() => setActiveFilter("DEBUG")}
              className={`px-3.5 py-1.5 rounded-xl transition-all cursor-pointer ${
                activeFilter === "DEBUG"
                  ? "bg-amber-500 text-white shadow-sm"
                  : "text-gray-600 hover:bg-gray-100 hover:text-gray-900"
              }`}
            >
              Detektif & Debug
            </button>
            <button
              type="button"
              onClick={() => setActiveFilter("PYTHON")}
              className={`px-3.5 py-1.5 rounded-xl transition-all cursor-pointer ${
                activeFilter === "PYTHON"
                  ? "bg-emerald-600 text-white shadow-sm"
                  : "text-gray-600 hover:bg-gray-100 hover:text-gray-900"
              }`}
            >
              Sintaks Python
            </button>
            <button
              type="button"
              onClick={() => setActiveFilter("PIXEL")}
              className={`px-3.5 py-1.5 rounded-xl transition-all cursor-pointer ${
                activeFilter === "PIXEL"
                  ? "bg-rose-600 text-white shadow-sm"
                  : "text-gray-600 hover:bg-gray-100 hover:text-gray-900"
              }`}
            >
              Grafika Piksel
            </button>
            <button
              type="button"
              onClick={() => setActiveFilter("CYBER_AI")}
              className={`px-3.5 py-1.5 rounded-xl transition-all cursor-pointer ${
                activeFilter === "CYBER_AI"
                  ? "bg-cyan-600 text-white shadow-sm"
                  : "text-gray-600 hover:bg-gray-100 hover:text-gray-900"
              }`}
            >
              Siber & AI Cilik
            </button>
          </div>
        </div>

        {/* Game Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mt-6">
          {filteredGames.map((game) => {
            const gameProgress = progress?.gamesProgress?.[game.id] || {};
            const completedCount = Object.keys(gameProgress).length;
            const starsEarned = Object.values(gameProgress).reduce(
              (acc, curr) => acc + curr.stars,
              0
            );

            return (
              <div
                key={game.id}
                className="group card-soft bg-white hover:border-[var(--theme-primary,var(--color-primary))]/40 rounded-3xl overflow-hidden shadow-sm hover:shadow-xl transition-all duration-300 flex flex-col justify-between"
              >
                <div>
                  {/* Poster / Hero Banner Card */}
                  <div
                    className={`p-6 sm:p-7 bg-gradient-to-r ${game.themeColor} relative overflow-hidden text-white`}
                  >
                    <div className="absolute top-0 right-0 -mt-6 -mr-6 w-32 h-32 bg-white/15 rounded-full blur-xl pointer-events-none" />

                    <div className="flex items-start justify-end relative z-10">
                      <div className="text-[11px] bg-white/25 px-3 py-1 rounded-full font-bold backdrop-blur-sm">
                        {game.ageRecommendation}
                      </div>
                    </div>

                    <div className="mt-5 relative z-10">
                      <h3 className="text-xl font-black text-white group-hover:translate-x-0.5 transition-transform">
                        {game.title}
                      </h3>
                      <p className="text-white/90 text-xs font-medium mt-1">
                        {game.subtitle}
                      </p>
                    </div>
                  </div>

                  {/* Body Content */}
                  <div className="p-5 sm:p-6 flex flex-col gap-4">
                    <p className="text-gray-600 text-xs leading-relaxed line-clamp-3">
                      {game.lore}
                    </p>

                    <div className="flex flex-wrap gap-1.5">
                      {game.skillsLearned.slice(0, 3).map((skill, idx) => (
                        <span
                          key={idx}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-indigo-50/70 text-indigo-700 text-[11px] font-bold border border-indigo-100"
                        >
                          <CheckCircle2 className="w-3 h-3 text-emerald-500 shrink-0" />
                          <span>{skill}</span>
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Progress & Actions Footer */}
                <div className="p-5 sm:p-6 pt-0">
                  <div className="pt-4 border-t border-gray-100">
                    <div className="flex items-center justify-between text-xs text-gray-500 mb-2 font-semibold">
                      <span>Progres Misi</span>
                      <span className="font-extrabold text-amber-600">
                        {completedCount} / 5 Level ({starsEarned} ⭐)
                      </span>
                    </div>

                    <div className="w-full bg-gray-100 rounded-full h-2.5 mb-4 overflow-hidden">
                      <div
                        className={`h-full bg-gradient-to-r ${game.themeColor} rounded-full transition-all duration-500`}
                        style={{ width: `${(completedCount / 5) * 100}%` }}
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-2.5">
                      <button
                        type="button"
                        onClick={() => openGameModal(game)}
                        className="w-full py-2.5 px-3 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-700 font-bold text-xs transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
                      >
                        <BookOpen className="w-3.5 h-3.5 text-indigo-600" />
                        Panduan
                      </button>

                      <button
                        type="button"
                        onClick={() => setActiveGame(game.id)}
                        className={`w-full py-2.5 px-3 rounded-xl bg-gradient-to-r ${game.themeColor} hover:brightness-105 text-white font-black text-xs transition-all shadow-md flex items-center justify-center gap-1.5 active:scale-95 cursor-pointer`}
                      >
                        <Play className="w-3.5 h-3.5 fill-white" />
                        Mainkan
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* ============================================================== */}
      {/* SEKSI KHUSUS: ZONA RENCANA & PENGEMBANGAN GAME (TERPISAH JELAS) */}
      {/* ============================================================== */}
      <div className="pt-4">
        <div className="card-soft rounded-3xl bg-gradient-to-br from-indigo-50/70 via-white to-purple-50/60 border-2 border-indigo-100 p-6 sm:p-8 md:p-10 shadow-sm relative overflow-hidden">
          <div className="absolute -top-12 -right-12 w-72 h-72 bg-indigo-500/5 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute -bottom-12 -left-12 w-72 h-72 bg-purple-500/5 rounded-full blur-3xl pointer-events-none" />

          {/* Section Header */}
          <div className="relative z-10 flex flex-col md:flex-row md:items-end justify-between gap-6 pb-8 border-b border-indigo-100">
            <div className="max-w-2xl">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-100 text-indigo-700 text-xs font-extrabold uppercase tracking-wider mb-2">
                <Sparkles className="w-3.5 h-3.5" />
                <span>Segera Hadir</span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-black text-gray-900 tracking-tight">
                Game Kolaborasi Lintas Pelajaran
              </h2>
              <p className="mt-2 text-sm sm:text-base text-gray-600 leading-relaxed">
                Zona koding masa depan SDN 231 Sukaasih yang memadukan materi koding dengan Matematika, Bahasa Indonesia, IPA Sains, dan Seni Musik. Game di zona ini masih dalam tahap perancangan dan belum dapat dimainkan.
              </p>
            </div>

            <div className="shrink-0 flex items-center gap-2.5 px-4 py-2 rounded-2xl bg-white border border-amber-200 text-xs text-amber-800 shadow-xs">
              <span className="w-2.5 h-2.5 rounded-full bg-amber-400 animate-pulse" />
              <span className="font-bold">Status: Tahap Perancangan</span>
            </div>
          </div>

          {/* Upcoming Games Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5 mt-8 relative z-10">
            {UPCOMING_GAMES.map((upcoming) => (
              <div
                key={upcoming.id}
                className="bg-white border-2 border-dashed border-gray-200 hover:border-indigo-300 rounded-2xl overflow-hidden flex flex-col justify-between transition-all duration-300 shadow-xs hover:shadow-md group"
              >
                <div>
                  <div className="px-4 py-3 bg-gray-50 border-b border-dashed border-gray-200 flex items-center justify-between gap-2">
                    <span className="text-xs font-extrabold text-indigo-700 tracking-wide truncate">
                      {upcoming.collaborationSubject}
                    </span>
                    <span className="flex items-center gap-1 text-[11px] font-bold text-amber-700 bg-amber-50 border border-amber-200 px-2 py-0.5 rounded-full shrink-0">
                      <Lock className="w-3 h-3" />
                      Terkunci
                    </span>
                  </div>

                  <div className="p-5 flex flex-col gap-3">
                    <div>
                      <h3 className="text-base font-black text-gray-900 group-hover:text-indigo-700 transition-colors">
                        {upcoming.title}
                      </h3>
                      <p className="text-gray-500 text-xs font-medium mt-1 leading-snug">
                        {upcoming.teaserSubtitle}
                      </p>
                    </div>

                    <p className="text-gray-600 text-xs leading-relaxed line-clamp-3">
                      {upcoming.teaserLore}
                    </p>

                    <div className="pt-2">
                      <div className="text-[11px] font-bold text-gray-400 uppercase tracking-wider mb-1.5">
                        Fokus Pembelajaran:
                      </div>
                      <div className="flex flex-col gap-1">
                        {upcoming.skillsPreview.slice(0, 2).map((sk, idx) => (
                          <div
                            key={idx}
                            className="text-[11px] text-gray-700 font-medium flex items-center gap-1.5"
                          >
                            <span className="w-1.5 h-1.5 rounded-full bg-indigo-500 shrink-0" />
                            <span className="truncate">{sk}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>

                <div className="p-4 pt-0">
                  <div className="pt-3 border-t border-gray-100 flex flex-col gap-2.5">
                    <div className="text-[11px] text-gray-500 font-semibold text-center">
                      {upcoming.releaseTarget}
                    </div>
                    <button
                      type="button"
                      onClick={() => setSelectedUpcomingGame(upcoming)}
                      className="w-full py-2.5 px-3 rounded-xl bg-indigo-50 hover:bg-indigo-600 text-indigo-700 hover:text-white font-bold text-xs transition-colors flex items-center justify-center gap-2 border border-indigo-100 cursor-pointer"
                    >
                      <BookOpen className="w-3.5 h-3.5" />
                      <span>Lihat Rincian Konsep</span>
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Educational Assurance Footer */}
      <div className="bg-white border border-gray-100 rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-gray-500 shadow-xs">
        <div className="flex items-center gap-2.5 text-center sm:text-left">
          <Bot className="w-5 h-5 text-indigo-600 shrink-0" />
          <span className="font-medium">
            Progres belajar dan skor tersimpan otomatis di database SDN 231 Sukaasih.
          </span>
        </div>
        <div className="flex items-center gap-3 shrink-0 text-gray-400 font-semibold">
          <span>Sistem Aman & Terverifikasi</span>
          <span>•</span>
          <span>Responsif Ponsel & Tablet</span>
        </div>
      </div>

      {/* Game Details Modal (Game Aktif) */}
      {selectedModalGame && (
        <GameDetailModal
          game={selectedModalGame}
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          onPlay={handlePlayFromModal}
          completedLevelsCount={
            Object.keys(progress?.gamesProgress?.[selectedModalGame.id] || {}).length
          }
          totalLevelsCount={5}
          totalStarsEarned={Object.values(
            progress?.gamesProgress?.[selectedModalGame.id] || {}
          ).reduce((acc, c) => acc + c.stars, 0)}
        />
      )}

      {/* Detail Modal untuk Upcoming Game (Light Soft UI matching GameDetailModal) */}
      {selectedUpcomingGame && (
        <div className="fixed inset-0 z-[130] bg-gray-950/60 backdrop-blur-sm p-4 flex items-center justify-center animate-in fade-in duration-200">
          <div className="bg-white border border-gray-100 rounded-3xl w-full max-w-lg overflow-hidden shadow-2xl flex flex-col text-gray-800">
            <div
              className={`p-6 bg-gradient-to-r ${selectedUpcomingGame.themeColor} text-white flex items-center justify-between relative`}
            >
              <div>
                <span className="px-2.5 py-0.5 rounded-full text-xs font-black uppercase tracking-wider bg-black/20 backdrop-blur-sm border border-white/20">
                  {selectedUpcomingGame.collaborationSubject}
                </span>
                <h3 className="text-xl font-black mt-2">{selectedUpcomingGame.title}</h3>
                <p className="text-white/90 text-xs mt-0.5">
                  {selectedUpcomingGame.teaserSubtitle}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedUpcomingGame(null)}
                className="w-8 h-8 rounded-full bg-black/20 hover:bg-black/35 flex items-center justify-center text-white transition-colors shrink-0 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-4 text-xs sm:text-sm text-gray-600 max-h-[70vh] overflow-y-auto">
              <div>
                <h4 className="text-xs font-extrabold text-indigo-700 uppercase tracking-wider mb-1">
                  Ringkasan Misi:
                </h4>
                <p className="leading-relaxed text-gray-700 bg-gray-50 p-3.5 rounded-2xl border border-gray-100">
                  {selectedUpcomingGame.teaserLore}
                </p>
              </div>

              <div className="p-4 bg-purple-50/70 border border-purple-200/70 rounded-2xl">
                <div className="text-xs font-bold text-purple-800 mb-1">
                  Catatan Pengembang:
                </div>
                <p className="italic text-purple-700 leading-relaxed">
                  &ldquo;{selectedUpcomingGame.sneakPeekQuote}&rdquo;
                </p>
              </div>

              <div>
                <h4 className="text-xs font-extrabold text-gray-500 uppercase tracking-wider mb-2">
                  Materi yang Akan Kamu Pelajari:
                </h4>
                <ul className="space-y-1.5">
                  {selectedUpcomingGame.skillsPreview.map((skill, i) => (
                    <li
                      key={i}
                      className="flex items-center gap-2 text-gray-700 font-semibold bg-gray-50 px-3 py-2 rounded-xl border border-gray-100"
                    >
                      <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                      <span>{skill}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="p-4 bg-gray-50 border-t border-gray-100 flex items-center justify-between">
              <span className="text-xs text-gray-500 font-semibold flex items-center gap-1.5">
                <Lock className="w-3.5 h-3.5 text-amber-500" />
                {selectedUpcomingGame.releaseTarget}
              </span>
              <button
                type="button"
                onClick={() => setSelectedUpcomingGame(null)}
                className="px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs transition-colors cursor-pointer"
              >
                Tutup
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
