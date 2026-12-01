export type PredicateGrade = "A" | "B" | "C" | "D" | "-";

export interface PredicateInfo {
  grade: PredicateGrade;
  label: string;
  description: string;
}

export interface RaportQuizResource {
  id: string;
  title: string;
  subject?: string | null;
  orderIndex: number;
}

export interface RaportQuizAttemptInput {
  resourceId: string;
  score: number;
  passed: boolean;
  createdAt?: string | Date;
}

export interface RaportAttendanceInput {
  status: string;
}

export interface RaportStudentInput {
  id: string;
  name: string;
  studentCode: string;
  gender: string;
  classGroup: string;
  birthPlace?: string | null;
  birthDate?: string | Date | null;
  attendances: RaportAttendanceInput[];
  quizAttempts: RaportQuizAttemptInput[];
  reportNote?: {
    note: string;
    authorName?: string | null;
    authorRole?: string | null;
    updatedAt?: string | Date | null;
  } | null;
}

export interface RaportSubjectRow {
  resourceId: string;
  subjectName: string;
  quizTitle: string;
  bestScore: number | null;
  attemptCount: number;
  passed: boolean;
  predicate: PredicateInfo;
}

export interface StudentRaportSummary {
  rows: RaportSubjectRow[];
  totalQuizzes: number;
  completedQuizzes: number;
  totalScoreSum: number;
  maxPossibleSum: number;
  finalAverageScore: number | null;
  finalPredicate: PredicateInfo;
  attendanceSummary: {
    hadir: number;
    izin: number;
    alpha: number;
    total: number;
  };
}

/**
 * Mengonversi nilai angka (0-100) menjadi huruf predikat A/B/C/D dan keterangan capaian.
 * Skala selaras dengan KKM 60:
 * A = 90 - 100 | B = 70 - 89 | C = 60 - 69 | D = 0 - 59
 */
export function getQuizPredicate(score: number | null | undefined): PredicateInfo {
  if (score === null || score === undefined || Number.isNaN(score)) {
    return {
      grade: "-",
      label: "Belum Dikerjakan",
      description: "Belum mengerjakan quiz",
    };
  }

  const normalized = Math.max(0, Math.min(100, Math.round(score)));

  if (normalized >= 90) {
    return {
      grade: "A",
      label: "Sangat Baik",
      description: "Sangat Baik — Menguasai materi dengan sangat memuaskan & melampaui KKM.",
    };
  }

  if (normalized >= 70) {
    return {
      grade: "B",
      label: "Baik",
      description: "Baik — Memahami kompetensi materi dengan baik; terus pertahankan ketelitian.",
    };
  }

  if (normalized >= 60) {
    return {
      grade: "C",
      label: "Cukup",
      description: "Cukup — Memenuhi batas ketuntasan (KKM 60); perlu latihan tambahan.",
    };
  }

  return {
    grade: "D",
    label: "Perlu Bimbingan",
    description: "Perlu Bimbingan — Belum memenuhi KKM (60); disarankan mengulang materi & berlatih.",
  };
}

/**
 * Menyusun ringkasan raport LMS untuk 1 siswa menggunakan nilai tertinggi (Best Score)
 * per quiz dan rata-rata akhir dibagi dengan total keseluruhan quiz aktif di LMS.
 */
export function buildStudentRaportSummary(
  student: RaportStudentInput,
  quizResources: RaportQuizResource[]
): StudentRaportSummary {
  const attemptsByQuiz = new Map<string, RaportQuizAttemptInput[]>();
  for (const att of student.quizAttempts || []) {
    const existing = attemptsByQuiz.get(att.resourceId) || [];
    existing.push(att);
    attemptsByQuiz.set(att.resourceId, existing);
  }

  const rows: RaportSubjectRow[] = quizResources.map((quiz) => {
    const attempts = attemptsByQuiz.get(quiz.id) || [];
    let bestScore: number | null = null;
    let passed = false;

    if (attempts.length > 0) {
      bestScore = Math.max(...attempts.map((a) => a.score));
      passed = bestScore >= 60 || attempts.some((a) => a.passed);
    }

    const cleanSubject = quiz.subject?.trim();
    return {
      resourceId: quiz.id,
      subjectName: cleanSubject || quiz.title,
      quizTitle: quiz.title,
      bestScore,
      attemptCount: attempts.length,
      passed,
      predicate: getQuizPredicate(bestScore),
    };
  });

  const totalQuizzes = quizResources.length;
  const completedQuizzes = rows.filter((r) => r.bestScore !== null).length;
  const totalScoreSum = rows.reduce((sum, r) => sum + (r.bestScore ?? 0), 0);
  const maxPossibleSum = totalQuizzes * 100;

  // Gabungan rata-rata selalu membagi total nilai dengan keseluruhan jumlah quiz di LMS
  const finalAverageScore = totalQuizzes > 0 ? Math.round(totalScoreSum / totalQuizzes) : null;
  const finalPredicate = getQuizPredicate(finalAverageScore);

  let hadir = 0;
  let izin = 0;
  let alpha = 0;
  for (const att of student.attendances || []) {
    if (att.status === "Hadir") hadir++;
    else if (att.status === "Izin") izin++;
    else alpha++;
  }

  return {
    rows,
    totalQuizzes,
    completedQuizzes,
    totalScoreSum,
    maxPossibleSum,
    finalAverageScore,
    finalPredicate,
    attendanceSummary: {
      hadir,
      izin,
      alpha,
      total: hadir + izin + alpha,
    },
  };
}
