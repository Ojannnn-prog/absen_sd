import prisma from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { redirect } from "next/navigation";
import { getStudentGamesProgress } from "@/app/actions/studentGames";
import GameLibraryClient from "./GameLibraryClient";

export default async function StudentGamesPage() {
  const session = await getSession();
  if (!session || session.role !== "student") {
    redirect("/login");
  }

  // Ambil profil siswa untuk tema aktif dan nama
  const student = await prisma.student.findUnique({
    where: { id: session.id },
    select: {
      name: true,
      nickname: true,
      activeTheme: true,
    },
  });

  if (!student) {
    redirect("/login");
  }

  // Ambil data progres game siswa secara aman dari server action
  const progress = await getStudentGamesProgress();

  return (
    <div className={`theme-${student?.activeTheme || 'default'} animate-in fade-in duration-500 min-h-screen flex flex-col`}>
      <GameLibraryClient 
        initialProgress={progress} 
        studentName={student.nickname || student.name.split(" ")[0]} 
      />
    </div>
  );
}
