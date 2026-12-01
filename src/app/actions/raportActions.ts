"use server";

import prisma from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { isValidClassGroup, isValidId } from "@/lib/security";
import { revalidatePath } from "next/cache";
import type { RaportQuizResource, RaportStudentInput } from "@/lib/grading";

export interface RaportCenterData {
  viewerRole: "admin" | "teacher";
  viewerName: string;
  lockedClassGroup: string | null;
  students: RaportStudentInput[];
  quizResources: RaportQuizResource[];
  teachersByClass: Record<string, string>;
}

/**
 * Mengambil data terintegrasi untuk Pusat Raport LMS.
 * - Admin: dapat memfilter kelas A/B/C atau melihat semua kelas.
 * - Guru: terisolasi penuh hanya untuk siswa di kelas ampuannya.
 */
export async function getRaportCenterData(
  requestedClassGroup?: string
): Promise<RaportCenterData | null> {
  const session = await getSession();
  if (!session || (session.role !== "admin" && session.role !== "teacher")) {
    return null;
  }

  let viewerName = "Administrator Sekolah";
  let lockedClassGroup: string | null = null;
  const studentWhere: { classGroup?: string } = {};

  if (session.role === "teacher") {
    const teacher = await prisma.teacher.findUnique({
      where: { id: session.id },
      select: { name: true, classGroup: true },
    });
    if (!teacher) return null;
    viewerName = teacher.name || "Wali Kelas";
    lockedClassGroup = teacher.classGroup || "A";
    studentWhere.classGroup = lockedClassGroup;
  } else {
    const admin = await prisma.admin.findUnique({
      where: { id: session.id },
      select: { name: true, username: true },
    });
    viewerName = admin?.name || admin?.username || "Administrator Sekolah";
    if (requestedClassGroup && requestedClassGroup !== "ALL" && isValidClassGroup(requestedClassGroup)) {
      studentWhere.classGroup = requestedClassGroup;
    }
  }

  const [quizResources, rawStudents, teachers] = await Promise.all([
    prisma.courseResource.findMany({
      where: { type: "Quiz" },
      orderBy: { orderIndex: "asc" },
      select: {
        id: true,
        title: true,
        subject: true,
        orderIndex: true,
      },
    }),
    prisma.student.findMany({
      where: studentWhere,
      orderBy: [{ classGroup: "asc" }, { name: "asc" }],
      select: {
        id: true,
        name: true,
        studentCode: true,
        gender: true,
        classGroup: true,
        birthPlace: true,
        birthDate: true,
        attendances: {
          select: { status: true },
        },
        quizAttempts: {
          select: {
            resourceId: true,
            score: true,
            passed: true,
            createdAt: true,
          },
        },
        reportNote: {
          select: {
            note: true,
            authorName: true,
            authorRole: true,
            updatedAt: true,
          },
        },
      },
    }),
    prisma.teacher.findMany({
      orderBy: { createdAt: "asc" },
      select: { name: true, classGroup: true },
    }),
  ]);

  const teachersByClass: Record<string, string> = {};
  for (const t of teachers) {
    const cg = t.classGroup || "A";
    if (!teachersByClass[cg] && t.name) {
      teachersByClass[cg] = t.name;
    }
  }

  return {
    viewerRole: session.role as "admin" | "teacher",
    viewerName,
    lockedClassGroup,
    students: JSON.parse(JSON.stringify(rawStudents)),
    quizResources: JSON.parse(JSON.stringify(quizResources)),
    teachersByClass,
  };
}

/**
 * Menyimpan atau memperbarui kolom masukan/catatan guru pada raport siswa.
 * Dilindungi RBAC: Admin dapat mengisi untuk siapa saja; Guru hanya siswa di kelasnya.
 */
export async function saveStudentReportNote(
  studentId: string,
  noteInput: string
): Promise<{
  success: boolean;
  message?: string;
  savedNote?: {
    note: string;
    authorName: string;
    authorRole: string;
    updatedAt: string;
  };
}> {
  try {
    const session = await getSession();
    if (!session || (session.role !== "admin" && session.role !== "teacher")) {
      return { success: false, message: "Akses ditolak." };
    }

    if (!isValidId(studentId)) {
      return { success: false, message: "ID siswa tidak valid." };
    }

    if (typeof noteInput !== "string") {
      return { success: false, message: "Format catatan tidak valid." };
    }

    const cleanNote = noteInput.trim().slice(0, 1200);

    const student = await prisma.student.findUnique({
      where: { id: studentId },
      select: { id: true, name: true, classGroup: true },
    });

    if (!student) {
      return { success: false, message: "Siswa tidak ditemukan." };
    }

    let authorName = "Administrator";

    if (session.role === "teacher") {
      const teacher = await prisma.teacher.findUnique({
        where: { id: session.id },
        select: { name: true, classGroup: true },
      });

      if (!teacher) {
        return { success: false, message: "Data guru tidak valid." };
      }

      if ((student.classGroup || "A") !== (teacher.classGroup || "A")) {
        return {
          success: false,
          message: "Akses ditolak: Anda hanya dapat memberi masukan untuk siswa di kelas Anda.",
        };
      }

      authorName = teacher.name || "Wali Kelas";
    } else {
      const admin = await prisma.admin.findUnique({
        where: { id: session.id },
        select: { name: true, username: true },
      });
      authorName = admin?.name || admin?.username || "Administrator";
    }

    const saved = await prisma.studentReportNote.upsert({
      where: { studentId },
      update: {
        note: cleanNote,
        authorName,
        authorRole: session.role,
      },
      create: {
        studentId,
        note: cleanNote,
        authorName,
        authorRole: session.role,
      },
    });

    revalidatePath("/admin/raport");
    revalidatePath("/teacher/raport");

    return {
      success: true,
      message: `Masukan guru untuk ${student.name} berhasil disimpan.`,
      savedNote: {
        note: saved.note,
        authorName: saved.authorName || authorName,
        authorRole: saved.authorRole || session.role,
        updatedAt: saved.updatedAt.toISOString(),
      },
    };
  } catch (error) {
    console.error("Save Student Report Note Error:", error);
    return { success: false, message: "Gagal menyimpan masukan guru." };
  }
}
