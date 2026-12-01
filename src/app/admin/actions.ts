"use server";

import prisma from "@/lib/prisma";
import { hashPassword } from "@/lib/auth";
import { revalidatePath } from "next/cache";
import { requireRole } from "@/lib/security";
import { sanitizeAnnouncementHtml } from "@/lib/sanitize";
import { randomBytes } from "node:crypto";

export async function createStudent(formData: FormData) {
  await requireRole("admin");
  const name = formData.get("name") as string;
  const gender = formData.get("gender") as string;
  const birthPlace = formData.get("birthPlace") as string;
  const birthDateStr = formData.get("birthDate") as string;
  const classGroup = formData.get("classGroup") as string || "A";
  
  if (!name || !gender) {
    return { success: false, message: "Nama dan jenis kelamin wajib diisi" };
  }

  // Parse tanggal lahir
  let birthDate = null;
  if (birthDateStr) {
    const parsed = new Date(birthDateStr);
    if (!isNaN(parsed.getTime())) {
      birthDate = parsed;
    }
  }

  try {
    // Generate sequence number based on highest existing studentCode
    const lastStudent = await prisma.student.findFirst({
      orderBy: { studentCode: 'desc' }
    });
    
    let nextSequence = 1;
    if (lastStudent && lastStudent.studentCode.startsWith('2312026')) {
      const lastSeqStr = lastStudent.studentCode.slice(7);
      const lastSeqNum = parseInt(lastSeqStr, 10);
      if (!isNaN(lastSeqNum)) {
        nextSequence = lastSeqNum + 1;
      }
    }

    const sequence = String(nextSequence).padStart(3, "0");
    const studentCode = `2312026${sequence}`;

    // Generate username and password
    const username = studentCode; // Bisa disesuaikan
    // Password acak 8 karakter
    const randomPass = randomBytes(6).toString("base64url").slice(0, 8);
    const hashedPassword = await hashPassword(randomPass);

    await prisma.student.create({
      data: {
        name,
        gender,
        birthPlace,
        birthDate,
        studentCode,
        username,
        classGroup,
        password: hashedPassword,
      }
    });

    revalidatePath("/admin");
    
    return { 
      success: true, 
      studentCode, 
      username, 
      password: randomPass // Kembalikan password asli sekali saja untuk dicatat admin
    };
  } catch (error: any) {
    console.error("Create Student Error:", error);
    return { success: false, message: "Terjadi kesalahan sistem saat membuat data siswa." };
  }
}

export async function importStudentsBulk(studentsData: any[], targetClassGroup?: string) {
  await requireRole("admin");
  try {
    if (!studentsData || studentsData.length === 0) {
      return { success: false, message: "Data siswa kosong" };
    }

    // Hash password sementara sekali (karena semuanya sama)
    const defaultPassword = "231Sukaasih";
    const hashedPassword = await hashPassword(defaultPassword);

    // Generate sequence number based on highest existing studentCode
    const lastStudent = await prisma.student.findFirst({
      orderBy: { studentCode: 'desc' }
    });
    
    let nextSequence = 1;
    if (lastStudent && lastStudent.studentCode.startsWith('2312026')) {
      const lastSeqStr = lastStudent.studentCode.slice(7);
      const lastSeqNum = parseInt(lastSeqStr, 10);
      if (!isNaN(lastSeqNum)) {
        nextSequence = lastSeqNum + 1;
      }
    }
    
    const newStudents = studentsData.map((student, index) => {
      const sequence = String(nextSequence + index).padStart(3, "0");
      const studentCode = `2312026${sequence}`;
      
      // Parse tanggal jika ada
      let birthDate = null;
      if (student.birthDate) {
        const parsed = new Date(student.birthDate);
        if (!isNaN(parsed.getTime())) {
          birthDate = parsed;
        }
      }

      const rawClass = (student.classGroup || student.kelas || student.Kelas || targetClassGroup || "A").toString();
      const cleanClass = rawClass.replace(/[^ABCabc]/g, "").toUpperCase() || (targetClassGroup || "A");

      return {
        name: student.name || "Tanpa Nama",
        gender: student.gender === "P" || student.gender === "Perempuan" ? "P" : "L",
        birthPlace: student.birthPlace || null,
        birthDate: birthDate,
        studentCode: studentCode,
        username: studentCode,
        classGroup: cleanClass,
        password: hashedPassword,
      };
    });

    // Gunakan createMany untuk bulk insert yang lebih aman dan efisien
    const result = await prisma.student.createMany({
      data: newStudents,
      skipDuplicates: true
    });

    revalidatePath("/admin");
    return { success: true, count: result.count };
  } catch (error: any) {
    console.error("Bulk Import Error:", error);
    return { success: false, message: "Terjadi kesalahan sistem saat menyimpan data (mungkin ada data duplikat atau bentrok)." };
  }
}

export async function updateStudent(id: string, formData: FormData) {
  await requireRole("admin");
  const name = formData.get("name") as string;
  const gender = formData.get("gender") as string;
  const birthPlace = formData.get("birthPlace") as string;
  const birthDateStr = formData.get("birthDate") as string;
  const classGroup = formData.get("classGroup") as string;
  const newPassword = formData.get("newPassword") as string;

  let birthDate = null;
  if (birthDateStr) {
    const parsed = new Date(birthDateStr);
    if (!isNaN(parsed.getTime())) {
      birthDate = parsed;
    }
  }

  const updateData: any = {
    name,
    gender,
    birthPlace,
    birthDate,
  };

  if (classGroup && classGroup.trim() !== "") {
    updateData.classGroup = classGroup.trim();
  }

  if (newPassword && newPassword.trim() !== "") {
    if (newPassword.trim().length < 6) {
      return { success: false, message: "Password baru minimal 6 karakter" };
    }
    updateData.password = await hashPassword(newPassword.trim());
  }

  await prisma.student.update({
    where: { id },
    data: updateData,
  });

  revalidatePath("/admin");
  return { success: true };
}

export async function deleteStudent(id: string) {
  await requireRole("admin");
  try {
    // Delete all attendance records associated with the student first
    await prisma.attendance.deleteMany({
      where: { studentId: id }
    });
    
    // Delete the student
    await prisma.student.delete({
      where: { id }
    });
    
    revalidatePath("/admin");
    return { success: true };
  } catch (error: any) {
    throw new Error("Gagal menghapus siswa: " + error.message);
  }
}

export async function updateAdmin(id: string, formData: FormData) {
  await requireRole("admin");
  const name = formData.get("name") as string;
  const newPassword = formData.get("newPassword") as string;

  const updateData: any = {};
  if (name && name.trim() !== "") {
    updateData.name = name.trim();
  }

  if (newPassword && newPassword.trim() !== "") {
    if (newPassword.trim().length < 6) {
      return { success: false, message: "Password baru minimal 6 karakter" };
    }
    updateData.password = await hashPassword(newPassword.trim());
  }

  if (Object.keys(updateData).length > 0) {
    await prisma.admin.update({
      where: { id },
      data: updateData,
    });
  }

  revalidatePath("/admin");
  return { success: true };
}

export async function createAnnouncement(formData: FormData) {
  await requireRole("admin");
  const title = formData.get("title") as string;
  const content = formData.get("content") as string;
  const cleanContent = sanitizeAnnouncementHtml(content);

  if (!title || !cleanContent || cleanContent === "<p><br></p>") {
    throw new Error("Judul dan isi pengumuman tidak boleh kosong");
  }

  await prisma.announcement.create({
    data: {
      title: title.trim(),
      content: cleanContent,
    }
  });

  revalidatePath("/");
  revalidatePath("/admin");
  return { success: true };
}

export async function deleteAnnouncement(id: string) {
  await requireRole("admin");
  await prisma.announcement.delete({
    where: { id }
  });

  revalidatePath("/");
  revalidatePath("/admin");
  return { success: true };
}
