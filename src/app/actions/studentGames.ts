"use server";

import prisma from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { revalidatePath } from "next/cache";

export interface StudentGameProgressData {
  totalStars: number;
  totalCompletedLevels: number;
  gamesProgress: {
    [gameKey: string]: {
      [level: number]: {
        stars: number;
        score: number;
        completedAt: string;
      };
    };
  };
}

/**
 * Mengambil data progres game siswa secara aman berdasarkan sesi JWT
 */
export type ValidGameKey = 
  | "robot-maze" 
  | "bug-hunter" 
  | "python-runner" 
  | "pixel-artist" 
  | "cyber-guard" 
  | "sorting-librarian" 
  | "ai-trainer";

const VALID_GAME_KEYS: ValidGameKey[] = [
  "robot-maze",
  "bug-hunter",
  "python-runner",
  "pixel-artist",
  "cyber-guard",
  "sorting-librarian",
  "ai-trainer",
];

export async function getStudentGamesProgress(): Promise<StudentGameProgressData | null> {
  try {
    const session = await getSession();
    if (!session || session.role !== "student") {
      return null;
    }

    // Menggunakan query terparameterisasi Prisma (Aman dari SQL Injection)
    const progressList = await prisma.studentGameProgress.findMany({
      where: { studentId: session.id },
      orderBy: { level: "asc" },
    });

    let totalStars = 0;
    const gamesProgress: StudentGameProgressData["gamesProgress"] = {
      "robot-maze": {},
      "bug-hunter": {},
      "python-runner": {},
      "pixel-artist": {},
      "cyber-guard": {},
      "sorting-librarian": {},
      "ai-trainer": {},
    };

    for (const item of progressList) {
      totalStars += item.stars;
      if (!gamesProgress[item.gameKey]) {
        gamesProgress[item.gameKey] = {};
      }
      gamesProgress[item.gameKey][item.level] = {
        stars: item.stars,
        score: item.score,
        completedAt: item.completedAt.toISOString(),
      };
    }

    return {
      totalStars,
      totalCompletedLevels: progressList.length,
      gamesProgress,
    };
  } catch (error) {
    console.error("Error fetching student game progress:", error);
    return null;
  }
}

/**
 * Menyimpan progres level game siswa dengan proteksi anti-cheat & validasi ketat
 */
export async function saveStudentGameProgress(input: {
  gameKey: ValidGameKey;
  level: number;
  stars: number;
  score: number;
}): Promise<{ success: boolean; isFirstClear: boolean; earnedXp: number; error?: string }> {
  try {
    const session = await getSession();
    if (!session || session.role !== "student") {
      return { success: false, isFirstClear: false, earnedXp: 0, error: "Akses tidak diizinkan. Silakan login sebagai siswa." };
    }

    const { gameKey, level, stars, score } = input;

    // Validasi input batas wajar (Sanity Check & Anti-Tamper)
    if (!VALID_GAME_KEYS.includes(gameKey)) {
      return { success: false, isFirstClear: false, earnedXp: 0, error: "Game key tidak valid." };
    }

    const validatedLevel = Math.max(1, Math.min(10, Math.floor(Number(level) || 1)));
    const validatedStars = Math.max(1, Math.min(3, Math.floor(Number(stars) || 1)));
    const validatedScore = Math.max(10, Math.min(1000, Math.floor(Number(score) || 100)));

    // Cek apakah level ini sudah pernah diselesaikan sebelumnya (Anti-Cheat XP Farming)
    const existing = await prisma.studentGameProgress.findUnique({
      where: {
        studentId_gameKey_level: {
          studentId: session.id,
          gameKey,
          level: validatedLevel,
        },
      },
    });

    const isFirstClear = !existing;
    // XP hanya diberikan pada First Clear agar tidak bisa di-spam
    const earnedXp = isFirstClear ? validatedStars * 15 : 0;

    // Upsert progres: jika mengulang dan mendapat bintang lebih tinggi, perbarui
    await prisma.studentGameProgress.upsert({
      where: {
        studentId_gameKey_level: {
          studentId: session.id,
          gameKey,
          level: validatedLevel,
        },
      },
      update: {
        stars: existing ? Math.max(existing.stars, validatedStars) : validatedStars,
        score: existing ? Math.max(existing.score, validatedScore) : validatedScore,
      },
      create: {
        studentId: session.id,
        gameKey,
        level: validatedLevel,
        stars: validatedStars,
        score: validatedScore,
      },
    });

    revalidatePath("/student/games");
    return { success: true, isFirstClear, earnedXp };
  } catch (error) {
    console.error("Error saving game progress:", error);
    return {
      success: false,
      isFirstClear: false,
      earnedXp: 0,
      error: error instanceof Error ? error.message : "Gagal menyimpan progres permainan.",
    };
  }
}
