export interface StudentPointInputs {
  spentPoints?: number | null;
  attendances?: Array<{ status?: string | null }> | null;
  studentProgress?: Array<{ resourceId?: string | null }> | null;
  quizAttempts?: Array<{ resourceId: string; passed: boolean }> | null;
}

export interface StudentPointSummary {
  attendancePoints: number;
  progressPoints: number;
  passedUniqueQuizCount: number;
  quizPoints: number;
  totalScore: number;
  spentPoints: number;
  rawBalance: number;
  currentPoints: number;
}

/**
 * Menghitung poin total dan saldo poin siswa secara konsisten dan aman dari farming.
 * Setiap quiz yang lulus hanya dihitung maksimal 1 kali (+10 poin per resourceId unik).
 */
export function calculateStudentPoints(student: StudentPointInputs): StudentPointSummary {
  const attendancePoints = (student.attendances?.length || 0) * 2;
  const progressPoints = (student.studentProgress?.length || 0) * 5;

  const passedResourceIds = new Set<string>();
  for (const attempt of student.quizAttempts || []) {
    if (attempt.passed && attempt.resourceId) {
      passedResourceIds.add(attempt.resourceId);
    }
  }

  const passedUniqueQuizCount = passedResourceIds.size;
  const quizPoints = passedUniqueQuizCount * 10;
  const totalScore = attendancePoints + progressPoints + quizPoints;
  const spentPoints = student.spentPoints || 0;
  const rawBalance = totalScore - spentPoints;
  const currentPoints = Math.max(0, rawBalance);

  return {
    attendancePoints,
    progressPoints,
    passedUniqueQuizCount,
    quizPoints,
    totalScore,
    spentPoints,
    rawBalance,
    currentPoints,
  };
}
