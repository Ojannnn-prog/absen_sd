import prisma from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { redirect } from "next/navigation";
import { getStudentFlashCardsData } from "@/app/actions/studentFlashCards";
import FlashCardClient from "./FlashCardClient";

export const metadata = {
  title: "Kartu Koleksi IT (Flash Card) - SDN 231 Sukaasih",
  description: "Koleksi 30 Kartu IT Cilik dengan efek 3D Flip Card dan Daily Login Drop",
};

export default async function StudentFlashCardsPage() {
  const session = await getSession();
  if (!session || session.role !== "student") {
    redirect("/login");
  }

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

  const initialStatus = await getStudentFlashCardsData();

  return (
    <div className={`theme-${student?.activeTheme || "default"} animate-in fade-in duration-500 min-h-screen flex flex-col`}>
      <FlashCardClient
        initialStatus={initialStatus}
        studentName={student.nickname || student.name.split(" ")[0]}
      />
    </div>
  );
}
