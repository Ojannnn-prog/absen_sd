"use server";

import prisma, { Prisma, isTransientConnectionError } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { revalidatePath } from "next/cache";

export interface StudentCardsStatus {
  studentName: string;
  collectedCards: {
    cardId: number;
    unlockedAt: string;
  }[];
  alreadyClaimedToday: boolean;
  totalCollected: number;
  totalAvailable: number;
}

export interface ClaimResult {
  success: boolean;
  newCardId?: number;
  message: string;
}

/**
 * Mendapatkan format tanggal hari ini dalam zona waktu Indonesia Barat (WIB)
 */
function getTodayWibString(date: Date = new Date()): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Jakarta",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(date);
}

/**
 * Mengambil status koleksi flash card siswa dan memeriksa status klaim harian
 */
export async function getStudentFlashCardsData(): Promise<StudentCardsStatus | null> {
  try {
    const session = await getSession();
    if (!session || session.role !== "student") {
      return null;
    }

    const student = await prisma.student.findUnique({
      where: { id: session.id },
      select: { name: true },
    });

    const collections = await prisma.studentCardCollection.findMany({
      where: { studentId: session.id },
      orderBy: { cardId: "asc" },
    });

    const todayWib = getTodayWibString();

    // Periksa apakah ada kartu yang dibuka pada tanggal kalender hari ini (WIB)
    const alreadyClaimedToday = collections.some((c) => {
      const unlockedDateWib = getTodayWibString(c.unlockedAt);
      return unlockedDateWib === todayWib;
    });

    return {
      studentName: student?.name || "Siswa Juara",
      collectedCards: collections.map((c) => ({
        cardId: c.cardId,
        unlockedAt: c.unlockedAt.toISOString(),
      })),
      alreadyClaimedToday,
      totalCollected: collections.length,
      totalAvailable: 30,
    };
  } catch (error) {
    console.error("Gagal mengambil data flash card siswa:", error);
    return null;
  }
}

/**
 * Klaim kartu harian acak (Daily Drop Gacha)
 * Memastikan siswa hanya bisa mengklaim 1 kartu per hari kalender aktif.
 * Jika siswa tidak login, tidak mendapat kartu.
 */
export async function claimDailyFlashCard(): Promise<ClaimResult> {
  try {
    const session = await getSession();
    if (!session || session.role !== "student") {
      return {
        success: false,
        message: "Sesi belajar tidak valid. Silakan login kembali sebagai siswa.",
      };
    }

    const todayWib = getTodayWibString();

    const runClaimTransaction = () =>
      prisma.$transaction(
        async (tx) => {
          // 1. Ambil semua kartu yang sudah dimiliki siswa
          const existingCards = await tx.studentCardCollection.findMany({
            where: { studentId: session.id },
          });

          // 2. Periksa apakah sudah ada klaim di hari kalender hari ini (WIB)
          const alreadyClaimed = existingCards.some((c) => {
            return getTodayWibString(c.unlockedAt) === todayWib;
          });

          if (alreadyClaimed) {
            return {
              success: false,
              message:
                "Kamu sudah mengklaim kartu hari ini! Datang lagi besok untuk membuka kartu misteri selanjutnya.",
            };
          }

          // 3. Periksa apakah seluruh 30 kartu sudah lengkap
          if (existingCards.length >= 30) {
            return {
              success: false,
              message:
                "Luar biasa! Seluruh 30 kartu koleksi IT sudah lengkap terkumpul di albummu!",
            };
          }

          // 4. Cari kartu yang masih terkunci (Pool Gacha)
          const ownedIds = new Set(existingCards.map((c) => c.cardId));
          const availableIds: number[] = [];
          for (let i = 1; i <= 30; i++) {
            if (!ownedIds.has(i)) {
              availableIds.push(i);
            }
          }

          if (availableIds.length === 0) {
            return {
              success: false,
              message: "Semua kartu sudah berhasil kamu miliki!",
            };
          }

          // 5. Pilih 1 kartu secara acak murni dari kumpulan kartu terkunci
          const randomIndex = Math.floor(Math.random() * availableIds.length);
          const chosenCardId = availableIds[randomIndex];

          // 6. Simpan ke database secara atomik
          await tx.studentCardCollection.create({
            data: {
              studentId: session.id,
              cardId: chosenCardId,
              unlockedAt: new Date(),
            },
          });

          return {
            success: true,
            newCardId: chosenCardId,
            message: "Hore! Kamu berhasil membuka Kartu Koleksi baru!",
          };
        },
        {
          isolationLevel: Prisma.TransactionIsolationLevel.Serializable,
          maxWait: 20000,
          timeout: 20000,
        }
      );

    let txResult: ClaimResult;
    try {
      txResult = await runClaimTransaction();
    } catch (firstErr) {
      if (isTransientConnectionError(firstErr)) {
        await new Promise((resolve) => setTimeout(resolve, 400));
        txResult = await runClaimTransaction();
      } else {
        throw firstErr;
      }
    }

    if (!txResult.success) {
      return txResult;
    }

    revalidatePath("/student/flashcards");
    revalidatePath("/student");

    return txResult;
  } catch (error) {
    console.error("Gagal melakukan klaim flash card harian:", error);
    return {
      success: false,
      message: "Terjadi gangguan sistem saat mengklaim kartu. Coba beberapa saat lagi.",
    };
  }
}
