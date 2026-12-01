"use client";

import React, { useState } from "react";
import {
  FLASH_CARDS_DATA,
  FlashCard,
  CardCategory,
  CardRarity,
} from "@/lib/flashCardsData";
import {
  StudentCardsStatus,
  claimDailyFlashCard,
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
  Loader2,
} from "lucide-react";
import toast from "react-hot-toast";

interface FlashCardClientProps {
  initialStatus: StudentCardsStatus | null;
  studentName: string;
}

const LIGHT_RARITY_STYLES: Record<
  CardRarity,
  { badge: string; border: string }
> = {
  common: {
    badge: "bg-emerald-50 text-emerald-700 border-emerald-200",
    border: "border-emerald-200 hover:border-emerald-400",
  },
  rare: {
    badge: "bg-blue-50 text-blue-700 border-blue-200",
    border: "border-blue-200 hover:border-blue-400",
  },
  epic: {
    badge: "bg-purple-50 text-purple-700 border-purple-200",
    border: "border-purple-200 hover:border-purple-400",
  },
  legendary: {
    badge: "bg-amber-50 text-amber-800 border-amber-300",
    border: "border-amber-300 hover:border-amber-400",
  },
};

// Efek audio sintetis ramah anak menggunakan Web Audio API
function playCardFlipSound() {
  try {
    const AudioCtxClass =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof window.AudioContext })
        .webkitAudioContext;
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
    const AudioCtxClass =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof window.AudioContext })
        .webkitAudioContext;
    if (!AudioCtxClass) return;
    const ctx = new AudioCtxClass();
    const notes = [261.63, 329.63, 392.0, 523.25]; // C4, E4, G4, C5 (Fanfare)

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

export default function FlashCardClient({
  initialStatus,
  studentName,
}: FlashCardClientProps) {
  const [status, setStatus] = useState<StudentCardsStatus | null>(initialStatus);
  const [activeCategory, setActiveCategory] = useState<"all" | CardCategory>("all");
  const [flippedCards, setFlippedCards] = useState<Record<number, boolean>>({});
  const [isClaiming, setIsClaiming] = useState(false);
  const [unboxedCard, setUnboxedCard] = useState<FlashCard | null>(null);
  const [selectedZoomCard, setSelectedZoomCard] = useState<FlashCard | null>(null);

  const ownedCardIds = new Set(
    status?.collectedCards.map((c) => c.cardId) || []
  );
  const totalOwned = ownedCardIds.size;
  const isAllOwned = totalOwned >= 30;

  const handleToggleFlip = (cardId: number) => {
    playCardFlipSound();
    setFlippedCards((prev) => ({
      ...prev,
      [cardId]: !prev[cardId],
    }));
  };

  const handleClaimCard = async () => {
    if (isClaiming || status?.alreadyClaimedToday || isAllOwned) return;

    setIsClaiming(true);
    const toastId = toast.loading("Membuka kartu misteri hari ini...");
    try {
      const result = await claimDailyFlashCard();
      if (result.success && result.newCardId) {
        playUnboxCelebrationSound();
        toast.success("Hore! Kartu koleksi baru terbuka!", { id: toastId });
        const found = FLASH_CARDS_DATA.find((c) => c.id === result.newCardId);
        if (found) {
          setUnboxedCard(found);
        }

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
        toast.error(result.message, { id: toastId });
      }
    } catch (err) {
      console.error(err);
      toast.error("Terjadi kesalahan saat mengklaim kartu.", { id: toastId });
    } finally {
      setIsClaiming(false);
    }
  };

  const filteredCards = FLASH_CARDS_DATA.filter((card) => {
    if (activeCategory === "all") return true;
    return card.category === activeCategory;
  });

  return (
    <div className="flex flex-col gap-8 pb-16">
      {/* 3D Flip Helper CSS */}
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

      {/* Hero Banner Card — Selaras Soft UI Light */}
      <div className="card-soft p-4 sm:p-6 md:p-8 bg-gradient-to-r from-white via-[var(--theme-primary,var(--color-primary))]/5 to-cyan-50/40 shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-gray-100 relative overflow-hidden">
        <div className="absolute -top-10 -right-10 w-64 h-64 bg-cyan-400/10 rounded-full blur-3xl pointer-events-none" />

        <div className="flex flex-col md:flex-row md:items-center justify-between gap-5 sm:gap-6 relative z-10">
          <div className="space-y-2.5 min-w-0">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-50 border border-cyan-200/80 text-cyan-700 text-xs font-extrabold uppercase tracking-wider">
              <Layers className="w-3.5 h-3.5" />
              <span>Album Digital Siswa</span>
            </div>
            <h1 className="text-2xl sm:text-3xl md:text-4xl font-black tracking-tight text-gray-900">
              Kartu Koleksi IT Cilik
            </h1>
            <p className="text-sm sm:text-base text-gray-600 max-w-xl leading-relaxed">
              Halo,{" "}
              <span className="text-[var(--theme-primary,var(--color-primary))] font-extrabold">
                {studentName}
              </span>
              ! Kumpulkan 30 kartu pengetahuan IT dan koding melalui login setiap hari. Sentuh kartumu untuk membalik dan membaca cara kerjanya!
            </p>
          </div>

          {/* Album Stats Counter */}
          <div className="bg-white border-2 border-indigo-100 rounded-2xl p-4 sm:p-5 flex items-center gap-4 w-full md:w-auto shrink-0 shadow-sm">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-cyan-500 to-indigo-600 flex items-center justify-center text-white font-black shadow-md shadow-indigo-500/20">
              <Layers className="w-7 h-7" />
            </div>
            <div>
              <div className="text-xs text-gray-400 font-bold uppercase tracking-wider">
                Koleksi Terbuka
              </div>
              <div className="text-xl sm:text-2xl font-black text-gray-900 mt-0.5">
                {totalOwned}{" "}
                <span className="text-sm font-bold text-gray-400">/ 30 Kartu</span>
              </div>
              <div className="text-xs text-indigo-600 flex items-center gap-1 font-bold mt-0.5">
                <Sparkles className="w-3.5 h-3.5 text-amber-500" />
                {isAllOwned ? "Koleksi Selesai!" : `${30 - totalOwned} kartu terkunci`}
              </div>
            </div>
          </div>
        </div>

        {/* Album Progress Bar */}
        <div className="mt-6 pt-5 border-t border-gray-100 relative z-10">
          <div className="flex items-center justify-between text-xs text-gray-500 mb-2 font-semibold">
            <span>Kelengkapan Album 30 Hari</span>
            <span className="font-extrabold text-indigo-600">
              {Math.round((totalOwned / 30) * 100)}% Lengkap
            </span>
          </div>
          <div className="w-full bg-gray-100 rounded-full h-3 overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-cyan-500 via-indigo-500 to-purple-500 rounded-full transition-all duration-700"
              style={{ width: `${(totalOwned / 30) * 100}%` }}
            />
          </div>
        </div>
      </div>

      {/* Daily Claim Box */}
      <div className="card-soft bg-gradient-to-r from-amber-50/80 via-white to-orange-50/70 border-2 border-amber-200/80 p-4 sm:p-6 md:p-8 shadow-sm relative overflow-hidden">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-5 sm:gap-6 relative z-10">
          <div className="flex items-start gap-3.5 sm:gap-4 min-w-0">
            <div className="w-12 h-12 sm:w-16 sm:h-16 rounded-2xl bg-amber-100 border border-amber-200 text-amber-600 flex items-center justify-center shrink-0 shadow-xs">
              <Gift className="w-6 h-6 sm:w-8 sm:h-8" />
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-lg sm:text-2xl font-black text-gray-900">
                  Hadiah Kartu Harian (Daily Login)
                </h2>
                {status?.alreadyClaimedToday && (
                  <span className="text-[11px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 rounded-full inline-flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5" /> Sudah Klaim
                  </span>
                )}
              </div>
              <p className="mt-1 text-xs sm:text-sm text-gray-600 leading-relaxed max-w-xl">
                {isAllOwned
                  ? "Hebat sekali! Seluruh 30 kartu IT telah berhasil kamu kumpulkan secara lengkap!"
                  : status?.alreadyClaimedToday
                  ? "Kamu sudah membuka 1 kartu hari ini! Terus login setiap hari aktif untuk membuka sisa kartu lainnya secara acak."
                  : "Satu kartu misteri siap dibuka untuk hari aktif ini! Klik tombol untuk membuka kartu acak barumu."}
              </p>
            </div>
          </div>

          <div className="w-full md:w-auto shrink-0">
            {isAllOwned ? (
              <div className="w-full md:w-auto justify-center px-5 py-3 rounded-2xl bg-amber-100 border border-amber-200 text-amber-800 text-xs sm:text-sm font-bold flex items-center gap-2">
                <Trophy className="w-5 h-5" />
                <span>Koleksi Master IT Selesai!</span>
              </div>
            ) : status?.alreadyClaimedToday ? (
              <div className="w-full md:w-auto justify-center px-5 py-3 rounded-2xl bg-gray-100 border border-gray-200 text-gray-600 text-xs sm:text-sm font-bold flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                <span>Kembali Lagi Besok</span>
              </div>
            ) : (
              <button
                type="button"
                onClick={handleClaimCard}
                disabled={isClaiming}
                className="w-full md:w-auto justify-center px-6 py-3.5 rounded-2xl bg-gradient-to-r from-amber-500 via-orange-500 to-amber-500 hover:brightness-105 active:scale-95 text-white font-black text-sm transition-all shadow-lg shadow-amber-500/25 flex items-center gap-2.5 cursor-pointer disabled:opacity-60"
              >
                {isClaiming ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Sparkles className="w-4 h-4" />
                )}
                <span>
                  {isClaiming ? "Membuka Kartu..." : "Buka Kartu Misteri Hari Ini! 🎁"}
                </span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Category Filter Tabs & Grid */}
      <div>
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-5 border-b border-gray-200/80 mb-6">
          <div className="flex items-center gap-1.5 p-1.5 bg-white rounded-2xl border border-gray-200/80 shadow-xs overflow-x-auto max-w-full">
            {[
              { id: "all", label: "Semua Kartu (30)" },
              { id: "hardware", label: "Perangkat Keras (7)" },
              { id: "software", label: "Perangkat Lunak (7)" },
              { id: "ai", label: "Kecerdasan Buatan (8)" },
              { id: "network", label: "Jaringan & Awan (4)" },
              { id: "security", label: "Keamanan Siber (4)" },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveCategory(tab.id as "all" | CardCategory)}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap cursor-pointer ${
                  activeCategory === tab.id
                    ? "bg-[var(--theme-primary,var(--color-primary))] text-white shadow-sm"
                    : "text-gray-600 hover:bg-gray-100 hover:text-gray-900"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="text-xs text-gray-500 font-medium">
            💡 <span className="text-gray-800 font-bold">Sentuh kartu</span> yang terbuka untuk membalik sisi depan & belakang
          </div>
        </div>

        {/* 30 Cards Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {filteredCards.map((card) => {
            const isOwned = ownedCardIds.has(card.id);
            const isFlipped = !!flippedCards[card.id];
            const rarityStyle = LIGHT_RARITY_STYLES[card.rarity];

            // KARTU TERKUNCI (BELUM DIKLAIM)
            if (!isOwned) {
              return (
                <div
                  key={card.id}
                  className="rounded-3xl bg-white/80 border-2 border-dashed border-gray-200 p-5 flex flex-col justify-between items-center text-center min-h-[385px] shadow-xs relative overflow-hidden group hover:border-indigo-300 transition-colors"
                >
                  <div className="w-full flex items-center justify-between text-gray-400 text-xs font-bold">
                    <span className="font-mono">#{String(card.id).padStart(2, "0")}</span>
                    <span className="flex items-center gap-1 text-[11px] bg-gray-100 text-gray-600 px-2.5 py-0.5 rounded-full border border-gray-200">
                      <Lock className="w-3 h-3 text-amber-500" /> Terkunci
                    </span>
                  </div>

                  <div className="flex flex-col items-center justify-center my-auto py-6">
                    <div className="w-20 h-20 rounded-2xl bg-gray-50 border border-gray-200/80 flex items-center justify-center text-3xl opacity-70 group-hover:scale-105 transition-transform">
                      🔒
                    </div>
                    <div className="mt-4 font-black text-gray-700 text-base">
                      Kartu Misteri #{String(card.id).padStart(2, "0")}
                    </div>
                    <div className="text-[11px] text-indigo-600 font-bold mt-1">
                      {card.categoryLabel}
                    </div>
                    <p className="text-[11px] text-gray-500 mt-3 max-w-[200px] leading-relaxed">
                      Login harian untuk membuka kartu ini secara acak
                    </p>
                  </div>

                  <div className="w-full pt-3 border-t border-gray-100 text-[11px] text-gray-400 font-semibold">
                    Status: Belum Terbuka
                  </div>
                </div>
              );
            }

            // KARTU TERBUKA (3D FLIP)
            return (
              <div
                key={card.id}
                className="perspective-1000 min-h-[395px] cursor-pointer"
                onClick={() => handleToggleFlip(card.id)}
              >
                <div
                  className={`relative w-full h-full preserve-3d transition-transform duration-700 rounded-3xl ${
                    isFlipped ? "rotate-y-180" : ""
                  }`}
                >
                  {/* SISI DEPAN */}
                  <div
                    className={`absolute inset-0 backface-hidden rounded-3xl bg-white border-2 ${rarityStyle.border} p-5 flex flex-col justify-between shadow-md hover:shadow-xl transition-all overflow-hidden group`}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2 mb-3">
                        <span className="text-xs font-mono font-bold text-gray-400">
                          #{String(card.id).padStart(2, "0")}
                        </span>
                        <span
                          className={`text-[11px] font-black uppercase px-2.5 py-0.5 rounded-full border ${rarityStyle.badge}`}
                        >
                          {card.rarityLabel}
                        </span>
                      </div>

                      <div className="flex flex-col items-center text-center mt-1">
                        <div
                          className={`w-16 h-16 rounded-2xl bg-gradient-to-tr ${card.cardTheme} flex items-center justify-center text-3xl shadow-md mb-3 group-hover:scale-105 transition-transform`}
                        >
                          {card.icon}
                        </div>
                        <h3 className="text-base font-black text-gray-900 group-hover:text-indigo-700 transition-colors">
                          {card.name}
                        </h3>
                        <p className="text-[11px] text-indigo-600 font-semibold mt-0.5 leading-snug">
                          {card.subtitle}
                        </p>
                      </div>

                      {/* Stats Bars */}
                      <div className="mt-4 pt-3 border-t border-gray-100 space-y-2">
                        <div>
                          <div className="flex items-center justify-between text-[11px] font-bold mb-1">
                            <span className="flex items-center gap-1 text-amber-600">
                              <Zap className="w-3 h-3 fill-amber-400" /> Kekuatan
                            </span>
                            <span className="text-gray-800">{card.stats.power}%</span>
                          </div>
                          <div className="w-full bg-gray-100 rounded-full h-1.5 overflow-hidden">
                            <div
                              className="h-full bg-gradient-to-r from-amber-500 to-yellow-400 rounded-full"
                              style={{ width: `${card.stats.power}%` }}
                            />
                          </div>
                        </div>

                        <div>
                          <div className="flex items-center justify-between text-[11px] font-bold mb-1">
                            <span className="flex items-center gap-1 text-cyan-600">
                              <Shield className="w-3 h-3 fill-cyan-400" /> Ketahanan
                            </span>
                            <span className="text-gray-800">{card.stats.defense}%</span>
                          </div>
                          <div className="w-full bg-gray-100 rounded-full h-1.5 overflow-hidden">
                            <div
                              className="h-full bg-gradient-to-r from-cyan-500 to-blue-500 rounded-full"
                              style={{ width: `${card.stats.defense}%` }}
                            />
                          </div>
                        </div>

                        <div>
                          <div className="flex items-center justify-between text-[11px] font-bold mb-1">
                            <span className="flex items-center gap-1 text-purple-600">
                              <Brain className="w-3 h-3" /> Kesulitan
                            </span>
                            <span className="text-gray-800">{card.stats.difficulty}%</span>
                          </div>
                          <div className="w-full bg-gray-100 rounded-full h-1.5 overflow-hidden">
                            <div
                              className="h-full bg-gradient-to-r from-purple-500 to-pink-500 rounded-full"
                              style={{ width: `${card.stats.difficulty}%` }}
                            />
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="mt-3 pt-2.5 border-t border-gray-100 flex items-center justify-between text-[11px]">
                      <span className="truncate text-gray-500 font-semibold">
                        {card.categoryLabel}
                      </span>
                      <span className="flex items-center gap-1 text-indigo-600 font-bold shrink-0">
                        <RotateCw className="w-3 h-3" /> Balik Kartu
                      </span>
                    </div>
                  </div>

                  {/* SISI BELAKANG */}
                  <div className="absolute inset-0 backface-hidden rotate-y-180 rounded-3xl bg-gradient-to-br from-indigo-50/70 via-white to-cyan-50/50 border-2 border-indigo-200 p-5 flex flex-col justify-between shadow-lg overflow-y-auto scrollbar-none text-left">
                    <div className="space-y-3">
                      <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-indigo-100">
                        <div className="flex items-center gap-2">
                          <span className="text-xl">{card.icon}</span>
                          <div>
                            <h4 className="text-sm font-black text-gray-900">
                              {card.name}
                            </h4>
                            <span className="text-[10px] text-indigo-600 font-bold">
                              {card.categoryLabel}
                            </span>
                          </div>
                        </div>
                        <span className="text-xs font-mono font-bold text-gray-400">
                          #{String(card.id).padStart(2, "0")}
                        </span>
                      </div>

                      <div>
                        <div className="text-[11px] font-bold text-amber-700 flex items-center gap-1 mb-0.5">
                          <BookOpen className="w-3 h-3" /> Apa Fungsinya?
                        </div>
                        <p className="text-[11px] text-gray-700 leading-relaxed">
                          {card.explanation.functionDescription}
                        </p>
                      </div>

                      <div>
                        <div className="text-[11px] font-bold text-cyan-700 flex items-center gap-1 mb-0.5">
                          ⚙️ Bagaimana Cara Kerjanya?
                        </div>
                        <p className="text-[11px] text-gray-700 leading-relaxed italic bg-white p-2.5 rounded-xl border border-indigo-100">
                          &ldquo;{card.explanation.howItWorks}&rdquo;
                        </p>
                      </div>

                      <div className="space-y-2">
                        <div>
                          <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block">
                            Keahlian Hebat:
                          </span>
                          <span className="text-xs font-bold text-indigo-700">
                            💥 {card.explanation.specialSkill}
                          </span>
                        </div>

                        <div>
                          <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block">
                            Fakta Keren:
                          </span>
                          <p className="text-[11px] text-gray-600 leading-snug">
                            💡 {card.explanation.funFact}
                          </p>
                        </div>
                      </div>
                    </div>

                    <div className="pt-2 mt-3 border-t border-indigo-100 flex items-center justify-between text-[11px]">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedZoomCard(card);
                        }}
                        className="text-xs font-bold text-indigo-600 hover:text-indigo-800 flex items-center gap-1 cursor-pointer"
                      >
                        Perbesar 🔍
                      </button>

                      <span className="flex items-center gap-1 text-gray-500 font-semibold">
                        <RotateCw className="w-3 h-3 text-indigo-600" /> Balik ke Depan
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* MODAL UNBOXING CELEBRATION */}
      {unboxedCard && (
        <div className="fixed inset-0 z-[150] bg-gray-950/60 backdrop-blur-sm p-4 flex items-center justify-center animate-in fade-in duration-300">
          <div className="bg-white border-2 border-amber-200 rounded-3xl w-full max-w-sm overflow-hidden shadow-2xl p-6 text-center text-gray-800 relative">
            <div className="w-16 h-16 rounded-full bg-amber-100 text-amber-600 flex items-center justify-center mx-auto mb-3 shadow-sm">
              <Sparkles className="w-8 h-8 fill-amber-400" />
            </div>

            <div className="text-xs font-extrabold text-amber-600 uppercase tracking-wider">
              Selamat! Kartu Baru Terbuka!
            </div>
            <h3 className="text-2xl font-black text-gray-900 mt-1">
              {unboxedCard.name}
            </h3>
            <p className="text-xs text-indigo-600 font-semibold mt-0.5">
              {unboxedCard.subtitle}
            </p>

            <div className="my-5 p-4 rounded-2xl bg-indigo-50/50 border border-indigo-100 flex flex-col items-center">
              <div
                className={`w-20 h-20 rounded-2xl bg-gradient-to-tr ${unboxedCard.cardTheme} flex items-center justify-center text-4xl shadow-lg mb-3`}
              >
                {unboxedCard.icon}
              </div>
              <div
                className={`text-xs font-bold uppercase px-3 py-1 rounded-full border ${
                  LIGHT_RARITY_STYLES[unboxedCard.rarity].badge
                }`}
              >
                Tingkat: {unboxedCard.rarityLabel}
              </div>

              <div className="grid grid-cols-3 gap-2 w-full mt-4 text-center">
                <div className="bg-white p-2 rounded-xl border border-gray-100 shadow-xs">
                  <div className="text-[10px] text-amber-600 font-bold">Kekuatan</div>
                  <div className="text-sm font-black text-gray-900">
                    {unboxedCard.stats.power}%
                  </div>
                </div>
                <div className="bg-white p-2 rounded-xl border border-gray-100 shadow-xs">
                  <div className="text-[10px] text-cyan-600 font-bold">Ketahanan</div>
                  <div className="text-sm font-black text-gray-900">
                    {unboxedCard.stats.defense}%
                  </div>
                </div>
                <div className="bg-white p-2 rounded-xl border border-gray-100 shadow-xs">
                  <div className="text-[10px] text-purple-600 font-bold">Kesulitan</div>
                  <div className="text-sm font-black text-gray-900">
                    {unboxedCard.stats.difficulty}%
                  </div>
                </div>
              </div>
            </div>

            <p className="text-xs text-gray-600 leading-relaxed mb-6">
              Kartu ini telah ditambahkan ke album koleksimu. Kamu bisa membalik kartu untuk membaca fakta dan rahasia cara kerjanya!
            </p>

            <button
              type="button"
              onClick={() => setUnboxedCard(null)}
              className="w-full py-3 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 hover:brightness-105 text-white font-black text-sm shadow-lg transition-all cursor-pointer"
            >
              Masukkan ke Album Koleksi 🌟
            </button>
          </div>
        </div>
      )}

      {/* MODAL ZOOM DETAIL KARTU */}
      {selectedZoomCard && (
        <div className="fixed inset-0 z-[140] bg-gray-950/60 backdrop-blur-sm p-4 flex items-center justify-center animate-in fade-in duration-200">
          <div className="bg-white border border-gray-100 rounded-3xl w-full max-w-md overflow-hidden shadow-2xl p-6 text-gray-800 relative max-h-[85vh] flex flex-col justify-between">
            <button
              type="button"
              onClick={() => setSelectedZoomCard(null)}
              className="absolute top-4 right-4 w-8 h-8 rounded-full bg-gray-100 hover:bg-gray-200 flex items-center justify-center text-gray-500 hover:text-gray-800 transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="overflow-y-auto scrollbar-none pr-1">
              <div className="flex items-center gap-3 mb-4">
                <div
                  className={`w-14 h-14 rounded-2xl bg-gradient-to-tr ${selectedZoomCard.cardTheme} flex items-center justify-center text-3xl shrink-0 shadow-md`}
                >
                  {selectedZoomCard.icon}
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-mono font-bold text-gray-400">
                      #{String(selectedZoomCard.id).padStart(2, "0")}
                    </span>
                    <span
                      className={`text-[10px] font-black uppercase px-2 py-0.5 rounded-full border ${
                        LIGHT_RARITY_STYLES[selectedZoomCard.rarity].badge
                      }`}
                    >
                      {selectedZoomCard.rarityLabel}
                    </span>
                  </div>
                  <h3 className="text-lg font-black text-gray-900 mt-0.5">
                    {selectedZoomCard.name}
                  </h3>
                  <p className="text-xs text-indigo-600 font-semibold">
                    {selectedZoomCard.subtitle}
                  </p>
                </div>
              </div>

              <div className="space-y-4 text-xs sm:text-sm">
                <div className="p-3.5 rounded-2xl bg-gray-50 border border-gray-100">
                  <div className="font-bold text-amber-700 text-xs mb-1">
                    📖 Apa Fungsinya?
                  </div>
                  <p className="text-gray-700 leading-relaxed text-xs sm:text-sm">
                    {selectedZoomCard.explanation.functionDescription}
                  </p>
                </div>

                <div className="p-3.5 rounded-2xl bg-indigo-50/60 border border-indigo-100">
                  <div className="font-bold text-cyan-700 text-xs mb-1">
                    ⚙️ Bagaimana Cara Kerjanya? (Analogi Dunia Nyata)
                  </div>
                  <p className="text-gray-700 leading-relaxed italic text-xs sm:text-sm">
                    &ldquo;{selectedZoomCard.explanation.howItWorks}&rdquo;
                  </p>
                </div>

                <div className="p-3.5 rounded-2xl bg-gray-50 border border-gray-100 space-y-2">
                  <div>
                    <div className="text-[11px] font-bold text-gray-400 uppercase">
                      Keahlian Hebat:
                    </div>
                    <div className="text-xs sm:text-sm font-bold text-indigo-700">
                      💥 {selectedZoomCard.explanation.specialSkill}
                    </div>
                  </div>
                  <div>
                    <div className="text-[11px] font-bold text-gray-400 uppercase">
                      Fakta Keren:
                    </div>
                    <div className="text-xs sm:text-sm text-gray-600 leading-relaxed">
                      💡 {selectedZoomCard.explanation.funFact}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-5 pt-3 border-t border-gray-100 flex items-center justify-between">
              <span className="text-xs text-gray-500 font-semibold">
                {selectedZoomCard.categoryLabel}
              </span>
              <button
                type="button"
                onClick={() => setSelectedZoomCard(null)}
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
