import prisma from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { redirect } from "next/navigation";
import FlashCardClient from "./FlashCardClient";
import type { StudentCardsStatus } from "@/app/actions/studentFlashCards";

export const metadata = {
  title: "Kartu Koleksi IT (Flash Card) - SDN 231 Sukaasih",
  description: "Koleksi 30 Kartu IT Cilik dengan efek 3D Flip Card dan Daily Login Drop",
};

function getTodayWibString(date: Date = new Date()): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Jakarta",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(date);
}

export default async function StudentFlashCardsPage() {
  const session = await getSession();
  if (!session || session.role !== "student") {
    redirect("/login");
  }

  // Ambil profil siswa sekaligus koleksi kartunya dalam 1 kueri efisien
  const student = await prisma.student.findUnique({
    where: { id: session.id },
    select: {
      name: true,
      nickname: true,
      activeTheme: true,
      cardCollection: {
        orderBy: { cardId: "asc" },
      },
    },
  });

  if (!student) {
    redirect("/login");
  }

  const todayWib = getTodayWibString();
  const alreadyClaimedToday = student.cardCollection.some(
    (c) => getTodayWibString(c.unlockedAt) === todayWib
  );

  const initialStatus: StudentCardsStatus = {
    studentName: student.name || "Siswa Juara",
    collectedCards: student.cardCollection.map((c) => ({
      cardId: c.cardId,
      unlockedAt: c.unlockedAt.toISOString(),
    })),
    alreadyClaimedToday,
    totalCollected: student.cardCollection.length,
    totalAvailable: 30,
  };

  return (
    <div
      className={`theme-${student.activeTheme || "default"} animate-in fade-in duration-500 min-h-screen flex flex-col`}
    >
      <FlashCardClient
        initialStatus={initialStatus}
        studentName={student.nickname || student.name.split(" ")[0]}
      />
    </div>
  );
}
