import { NextResponse } from "next/server";
import prisma, { Prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { isSameOrigin } from "@/lib/security";
import { calculateStudentPoints } from "@/lib/points";

const AVAILABLE_TITLES = new Set([
  "Sang Jagoan",
  "Sang Ahli Coding",
  "Sang Ahli Prompt",
  "Kompetitor Handal",
  "Si Paling Rajin",
  "Raja Kuis",
  "Bintang Kelas",
  "Pahlawan Belajar",
  "Penguasa Materi",
  "Master Logika",
]);

export async function POST(
  request: Request,
  { params }: { params: Promise<{ action: string }> }
) {
  try {
    if (!isSameOrigin(request)) {
      return NextResponse.json({ error: "Permintaan tidak diizinkan" }, { status: 403 });
    }

    const contentLength = Number(request.headers.get("content-length") ?? 0);
    if (contentLength > 128 * 1024) {
      return NextResponse.json({ error: "Permintaan terlalu besar" }, { status: 413 });
    }

    const session = await getSession();
    if (!session || session.role !== "student") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { action } = await params;
    if (!["title", "equip", "avatar-pass", "save-avatar"].includes(action)) {
      return NextResponse.json({ error: "Invalid action" }, { status: 400 });
    }

    if (action === "title") {
      const body = await request.json();
      const { title } = body;

      if (typeof title !== "string" || !AVAILABLE_TITLES.has(title)) {
        return NextResponse.json({ error: "Titel tidak valid" }, { status: 400 });
      }

      const txResult = await prisma.$transaction(async (tx) => {
        const student = await tx.student.findUnique({
          where: { id: session.id },
          include: {
            attendances: true,
            studentProgress: true,
            quizAttempts: true,
          },
        });

        if (!student) return { status: 404 as const, error: "Student not found" };
        if (student.unlockedTitles.includes(title)) {
          return { status: 400 as const, error: "Titel sudah dimiliki" };
        }

        const { rawBalance } = calculateStudentPoints(student);
        if (rawBalance < 5) {
          return { status: 400 as const, error: "Poin tidak cukup" };
        }

        await tx.student.update({
          where: { id: student.id },
          data: {
            spentPoints: { increment: 5 },
            unlockedTitles: { push: title },
          },
        });

        return { status: 200 as const };
      }, { isolationLevel: Prisma.TransactionIsolationLevel.Serializable });

      if (txResult.status !== 200) {
        return NextResponse.json({ error: txResult.error }, { status: txResult.status });
      }

      return NextResponse.json({ success: true });
    }

    const student = await prisma.student.findUnique({
      where: { id: session.id },
      select: {
        id: true,
        unlockedTitles: true,
        avatarUnlocked: true,
      }
    });

    if (!student) {
      return NextResponse.json({ error: "Student not found" }, { status: 404 });
    }

    if (action === "equip") {
      const body = await request.json();
      const { title } = body;

      if (typeof title !== "string" || !AVAILABLE_TITLES.has(title) || !student.unlockedTitles.includes(title)) {
        return NextResponse.json({ error: "Titel tidak dimiliki" }, { status: 400 });
      }

      await prisma.student.update({
        where: { id: student.id },
        data: { activeTitle: title }
      });

      return NextResponse.json({ success: true });
    }

    if (action === "avatar-pass") {
      const txResult = await prisma.$transaction(async (tx) => {
        const freshStudent = await tx.student.findUnique({
          where: { id: session.id },
          include: {
            attendances: true,
            studentProgress: true,
            quizAttempts: true,
          },
        });

        if (!freshStudent) return { status: 404 as const, error: "Student not found" };
        if (freshStudent.avatarUnlocked) {
          return { status: 400 as const, error: "Sudah memiliki Avatar Pass" };
        }

        const { rawBalance } = calculateStudentPoints(freshStudent);
        if (rawBalance < 10) {
          return { status: 400 as const, error: "Poin tidak cukup" };
        }

        await tx.student.update({
          where: { id: freshStudent.id },
          data: {
            spentPoints: { increment: 10 },
            avatarUnlocked: true,
          },
        });

        return { status: 200 as const };
      }, { isolationLevel: Prisma.TransactionIsolationLevel.Serializable });

      if (txResult.status !== 200) {
        return NextResponse.json({ error: txResult.error }, { status: txResult.status });
      }

      return NextResponse.json({ success: true });
    }
    
    if (action === "save-avatar") {
      const body = await request.json();
      const { avatarUrl } = body; // We store the finalized SVG data URI here
      
      if (!student.avatarUnlocked) {
         return NextResponse.json({ error: "Avatar Pass belum terbuka" }, { status: 400 });
      }

      let avatarUrlObject: URL;
      if (typeof avatarUrl !== "string" || avatarUrl.length > 1000) {
        return NextResponse.json({ error: "Avatar tidak valid" }, { status: 400 });
      }
      try {
        avatarUrlObject = new URL(avatarUrl);
      } catch {
        return NextResponse.json({ error: "Avatar tidak valid" }, { status: 400 });
      }
      if (
        avatarUrlObject.protocol !== "https:" ||
        avatarUrlObject.hostname !== "api.dicebear.com" ||
        !avatarUrlObject.pathname.startsWith("/7.x/avataaars/svg")
      ) {
        return NextResponse.json({ error: "Sumber avatar tidak diizinkan" }, { status: 400 });
      }

      await prisma.student.update({
        where: { id: student.id },
        data: {
          avatarConfig: avatarUrlObject.toString()
        }
      });
      return NextResponse.json({ success: true });
    }

    return NextResponse.json({ error: "Invalid action" }, { status: 400 });
  } catch (error) {
    console.error("Shop API Error:", error);
    return NextResponse.json({ error: "Terjadi kesalahan server" }, { status: 500 });
  }
}
