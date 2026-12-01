"use server";

import prisma from "@/lib/prisma";
import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { consumeActionRateLimit, getClientAddressFromHeaders } from "@/lib/rate-limit";

const ALLOWED_REVIEW_ROLES = new Set(["Wali Murid", "Guru", "Siswa", "Masyarakat", "Pengguna"]);

export type AppMarketplaceStats = {
  totalDownloads: number;
  averageRating: number;
  totalReviews: number;
  ratingDistribution: { [star: number]: number };
};

export type AppReviewItem = {
  id: string;
  name: string;
  role: string;
  rating: number;
  comment: string;
  createdAt: string;
};

// Nilai dasar unduhan awal dimulai murni dari 0 (real-time)
const BASE_DOWNLOAD_COUNT = 0;

export async function getAppMarketplaceData(): Promise<{
  stats: AppMarketplaceStats;
  reviews: AppReviewItem[];
}> {
  try {
    const [downloadLogsCount, dbReviews] = await Promise.all([
      prisma.appDownloadLog.count(),
      prisma.appReview.findMany({
        orderBy: { createdAt: "desc" },
        take: 30,
      }),
    ]);

    const totalReviews = dbReviews.length;
    const ratingDistribution: { [star: number]: number } = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
    let ratingSum = 0;

    dbReviews.forEach((rev) => {
      const r = Math.min(5, Math.max(1, rev.rating));
      ratingDistribution[r] = (ratingDistribution[r] || 0) + 1;
      ratingSum += r;
    });

    const averageRating = totalReviews > 0 ? Number((ratingSum / totalReviews).toFixed(1)) : 0;

    const formattedReviews: AppReviewItem[] = dbReviews.map((rev) => ({
      id: rev.id,
      name: rev.name,
      role: rev.role,
      rating: rev.rating,
      comment: rev.comment,
      createdAt: rev.createdAt.toISOString(),
    }));

    return {
      stats: {
        totalDownloads: BASE_DOWNLOAD_COUNT + downloadLogsCount,
        averageRating,
        totalReviews,
        ratingDistribution,
      },
      reviews: formattedReviews,
    };
  } catch (error) {
    console.error("Error fetching app marketplace data:", error);
    return {
      stats: {
        totalDownloads: 0,
        averageRating: 0,
        totalReviews: 0,
        ratingDistribution: { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 },
      },
      reviews: [],
    };
  }
}

export async function recordAppDownload(): Promise<{ success: boolean; newTotal: number }> {
  try {
    const reqHeaders = await headers();
    const clientIp = getClientAddressFromHeaders(reqHeaders);
    const userAgent = (reqHeaders.get("user-agent") || "Browser/Client").slice(0, 200);

    const limit = consumeActionRateLimit(`download:${clientIp}`, 5, 10 * 60 * 1000);
    if (!limit.allowed) {
      const count = await prisma.appDownloadLog.count();
      return { success: true, newTotal: BASE_DOWNLOAD_COUNT + count };
    }

    await prisma.appDownloadLog.create({
      data: {
        ipAddress: clientIp,
        userAgent,
      },
    });

    const count = await prisma.appDownloadLog.count();
    revalidatePath("/");
    revalidatePath("/download");
    return { success: true, newTotal: BASE_DOWNLOAD_COUNT + count };
  } catch (error) {
    console.error("Error recording app download:", error);
    return { success: false, newTotal: BASE_DOWNLOAD_COUNT };
  }
}

export async function submitAppReview(data: {
  name: string;
  role: string;
  rating: number;
  comment: string;
}): Promise<{ success: boolean; error?: string }> {
  try {
    const reqHeaders = await headers();
    const clientIp = getClientAddressFromHeaders(reqHeaders);
    const limit = consumeActionRateLimit(`review:${clientIp}`, 3, 15 * 60 * 1000);
    if (!limit.allowed) {
      return {
        success: false,
        error: `Terlalu banyak kiriman ulasan. Silakan tunggu ${limit.retryAfter} detik lagi.`,
      };
    }

    const trimmedName = data.name?.trim().slice(0, 60);
    const trimmedComment = data.comment?.trim().slice(0, 500);
    const rating = Math.min(5, Math.max(1, Math.round(Number(data.rating) || 5)));
    const rawRole = data.role?.trim() || "Wali Murid";
    const role = ALLOWED_REVIEW_ROLES.has(rawRole) ? rawRole : "Pengguna";

    if (!trimmedName || trimmedName.length < 2) {
      return { success: false, error: "Nama pengulas minimal 2 karakter." };
    }
    if (!trimmedComment || trimmedComment.length < 5) {
      return { success: false, error: "Komentar atau ulasan minimal 5 karakter." };
    }

    await prisma.appReview.create({
      data: {
        name: trimmedName,
        role,
        rating,
        comment: trimmedComment,
      },
    });

    revalidatePath("/");
    revalidatePath("/download");
    return { success: true };
  } catch (error: unknown) {
    console.error("Error submitting review:", error);
    return {
      success: false,
      error: "Gagal mengirim ulasan.",
    };
  }
}
