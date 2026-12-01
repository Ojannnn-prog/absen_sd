import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { isValidClassGroup } from "@/lib/security";
import { calculateStudentPoints } from "@/lib/points";

export const dynamic = 'force-dynamic';

export async function GET(request: Request) {
  try {
    const session = await getSession();
    const { searchParams } = new URL(request.url);
    const queryClassGroup = searchParams.get("classGroup");

    if (queryClassGroup && queryClassGroup !== "ALL" && !isValidClassGroup(queryClassGroup)) {
      return NextResponse.json({ error: "Kelas tidak valid" }, { status: 400 });
    }

    const whereClause: any = {};
    let classGroupLabel = "ALL";

    if (session?.role === "student") {
      const student = await prisma.student.findUnique({
        where: { id: session.id },
        select: { classGroup: true }
      });
      whereClause.classGroup = student?.classGroup || "A";
      classGroupLabel = student?.classGroup || "A";
    } else if (session?.role === "teacher") {
      const teacher = await prisma.teacher.findUnique({
        where: { id: session.id },
        select: { classGroup: true }
      });
      whereClause.classGroup = teacher?.classGroup || "A";
      classGroupLabel = teacher?.classGroup || "A";
    } else if (queryClassGroup && queryClassGroup !== "ALL") {
      whereClause.classGroup = queryClassGroup;
      classGroupLabel = queryClassGroup;
    }

    const students = await prisma.student.findMany({
      where: whereClause,
      include: {
        attendances: true,
        studentProgress: true,
        quizAttempts: true,
      }
    });

    const leaderboardRaw = students.map((student) => {
      const { totalScore } = calculateStudentPoints(student);

      return {
        name: student.name,
        gender: student.gender,
        classGroup: student.classGroup,
        profileImage: student.profileImage,
        activeTitle: student.activeTitle,
        avatarConfig: student.avatarConfig,
        totalScore,
      };
    });

    leaderboardRaw.sort((a, b) => b.totalScore - a.totalScore);

    // Jangan mengekspos ID internal DB maupun currentBalance secara publik
    const leaderboard = leaderboardRaw.map((entry, idx) => ({
      id: `lb-${idx + 1}`,
      ...entry,
    }));

    return NextResponse.json({
      leaderboard,
      classGroup: classGroupLabel
    });
  } catch (error) {
    console.error("Leaderboard Error:", error);
    return NextResponse.json({ error: "Gagal mengambil data leaderboard" }, { status: 500 });
  }
}
