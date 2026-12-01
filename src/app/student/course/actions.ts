"use server";

import prisma, { Prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { revalidatePath } from "next/cache";

async function internalMarkAsCompleted(studentId: string, resourceId: string) {
  const existing = await prisma.studentProgress.findUnique({
    where: {
      studentId_resourceId: {
        studentId,
        resourceId,
      },
    },
  });

  if (!existing) {
    await prisma.studentProgress.create({
      data: {
        studentId,
        resourceId,
      },
    });
  }

  // Check 100% completion for title
  const totalResources = await prisma.courseResource.count();
  const completedResources = await prisma.studentProgress.count({
    where: { studentId },
  });

  if (completedResources >= totalResources && totalResources > 0) {
    const student = await prisma.student.findUnique({
      where: { id: studentId },
      select: { unlockedTitles: true, activeTitle: true },
    });

    if (student && !student.unlockedTitles.includes("Sang Penakluk")) {
      await prisma.student.update({
        where: { id: studentId },
        data: {
          unlockedTitles: { push: "Sang Penakluk" },
          activeTitle: "Sang Penakluk",
        },
      });
    }
  }
}

export async function markAsCompleted(resourceId: string) {
  try {
    const session = await getSession();
    if (!session || session.role !== "student") return { success: false, message: "Unauthorized" };

    const resource = await prisma.courseResource.findUnique({
      where: { id: resourceId },
      select: { id: true, type: true },
    });

    if (!resource) {
      return { success: false, message: "Materi tidak ditemukan" };
    }

    if (resource.type === "Quiz") {
      return { success: false, message: "Quiz hanya dapat diselesaikan dengan lulus ujian." };
    }

    await internalMarkAsCompleted(session.id, resourceId);

    revalidatePath("/student/course");
    return { success: true };
  } catch (error: any) {
    console.error(error);
    return { success: false, message: "Gagal menyimpan progres" };
  }
}

export async function submitQuiz(resourceId: string, answers: Record<string, string>) {
  try {
    const session = await getSession();
    if (!session || session.role !== "student") return { success: false as const, message: "Unauthorized" };

    if (!answers || typeof answers !== "object" || Array.isArray(answers)) {
      return { success: false as const, message: "Format jawaban tidak valid" };
    }

    const result = await prisma.$transaction(async (tx) => {
      const resource = await tx.courseResource.findUnique({
        where: { id: resourceId },
        include: { questions: true },
      });

      if (!resource || resource.type !== "Quiz") {
        return { success: false as const, message: "Quiz tidak ditemukan" };
      }

      const alreadyPassed = await tx.quizAttempt.findFirst({
        where: {
          studentId: session.id,
          resourceId,
          passed: true,
        },
        select: { id: true },
      });

      if (alreadyPassed) {
        return { success: false as const, message: "Anda sudah lulus pada kuis ini sebelumnya." };
      }

      const totalQuestions = resource.questions.length;
      if (totalQuestions === 0) {
        return { success: false as const, message: "Quiz belum memiliki soal" };
      }

      let correctCount = 0;
      resource.questions.forEach((q) => {
        if (answers[q.id] === q.correctAnswer) {
          correctCount++;
        }
      });

      const score = Math.round((correctCount / totalQuestions) * 100);
      const passed = score >= 60;

      const attempt = await tx.quizAttempt.create({
        data: {
          studentId: session.id,
          resourceId,
          score,
          passed,
        },
      });

      return { success: true as const, score, passed, attempt };
    }, { isolationLevel: Prisma.TransactionIsolationLevel.Serializable });

    if (!result.success) {
      return result;
    }

    if (result.passed) {
      await internalMarkAsCompleted(session.id, resourceId);
    }

    revalidatePath("/student/course");
    revalidatePath("/student");
    return result;
  } catch (error: any) {
    console.error(error);
    return { success: false as const, message: "Gagal memproses nilai ujian" };
  }
}
