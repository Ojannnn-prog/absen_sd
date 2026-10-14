"use client";

import React, { useState } from "react";
import { 
  FLASH_CARDS_DATA, 
  FlashCard, 
  CardCategory 
} from "@/lib/flashCardsData";
import { 
  StudentCardsStatus, 
  claimDailyFlashCard 
} from "@/app/actions/studentFlashCards";
import { 
  Gift, 
  Sparkles, 
  Lock, 
  RotateCw, 
  Trophy, 
  CheckCircle2, 
  X, 
  BookOpen, 
  Zap, 
  Shield, 
  Brain,
  Layers,
  ArrowLeft
} from "lucide-react";
import Link from "next/link";

interface FlashCardClientProps {
  initialStatus: StudentCardsStatus | null;
  studentName: string;
}

// Efek audio sintetis ramah anak menggunakan Web Audio API
function playCardFlipSound() {
  try {
    const AudioCtxClass = window.AudioContext || (window as unknown as { webkitAudioContext: typeof window.AudioContext }).webkitAudioContext;
    if (!AudioCtxClass) return;
    const ctx = new AudioCtxClass();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = "sine";
    osc.frequency.setValueAtTime(300, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(600, ctx.currentTime + 0.1);

    gain.gain.setValueAtTime(0.15, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.1);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.1);
  } catch {
    // Ignore audio error jika browser memblokir autoplay audio
  }
}

function playUnboxCelebrationSound() {
  try {
    const AudioCtxClass = window.AudioContext || (window as unknown as { webkitAudioContext: typeof window.AudioContext }).webkitAudioContext;
    if (!AudioCtxClass) return;
    const ctx = new AudioCtxClass();
    const notes = [261.63, 329.63, 392.00, 523.25]; // C4, E4, G4, C5 (Fanfare)

    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const startTime = ctx.currentTime + idx * 0.08;

      osc.type = "triangle";
      osc.frequency.setValueAtTime(freq, startTime);

      gain.gain.setValueAtTime(0.2, startTime);
      gain.gain.exponentialRampToValueAtTime(0.01, startTime + 0.3);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(startTime);
      osc.stop(startTime + 0.35);
    });
  } catch {
    // Ignore audio error
  }
}

export default function FlashCardClient({ initialStatus, studentName }: FlashCardClientProps) {
  const [status, setStatus] = useState<StudentCardsStatus | null>(initialStatus);
  const [activeCategory, setActiveCategory] = useState<"all" | CardCategory>("all");
  const [flippedCards, setFlippedCards] = useState<Record<number, boolean>>({});
  const [isClaiming, setIsClaiming] = useState(false);
  const [unboxedCard, setUnboxedCard] = useState<FlashCard | null>(null);
  const [selectedZoomCard, setSelectedZoomCard] = useState<FlashCard | null>(null);
  const [zoomFlipped, setZoomFlipped] = useState(false);

  // Buat Set berisi ID kartu yang sudah dikoleksi
  const ownedCardIds = new Set(status?.collectedCards.map((c) => c.cardId) || []);
  const totalOwned = ownedCardIds.size;
  const isAllOwned = totalOwned >= 30;

  // Toggle putar kartu di galeri
  const handleToggleFlip = (cardId: number) => {
    playCardFlipSound();
    setFlippedCards((prev) => ({
      ...prev,
      [cardId]: !prev[cardId],
    }));
  };

  // Handler klaim kartu harian
  const handleClaimCard = async () => {
    if (isClaiming || status?.alreadyClaimedToday || isAllOwned) return;

    setIsClaiming(true);
    try {
      const result = await claimDailyFlashCard();
      if (result.success && result.newCardId) {
        playUnboxCelebrationSound();
        const found = FLASH_CARDS_DATA.find((c) => c.id === result.newCardId);
        if (found) {
          setUnboxedCard(found);
        }

        // Perbarui status lokal
        setStatus((prev) => {
          if (!prev) return null;
          return {
            ...prev,
            alreadyClaimedToday: true,
            totalCollected: prev.totalCollected + 1,
            collectedCards: [
              ...prev.collectedCards,
              { cardId: result.newCardId!, unlockedAt: new Date().toISOString() },
            ],
          };
        });
      } else {
        alert(result.message);
      }
    } catch (err) {
      console.error(err);
      alert("Terjadi kesalahan saat mengklaim kartu.");
    } finally {
      setIsClaiming(false);
    }
  };

  // Filter kartu berdasarkan kategori
  const filteredCards = FLASH_CARDS_DATA.filter((card) => {
    if (activeCategory === "all") return true;
    return card.category === activeCategory;
  });

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-900 via-slate-900 to-indigo-950 text-white pb-20">
      {/* 3D Transform Custom CSS */}
      <style jsx global>{`
        .perspective-1000 {
          perspective: 1000px;
        }
        .preserve-3d {
          transform-style: preserve-3d;
        }
        .backface-hidden {
          backface-visibility: hidden;
          -webkit-backface-visibility: hidden;
        }
        .rotate-y-180 {
          transform: rotateY(180deg);
        }
      `}</style>

      {/* Top Banner / Hero Header */}
      <div className="relative overflow-hidden border-b border-indigo-900/50 bg-slate-950/40">
        <div className="absolute top-0 right-1/4 -mt-10 w-96 h-96 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 right-10 -mb-10 w-64 h-64 bg-teal-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="max-w-6xl mx-auto px-4 sm:px-6 pt-8 pb-10">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div>
              <div className="flex items-center gap-3 mb-2">
                <Link
                  href="/student"
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-400 hover:text-white transition-colors py-1 px-2.5 rounded-lg bg-slate-800/80 hover:bg-slate-800 border border-slate-700/80"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>Kembali ke Beranda</span>
                </Link>
                <span className="text-xs text-indigo-400 font-semibold">• Album Digital Siswa</span>
              </div>

              <h1 className="text-2xl sm:text-3xl md:text-4xl font-extrabold tracking-tight text-white flex items-center gap-3">
                <span className="p-2 rounded-2xl bg-indigo-600/30 border border-indigo-500/40 text-xl sm:text-2xl">🃏</span>
                <span>Kartu Koleksi IT Cilik</span>
              </h1>
              <p className="mt-2 text-sm sm:text-base text-slate-300 max-w-xl leading-relaxed">
                Halo, <span className="text-indigo-300 font-semibold">{studentName}</span>! Kumpulkan 30 kartu pengetahuan IT dan koding melalui login setiap hari. Sentuh kartumu untuk melihat fakta dan rahasia cara kerjanya!
              </p>
            </div>

            {/* Quick Album Stats Counter */}
            <div className="bg-slate-800/80 backdrop-blur-md border border-slate-700/80 rounded-2xl p-4 sm:p-5 flex items-center gap-4 shrink-0 shadow-xl">
              <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-cyan-500 to-indigo-500 flex items-center justify-center text-white font-black shadow-lg shadow-indigo-500/20">
                <Layers className="w-7 h-7" />
              </div>
              <div>
                <div className="text-xs text-slate-400 font-medium">Koleksi Terbuka</div>
                <div className="text-xl sm:text-2xl font-black text-white">
                  {totalOwned} <span className="text-sm font-semibold text-slate-400">/ 30 Kartu</span>
                </div>
                <div className="text-xs text-indigo-300 flex items-center gap-1 font-semibold mt-0.5">
                  <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                  {isAllOwned ? "Koleksi Selesai!" : `${30 - totalOwned} kartu terkunci`}
                </div>
              </div>
            </div>
          </div>

          {/* Progress Bar Album */}
          <div className="mt-6 pt-6 border-t border-slate-800/80">
            <div className="flex items-center justify-between text-xs text-slate-400 mb-2 font-medium">
              <span>Kelengkapan Album 30 Hari</span>
              <span className="font-bold text-amber-400">
                {Math.round((totalOwned / 30) * 100)}% Lengkap
              </span>
            </div>
            <div className="w-full bg-slate-800 rounded-full h-2.5 overflow-hidden border border-slate-700">
              <div
                className="h-full bg-gradient-to-r from-cyan-500 via-indigo-500 to-purple-500 rounded-full transition-all duration-700"
                style={{ width: `${(totalOwned / 30) * 100}%` }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="max-w-6xl mx-auto px-4 sm:px-6 pt-8">
        {/* Daily Claim Box */}
        <div className="rounded-3xl bg-gradient-to-r from-slate-950 via-indigo-950/70 to-slate-950 border-2 border-indigo-900/60 p-6 sm:p-8 shadow-2xl relative overflow-hidden mb-10">
          <div className="absolute top-0 right-0 -mt-10 -mr-10 w-72 h-72 bg-indigo-500/15 rounded-full blur-3xl pointer-events-none" />

          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 relative z-10">
            <div className="flex items-start gap-4">
              <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl bg-amber-500/20 border border-amber-500/40 text-amber-400 flex items-center justify-center shrink-0 shadow-lg">
                <Gift className="w-8 h-8" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="text-xl sm:text-2xl font-black text-white">
                    Hadiah Kartu Harian (Daily Login)
                  </h2>
                  {status?.alreadyClaimedToday && (
                    <span className="text-[11px] font-bold text-emerald-300 bg-emerald-950/80 border border-emerald-800/80 px-2 py-0.5 rounded-full flex items-center gap-1">
                      <CheckCircle2 className="w-3 h-3" /> Sudah Klaim
                    </span>
                  )}
                </div>
                <p className="mt-1 text-xs sm:text-sm text-slate-300 leading-relaxed max-w-xl">
                  {isAllOwned
                    ? "Hebat sekali! Seluruh 30 kartu IT telah berhasil kamu kumpulkan secara lengkap!"
                    : status?.alreadyClaimedToday
                    ? "Kamu sudah membuka 1 kartu hari ini! Terus login setiap hari aktif untuk membuka sisa kartu lainnya secara acak."
                    : "Satu kartu misteri siap dibuka untuk hari aktif ini! Klik tombol untuk membuka kartu acak barumu."}
                </p>
              </div>
            </div>

            <div className="shrink-0">
              {isAllOwned ? (
                <div className="px-5 py-3 rounded-2xl bg-amber-500/20 border border-amber-500/40 text-amber-300 text-xs sm:text-sm font-bold flex items-center gap-2">
                  <Trophy className="w-5 h-5" />
                  <span>Koleksi Master IT Selesai!</span>
                </div>
              ) : status?.alreadyClaimedToday ? (
                <div className="px-5 py-3 rounded-2xl bg-slate-800/80 border border-slate-700 text-slate-300 text-xs sm:text-sm font-semibold flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                  <span>Kembali Lagi Besok</span>
                </div>
              ) : (
                <button
                  onClick={handleClaimCard}
                  disabled={isClaiming}
                  className="px-6 py-3.5 rounded-2xl bg-gradient-to-r from-amber-500 via-orange-500 to-amber-600 hover:brightness-110 active:scale-95 text-slate-950 font-black text-sm transition-all shadow-xl shadow-amber-500/25 flex items-center gap-2.5 cursor-pointer disabled:opacity-60"
                >
                  <Sparkles className="w-4 h-4 fill-slate-950" />
                  <span>{isClaiming ? "Membuka Kartu..." : "Buka Kartu Misteri Hari Ini! 🎁"}</span>
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Category Filter Tabs */}
        <div className="flex items-center justify-between gap-4 flex-wrap mb-6">
          <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none max-w-full">
            <button
              onClick={() => setActiveCategory("all")}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap cursor-pointer ${
                activeCategory === "all"
                  ? "bg-indigo-600 text-white shadow-lg shadow-indigo-600/30"
                  : "bg-slate-800/70 hover:bg-slate-800 text-slate-400 hover:text-white border border-slate-700/60"
              }`}
            >
              Semua Kartu (30)
            </button>
            <button
              onClick={() => setActiveCategory("hardware")}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap cursor-pointer ${
                activeCategory === "hardware"
                  ? "bg-indigo-600 text-white shadow-lg shadow-indigo-600/30"
                  : "bg-slate-800/70 hover:bg-slate-800 text-slate-400 hover:text-white border border-slate-700/60"
              }`}
            >
              Perangkat Keras (7)
            </button>
            <button
              onClick={() => setActiveCategory("software")}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap cursor-pointer ${
                activeCategory === "software"
                  ? "bg-indigo-600 text-white shadow-lg shadow-indigo-600/30"
                  : "bg-slate-800/70 hover:bg-slate-800 text-slate-400 hover:text-white border border-slate-700/60"
              }`}
            >
              Perangkat Lunak (7)
            </button>
            <button
              onClick={() => setActiveCategory("ai")}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap cursor-pointer ${
                activeCategory === "ai"
                  ? "bg-indigo-600 text-white shadow-lg shadow-indigo-600/30"
                  : "bg-slate-800/70 hover:bg-slate-800 text-slate-400 hover:text-white border border-slate-700/60"
              }`}
            >
              Kecerdasan Buatan (8)
            </button>
            <button
              onClick={() => setActiveCategory("network")}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap cursor-pointer ${
                activeCategory === "network"
                  ? "bg-indigo-600 text-white shadow-lg shadow-indigo-600/30"
                  : "bg-slate-800/70 hover:bg-slate-800 text-slate-400 hover:text-white border border-slate-700/60"
              }`}
            >
              Jaringan & Awan (4)
            </button>
            <button
              onClick={() => setActiveCategory("security")}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap cursor-pointer ${
                activeCategory === "security"
                  ? "bg-indigo-600 text-white shadow-lg shadow-indigo-600/30"
                  : "bg-slate-800/70 hover:bg-slate-800 text-slate-400 hover:text-white border border-slate-700/60"
              }`}
            >
              Keamanan Siber (4)
            </button>
          </div>

          <div className="text-xs text-slate-400 font-medium">
            💡 <span className="text-slate-300">Sentuh kartu</span> yang terbuka untuk membalik sisi depan & belakang
          </div>
        </div>

        {/* 30 Cards Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {filteredCards.map((card) => {
            const isOwned = ownedCardIds.has(card.id);
            const isFlipped = !!flippedCards[card.id];

            // JIKA KARTU TERKUNCI (BELUM DIKLAIM)
            if (!isOwned) {
              return (
                <div
                  key={card.id}
                  className="rounded-3xl bg-slate-900/60 border-2 border-dashed border-slate-800 p-5 flex flex-col justify-between items-center text-center min-h-[380px] shadow-lg relative overflow-hidden group hover:border-slate-700 transition-colors"
                >
                  <div className="w-full flex items-center justify-between text-slate-500 text-xs font-bold">
                    <span>#{String(card.id).padStart(2, "0")}</span>
                    <span className="flex items-center gap-1 text-[11px] bg-slate-950/80 px-2 py-0.5 rounded-full border border-slate-800">
                      <Lock className="w-3 h-3 text-amber-500/80" /> Terkunci
                    </span>
                  </div>

                  <div className="flex flex-col items-center justify-center my-auto py-6">
                    <div className="w-20 h-20 rounded-2xl bg-slate-950/80 border border-slate-800 flex items-center justify-center text-3xl opacity-30 group-hover:scale-105 transition-transform">
                      🔒
                    </div>
                    <div className="mt-4 font-black text-slate-500 text-base">
                      Kartu Misteri #{String(card.id).padStart(2, "0")}
                    </div>
                    <div className="text-[11px] text-slate-600 font-semibold mt-1">
                      {card.categoryLabel}
                    </div>
                    <p className="text-[11px] text-slate-500 mt-3 max-w-[200px] leading-relaxed">
                      Login harian untuk membuka kartu ini secara acak
                    </p>
                  </div>

                  <div className="w-full pt-3 border-t border-slate-800/80 text-[11px] text-slate-500 font-medium">
                    Status: Belum Terbuka
                  </div>
                </div>
              );
            }

            // JIKA KARTU SUDAH TERBUKA (BISA DI-FLIP 3D)
            return (
              <div
                key={card.id}
                className="perspective-1000 min-h-[390px] cursor-pointer"
                onClick={() => handleToggleFlip(card.id)}
              >
                <div
                  className={`relative w-full h-full preserve-3d transition-transform duration-700 rounded-3xl ${
                    isFlipped ? "rotate-y-180" : ""
                  }`}
                >
                  {/* ========================================= */}
                  {/* SISI DEPAN: STATISTIK & RARITY KARTU      */}
                  {/* ========================================= */}
                  <div className="absolute inset-0 backface-hidden rounded-3xl bg-slate-900 border-2 border-indigo-900/60 hover:border-indigo-500/60 p-5 flex flex-col justify-between shadow-2xl transition-all overflow-hidden group">
                    <div>
                      {/* Top Bar: Nomor Kartu & Rarity Badge */}
                      <div className="flex items-center justify-between gap-2 mb-3">
                        <span className="text-xs font-mono font-bold text-slate-400">
                          #{String(card.id).padStart(2, "0")}
                        </span>
                        <span className={`text-[11px] font-black uppercase px-2.5 py-0.5 rounded-full border ${card.rarityBadgeColor}`}>
                          {card.rarityLabel}
                        </span>
                      </div>

                      {/* Icon & Card Title */}
                      <div className="flex flex-col items-center text-center mt-1">
                        <div className={`w-16 h-16 rounded-2xl bg-gradient-to-tr ${card.cardTheme} flex items-center justify-center text-3xl shadow-lg mb-3 group-hover:scale-105 transition-transform`}>
                          {card.icon}
                        </div>
                        <h3 className="text-base font-black text-white group-hover:text-indigo-200 transition-colors">
                          {card.name}
                        </h3>
                        <p className="text-[11px] text-indigo-300 font-semibold mt-0.5 leading-snug">
                          {card.subtitle}
                        </p>
                      </div>

                      {/* RPG Stats Bars */}
                      <div className="mt-4 pt-3 border-t border-slate-800/80 space-y-2">
                        {/* Power */}
                        <div>
                          <div className="flex items-center justify-between text-[11px] font-bold mb-1">
                            <span className="flex items-center gap-1 text-amber-300">
                              <Zap className="w-3 h-3 fill-amber-300" /> Kekuatan
                            </span>
                            <span className="text-white">{card.stats.power}%</span>
                          </div>
                          <div className="w-full bg-slate-950 rounded-full h-1.5 overflow-hidden">
                            <div
                              className="h-full bg-gradient-to-r from-amber-500 to-yellow-400 rounded-full"
                              style={{ width: `${card.stats.power}%` }}
                            />
                          </div>
                        </div>

                        {/* Defense */}
                        <div>
                          <div className="flex items-center justify-between text-[11px] font-bold mb-1">
                            <span className="flex items-center gap-1 text-cyan-300">
                              <Shield className="w-3 h-3 fill-cyan-300" /> Ketahanan
                            </span>
                            <span className="text-white">{card.stats.defense}%</span>
                          </div>
                          <div className="w-full bg-slate-950 rounded-full h-1.5 overflow-hidden">
                            <div
                              className="h-full bg-gradient-to-r from-cyan-500 to-blue-400 rounded-full"
                              style={{ width: `${card.stats.defense}%` }}
                            />
                          </div>
                        </div>

                        {/* Difficulty */}
                        <div>
                          <div className="flex items-center justify-between text-[11px] font-bold mb-1">
                            <span className="flex items-center gap-1 text-purple-300">
                              <Brain className="w-3 h-3" /> Kesulitan
                            </span>
                            <span className="text-white">{card.stats.difficulty}%</span>
                          </div>
                          <div className="w-full bg-slate-950 rounded-full h-1.5 overflow-hidden">
                            <div
                              className="h-full bg-gradient-to-r from-purple-500 to-pink-400 rounded-full"
                              style={{ width: `${card.stats.difficulty}%` }}
                            />
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Bottom Action: Hint sentuh flip */}
                    <div className="mt-3 pt-2.5 border-t border-slate-800/80 flex items-center justify-between text-[11px] text-slate-400">
                      <span className="truncate text-slate-400 font-medium">{card.categoryLabel}</span>
                      <span className="flex items-center gap-1 text-indigo-300 font-bold hover:underline shrink-0">
                        <RotateCw className="w-3 h-3" /> Balik Kartu
                      </span>
                    </div>
                  </div>

                  {/* ======================================================== */}
                  {/* SISI BELAKANG: 100% BAHASA INDONESIA BENTUK PENJELASAN  */}
                  {/* ======================================================== */}
                  <div className="absolute inset-0 backface-hidden rotate-y-180 rounded-3xl bg-slate-950 border-2 border-indigo-700/80 p-5 flex flex-col justify-between shadow-2xl overflow-y-auto scrollbar-none text-left">
                    <div className="space-y-3">
                      {/* Header Belakang */}
                      <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-slate-800">
                        <div className="flex items-center gap-2">
                          <span className="text-xl">{card.icon}</span>
                          <div>
                            <h4 className="text-sm font-black text-white">{card.name}</h4>
                            <span className="text-[10px] text-indigo-300 font-semibold">{card.categoryLabel}</span>
                          </div>
                        </div>
                        <span className="text-xs font-mono font-bold text-slate-400">
                          #{String(card.id).padStart(2, "0")}
                        </span>
                      </div>

                      {/* 1. Apa Fungsinya? */}
                      <div>
                        <div className="text-[11px] font-bold text-amber-300 flex items-center gap-1 mb-0.5">
                          <BookOpen className="w-3 h-3" /> Apa Fungsinya?
                        </div>
                        <p className="text-[11px] text-slate-200 leading-relaxed">
                          {card.explanation.functionDescription}
                        </p>
                      </div>

                      {/* 2. Cara Kerja / Analogi */}
                      <div>
                        <div className="text-[11px] font-bold text-cyan-300 flex items-center gap-1 mb-0.5">
                          ⚙️ Bagaimana Cara Kerjanya?
                        </div>
                        <p className="text-[11px] text-slate-300 leading-relaxed italic bg-slate-900/80 p-2 rounded-xl border border-slate-800">
                          &ldquo;{card.explanation.howItWorks}&rdquo;
                        </p>
                      </div>

                      {/* 3. Keahlian Hebat & Fakta Keren */}
                      <div className="space-y-2">
                        <div>
                          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                            Keahlian Hebat:
                          </span>
                          <span className="text-xs font-bold text-indigo-200">
                            💥 {card.explanation.specialSkill}
                          </span>
                        </div>

                        <div>
                          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                            Fakta Keren:
                          </span>
                          <p className="text-[11px] text-slate-300 leading-snug">
                            💡 {card.explanation.funFact}
                          </p>
                        </div>
                      </div>
                    </div>

                    {/* Bottom Return Action */}
                    <div className="pt-2 mt-3 border-t border-slate-800/80 flex items-center justify-between text-[11px]">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedZoomCard(card);
                          setZoomFlipped(true);
                        }}
                        className="text-xs font-bold text-indigo-400 hover:text-indigo-300 flex items-center gap-1 cursor-pointer"
                      >
                        Perbesar 🔍
                      </button>

                      <span className="flex items-center gap-1 text-slate-400 font-semibold">
                        <RotateCw className="w-3 h-3 text-indigo-400" /> Balik ke Depan
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* ============================================================== */}
      {/* MODAL UNBOXING CELEBRATION (Saat dapat kartu baru hari ini)    */}
      {/* ============================================================== */}
      {unboxedCard && (
        <div className="fixed inset-0 z-[150] bg-black/80 backdrop-blur-md p-4 flex items-center justify-center animate-in fade-in duration-300">
          <div className="bg-gradient-to-b from-slate-900 via-indigo-950 to-slate-950 border-2 border-amber-500/50 rounded-3xl w-full max-w-sm overflow-hidden shadow-2xl p-6 text-center text-white relative">
            <div className="w-16 h-16 rounded-full bg-amber-500/20 text-amber-400 flex items-center justify-center mx-auto mb-3 shadow-lg">
              <Sparkles className="w-8 h-8 fill-amber-400" />
            </div>

            <div className="text-xs font-bold text-amber-300 uppercase tracking-wider">
              Selamat! Kartu Baru Terbuka!
            </div>
            <h3 className="text-2xl font-black text-white mt-1">
              {unboxedCard.name}
            </h3>
            <p className="text-xs text-indigo-300 font-semibold mt-0.5">
              {unboxedCard.subtitle}
            </p>

            <div className="my-5 p-4 rounded-2xl bg-slate-900/90 border border-indigo-700/60 flex flex-col items-center">
              <div className={`w-20 h-20 rounded-2xl bg-gradient-to-tr ${unboxedCard.cardTheme} flex items-center justify-center text-4xl shadow-xl mb-3`}>
                {unboxedCard.icon}
              </div>
              <div className={`text-xs font-bold uppercase px-3 py-1 rounded-full border ${unboxedCard.rarityBadgeColor}`}>
                Tingkat: {unboxedCard.rarityLabel}
              </div>

              {/* Mini Stats */}
              <div className="grid grid-cols-3 gap-2 w-full mt-4 text-center">
                <div className="bg-slate-950/80 p-2 rounded-xl border border-slate-800">
                  <div className="text-[10px] text-amber-300 font-bold">Kekuatan</div>
                  <div className="text-sm font-black text-white">{unboxedCard.stats.power}%</div>
                </div>
                <div className="bg-slate-950/80 p-2 rounded-xl border border-slate-800">
                  <div className="text-[10px] text-cyan-300 font-bold">Ketahanan</div>
                  <div className="text-sm font-black text-white">{unboxedCard.stats.defense}%</div>
                </div>
                <div className="bg-slate-950/80 p-2 rounded-xl border border-slate-800">
                  <div className="text-[10px] text-purple-300 font-bold">Kesulitan</div>
                  <div className="text-sm font-black text-white">{unboxedCard.stats.difficulty}%</div>
                </div>
              </div>
            </div>

            <p className="text-xs text-slate-300 leading-relaxed mb-6">
              Kartu ini telah ditambahkan ke album koleksimu. Kamu bisa membalik kartu untuk membaca fakta dan rahasia cara kerjanya!
            </p>

            <button
              onClick={() => setUnboxedCard(null)}
              className="w-full py-3 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 hover:brightness-110 text-slate-950 font-black text-sm shadow-xl transition-all cursor-pointer"
            >
              Masukkan ke Album Koleksi 🌟
            </button>
          </div>
        </div>
      )}

      {/* ============================================================== */}
      {/* MODAL ZOOM DETAIL KARTU (Nyaman untuk membaca di layar ponsel) */}
      {/* ============================================================== */}
      {selectedZoomCard && (
        <div className="fixed inset-0 z-[140] bg-black/80 backdrop-blur-sm p-4 flex items-center justify-center animate-in fade-in duration-200">
          <div className="bg-slate-950 border-2 border-indigo-700 rounded-3xl w-full max-w-md overflow-hidden shadow-2xl p-6 text-white relative max-h-[85vh] flex flex-col justify-between">
            <button
              onClick={() => {
                setSelectedZoomCard(null);
                setZoomFlipped(false);
              }}
              className="absolute top-4 right-4 w-8 h-8 rounded-full bg-slate-800 hover:bg-slate-700 flex items-center justify-center text-slate-300 hover:text-white transition-colors"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="overflow-y-auto scrollbar-none pr-1">
              <div className="flex items-center gap-3 mb-4">
                <div className={`w-14 h-14 rounded-2xl bg-gradient-to-tr ${selectedZoomCard.cardTheme} flex items-center justify-center text-3xl shrink-0 shadow-lg`}>
                  {selectedZoomCard.icon}
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-mono font-bold text-slate-400">
                      #{String(selectedZoomCard.id).padStart(2, "0")}
                    </span>
                    <span className={`text-[10px] font-black uppercase px-2 py-0.5 rounded-full border ${selectedZoomCard.rarityBadgeColor}`}>
                      {selectedZoomCard.rarityLabel}
                    </span>
                  </div>
                  <h3 className="text-lg font-black text-white mt-0.5">{selectedZoomCard.name}</h3>
                  <p className="text-xs text-indigo-300 font-semibold">{selectedZoomCard.subtitle}</p>
                </div>
              </div>

              {/* Konten Penjelasan Bahasa Indonesia Lengkap */}
              <div className="space-y-4 text-xs sm:text-sm">
                <div className="p-3.5 rounded-2xl bg-slate-900 border border-slate-800">
                  <div className="font-bold text-amber-300 text-xs mb-1">
                    📖 Apa Fungsinya?
                  </div>
                  <p className="text-slate-200 leading-relaxed text-xs sm:text-sm">
                    {selectedZoomCard.explanation.functionDescription}
                  </p>
                </div>

                <div className="p-3.5 rounded-2xl bg-indigo-950/50 border border-indigo-800/60">
                  <div className="font-bold text-cyan-300 text-xs mb-1">
                    ⚙️ Bagaimana Cara Kerjanya? (Analogi Dunia Nyata)
                  </div>
                  <p className="text-slate-200 leading-relaxed italic text-xs sm:text-sm">
                    &ldquo;{selectedZoomCard.explanation.howItWorks}&rdquo;
                  </p>
                </div>

                <div className="p-3.5 rounded-2xl bg-slate-900 border border-slate-800 space-y-2">
                  <div>
                    <div className="text-[11px] font-bold text-slate-400 uppercase">Keahlian Hebat:</div>
                    <div className="text-xs sm:text-sm font-bold text-indigo-300">
                      💥 {selectedZoomCard.explanation.specialSkill}
                    </div>
                  </div>
                  <div>
                    <div className="text-[11px] font-bold text-slate-400 uppercase">Fakta Keren:</div>
                    <div className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                      💡 {selectedZoomCard.explanation.funFact}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-5 pt-3 border-t border-slate-800 flex items-center justify-between">
              <span className="text-xs text-slate-400">{selectedZoomCard.categoryLabel}</span>
              <button
                onClick={() => {
                  setSelectedZoomCard(null);
                  setZoomFlipped(false);
                }}
                className="px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs transition-colors cursor-pointer"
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
