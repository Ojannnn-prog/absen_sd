import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import { format } from "date-fns";
import { id as localeId } from "date-fns/locale";
import {
  buildStudentRaportSummary,
  type RaportQuizResource,
  type RaportStudentInput,
} from "@/lib/grading";

export interface RaportPdfMetadata {
  semester: string;       // misal: "Semester Ganjil" / "Semester Genap"
  academicYear: string;   // misal: "2026/2027"
  city: string;           // misal: "Bandung"
  printDate: Date;
  teachersByClass?: Record<string, string>;
  fallbackSignerTitle?: string;
  fallbackSignerName?: string;
}

export type RaportExportMode = "all" | "selected" | "single";

const CLASS_ORDER: Record<string, number> = { A: 1, B: 2, C: 3 };

function sortStudentsByClassAndName(students: RaportStudentInput[]): RaportStudentInput[] {
  return [...students].sort((a, b) => {
    const cA = CLASS_ORDER[a.classGroup || "A"] ?? 99;
    const cB = CLASS_ORDER[b.classGroup || "A"] ?? 99;
    if (cA !== cB) return cA - cB;
    return a.name.localeCompare(b.name, "id");
  });
}

function drawClassDividerPage(
  doc: jsPDF,
  classGroup: string,
  studentCount: number,
  teacherName: string | undefined,
  metadata: RaportPdfMetadata
) {
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();

  // Soft background border
  doc.setDrawColor(79, 70, 229);
  doc.setLineWidth(1.5);
  doc.rect(14, 14, pageWidth - 28, pageHeight - 28);

  doc.setDrawColor(199, 210, 254);
  doc.setLineWidth(0.5);
  doc.rect(17, 17, pageWidth - 34, pageHeight - 34);

  // Center badge
  doc.setFillColor(79, 70, 229);
  doc.roundedRect(pageWidth / 2 - 50, 85, 100, 14, 3, 3, "F");
  doc.setFont("helvetica", "bold");
  doc.setFontSize(11);
  doc.setTextColor(255, 255, 255);
  doc.text("PEMBAGIAN BERKAS PER KELAS", pageWidth / 2, 94, { align: "center" });

  doc.setFont("helvetica", "bold");
  doc.setFontSize(34);
  doc.setTextColor(30, 41, 59);
  doc.text(`KELAS 6${classGroup}`, pageWidth / 2, 122, { align: "center" });

  doc.setFont("helvetica", "normal");
  doc.setFontSize(13);
  doc.setTextColor(71, 85, 105);
  doc.text("SDN 231 SUKAASIH — KOTA BANDUNG", pageWidth / 2, 134, { align: "center" });
  const semesterLine = `${metadata.semester} • Tahun Ajaran ${metadata.academicYear}`;
  const wrappedSemester = doc.splitTextToSize(semesterLine, pageWidth - 48);
  doc.text(wrappedSemester, pageWidth / 2, 143, { align: "center" });

  // Summary box dengan ukuran adaptif dan text wrap
  const boxX = 28;
  const boxWidth = pageWidth - 56; // 154mm pada A4
  const innerWidth = boxWidth - 16;

  doc.setFont("helvetica", "bold");
  doc.setFontSize(11);
  const teacherLine = `Wali Kelas 6${classGroup} : ${teacherName || metadata.fallbackSignerName || "Wali Kelas"}`;
  const wrappedTeacher = doc.splitTextToSize(teacherLine, innerWidth);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(9.5);
  const dividerNote =
    "Lembar ini memisahkan cetakan rapor siswa antar kelas dalam 1 dokumen PDF utuh.";
  const wrappedDividerNote = doc.splitTextToSize(dividerNote, innerWidth);

  const boxY = 160;
  const boxHeight = 20 + wrappedTeacher.length * 5.5 + wrappedDividerNote.length * 4.8 + 8;

  doc.setFillColor(248, 250, 252);
  doc.setDrawColor(226, 232, 240);
  doc.roundedRect(boxX, boxY, boxWidth, boxHeight, 4, 4, "FD");

  let textY = boxY + 13;
  doc.setFont("helvetica", "bold");
  doc.setFontSize(11);
  doc.setTextColor(51, 65, 85);
  doc.text(`Jumlah Siswa Dicetak : ${studentCount} Siswa`, pageWidth / 2, textY, {
    align: "center",
  });

  textY += 8;
  doc.text(wrappedTeacher, pageWidth / 2, textY, { align: "center" });

  textY += wrappedTeacher.length * 5.5 + 3;
  doc.setFont("helvetica", "normal");
  doc.setFontSize(9.5);
  doc.setTextColor(100, 116, 139);
  doc.text(wrappedDividerNote, pageWidth / 2, textY, { align: "center" });
}

function drawStudentReportPage(
  doc: jsPDF,
  student: RaportStudentInput,
  quizResources: RaportQuizResource[],
  metadata: RaportPdfMetadata
) {
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const classCode = `6${student.classGroup || "A"}`;
  const summary = buildStudentRaportSummary(student, quizResources);

  // Outer frame margin guide & Header Band
  doc.setFillColor(79, 70, 229);
  doc.rect(14, 12, pageWidth - 28, 3, "F");

  doc.setFont("helvetica", "bold");
  doc.setFontSize(10);
  doc.setTextColor(79, 70, 229);
  doc.text("PEMERINTAH KOTA BANDUNG • DINAS PENDIDIKAN", pageWidth / 2, 21, { align: "center" });

  doc.setFontSize(15);
  doc.setTextColor(17, 24, 39);
  doc.text("SDN 231 SUKAASIH", pageWidth / 2, 28, { align: "center" });

  doc.setFont("helvetica", "bold");
  doc.setFontSize(11);
  doc.setTextColor(55, 65, 81);
  doc.text("LAPORAN HASIL EVALUASI BELAJAR SISWA (RAPOR DIGITAL LMS)", pageWidth / 2, 35, {
    align: "center",
  });

  doc.setDrawColor(31, 41, 55);
  doc.setLineWidth(0.6);
  doc.line(14, 38.5, pageWidth - 14, 38.5);
  doc.setLineWidth(0.2);
  doc.line(14, 39.8, pageWidth - 14, 39.8);

  // Student Identity Card Box (dengan word-wrap aman untuk nama panjang)
  doc.setFont("helvetica", "normal");
  doc.setFontSize(9.5);
  const wrappedStudentName = doc.splitTextToSize(`:  ${student.name}`, 62);
  const extraNameOffset = Math.max(0, (wrappedStudentName.length - 1) * 4.5);
  const idBoxHeight = 25 + extraNameOffset;

  doc.setFillColor(248, 250, 252);
  doc.setDrawColor(226, 232, 240);
  doc.roundedRect(14, 43, pageWidth - 28, idBoxHeight, 2, 2, "FD");

  doc.setFontSize(9.5);
  doc.setTextColor(55, 65, 81);

  // Left Column Identity
  doc.setFont("helvetica", "bold");
  doc.text("Nama Peserta Didik", 18, 50);
  doc.text("Nomor Induk (NIS)", 18, 57 + extraNameOffset);
  doc.text("Jenis Kelamin", 18, 64 + extraNameOffset);

  doc.setFont("helvetica", "normal");
  doc.text(wrappedStudentName, 56, 50);
  doc.text(`:  ${student.studentCode}`, 56, 57 + extraNameOffset);
  doc.text(
    `:  ${student.gender === "P" ? "Perempuan" : "Laki-laki"}`,
    56,
    64 + extraNameOffset
  );

  // Right Column Identity
  const rightLabelX = 122;
  const rightValX = 150;
  const rightValWidth = pageWidth - 16 - rightValX;
  const wrappedSemesterVal = doc.splitTextToSize(`:  ${metadata.semester}`, rightValWidth);

  doc.setFont("helvetica", "bold");
  doc.text("Kelas", rightLabelX, 50);
  doc.text("Semester", rightLabelX, 57);
  doc.text("Tahun Ajaran", rightLabelX, 64);

  doc.setFont("helvetica", "normal");
  doc.text(`:  Kelas ${classCode}`, rightValX, 50);
  doc.text(wrappedSemesterVal[0] || `:  ${metadata.semester}`, rightValX, 57);
  doc.text(`:  ${metadata.academicYear}`, rightValX, 64);

  // Grades Section Heading
  const sectionAY = 43 + idBoxHeight + 8;
  doc.setFont("helvetica", "bold");
  doc.setFontSize(10.5);
  doc.setTextColor(17, 24, 39);
  doc.text("A. Hasil Nilai Mata Pelajaran & Evaluasi Quiz LMS", 14, sectionAY);

  const tableBody: string[][] =
    summary.rows.length > 0
      ? summary.rows.map((row, idx) => {
          const subjectDisplay =
            row.subjectName !== row.quizTitle
              ? `${row.subjectName}\n(${row.quizTitle})`
              : row.subjectName;
          return [
            String(idx + 1),
            subjectDisplay,
            row.bestScore !== null ? String(row.bestScore) : "-",
            row.predicate.grade,
            row.predicate.description,
          ];
        })
      : [["-", "Belum ada quiz yang tersedia pada LMS", "-", "-", "Menunggu materi quiz ditambahkan."]];

  autoTable(doc, {
    startY: sectionAY + 3,
    margin: { left: 14, right: 14 },
    head: [["No", "Mata Pelajaran / Materi Quiz", "Nilai", "Predikat", "Keterangan Capaian"]],
    body: tableBody,
    theme: "grid",
    headStyles: {
      fillColor: [79, 70, 229],
      textColor: 255,
      fontStyle: "bold",
      fontSize: 9,
      halign: "center",
    },
    styles: {
      fontSize: 8.5,
      cellPadding: 3,
      textColor: [31, 41, 55],
      lineColor: [203, 213, 225],
      lineWidth: 0.2,
      valign: "middle",
    },
    alternateRowStyles: {
      fillColor: [248, 250, 252],
    },
    columnStyles: {
      0: { cellWidth: 11, halign: "center" },
      1: { cellWidth: 56, fontStyle: "bold" },
      2: { cellWidth: 16, halign: "center", fontStyle: "bold" },
      3: { cellWidth: 18, halign: "center", fontStyle: "bold" },
      4: { cellWidth: "auto" },
    },
    didParseCell: (data) => {
      if (data.section === "body" && data.column.index === 3) {
        const grade = String(data.cell.raw);
        if (grade === "A") {
          data.cell.styles.textColor = [21, 128, 61];
          data.cell.styles.fillColor = [220, 252, 231];
        } else if (grade === "B") {
          data.cell.styles.textColor = [29, 78, 216];
          data.cell.styles.fillColor = [219, 234, 254];
        } else if (grade === "C") {
          data.cell.styles.textColor = [180, 83, 9];
          data.cell.styles.fillColor = [254, 243, 199];
        } else if (grade === "D") {
          data.cell.styles.textColor = [185, 28, 28];
          data.cell.styles.fillColor = [254, 226, 226];
        } else {
          data.cell.styles.textColor = [100, 116, 139];
        }
      }
    },
  });

  let currentY = ((doc as unknown as { lastAutoTable?: { finalY?: number } }).lastAutoTable?.finalY || 120) + 6;

  // Check page space for summary + notes + signature (approx 115mm needed)
  if (currentY + 110 > pageHeight - 16) {
    doc.addPage();
    currentY = 20;
  }

  // Overall Summary Table (Aggregated Quiz Avg & Attendance)
  doc.setFont("helvetica", "bold");
  doc.setFontSize(10.5);
  doc.setTextColor(17, 24, 39);
  doc.text("B. Rekapitulasi Nilai Akhir & Kehadiran", 14, currentY);

  autoTable(doc, {
    startY: currentY + 3,
    margin: { left: 14, right: 14 },
    head: [
      [
        "Quiz Selesai",
        "Total Skor Gabungan",
        "Nilai Rata-Rata Akhir",
        "Predikat Akhir",
        "Rekap Kehadiran (H / I / A)",
      ],
    ],
    body: [
      [
        `${summary.completedQuizzes} dari ${summary.totalQuizzes} Quiz`,
        `${summary.totalScoreSum} / ${summary.maxPossibleSum}`,
        summary.finalAverageScore !== null ? String(summary.finalAverageScore) : "-",
        summary.finalAverageScore !== null
          ? `${summary.finalPredicate.grade} (${summary.finalPredicate.label})`
          : "-",
        `${summary.attendanceSummary.hadir} Hadir  |  ${summary.attendanceSummary.izin} Izin  |  ${summary.attendanceSummary.alpha} Alpha`,
      ],
    ],
    theme: "grid",
    headStyles: {
      fillColor: [30, 41, 59],
      textColor: 255,
      fontSize: 8.5,
      halign: "center",
    },
    bodyStyles: {
      fontSize: 9,
      fontStyle: "bold",
      halign: "center",
      textColor: [17, 24, 39],
      fillColor: [241, 245, 249],
    },
  });

  currentY = ((doc as unknown as { lastAutoTable?: { finalY?: number } }).lastAutoTable?.finalY || currentY + 25) + 5;

  // Legend / Predikat Criteria Box (set font sebelum splitTextToSize)
  doc.setFont("helvetica", "normal");
  doc.setFontSize(8);
  const legendText =
    "A = 90 - 100 (Sangat Baik)   |   B = 70 - 89 (Baik)   |   C = 60 - 69 (Cukup / Lulus KKM)   |   D = 0 - 59 (Perlu Bimbingan)";
  const splitLegend = doc.splitTextToSize(legendText, pageWidth - 36);
  const legendBoxHeight = 8.5 + splitLegend.length * 4;

  doc.setFillColor(249, 250, 251);
  doc.setDrawColor(226, 232, 240);
  doc.roundedRect(14, currentY, pageWidth - 28, legendBoxHeight, 1.5, 1.5, "FD");
  doc.setFont("helvetica", "bold");
  doc.setFontSize(8);
  doc.setTextColor(71, 85, 105);
  doc.text("Keterangan Rentang Nilai:", 18, currentY + 5);
  doc.setFont("helvetica", "normal");
  doc.text(splitLegend, 18, currentY + 9.5);

  currentY += legendBoxHeight + 6;

  // Teacher Feedback Box — WAJIB set font & fontSize persis sebelum splitTextToSize
  const rawNote = student.reportNote?.note?.trim();
  const noteText =
    rawNote && rawNote.length > 0
      ? rawNote
      : "Ananda telah mengikuti kegiatan pembelajaran dengan baik. Terus tingkatkan semangat belajar dan kedisiplinan di sekolah maupun di rumah.";

  const noteBoxInnerWidth = pageWidth - 36; // 14mm margin + 4mm padding kiri & kanan
  doc.setFont("helvetica", "italic");
  doc.setFontSize(9.5);
  const splitNote = doc.splitTextToSize(noteText, noteBoxInnerWidth);
  const hasAuthor = Boolean(student.reportNote?.authorName);
  const noteLineHeight = 4.8;
  const noteBoxHeight = Math.max(
    24,
    8 + splitNote.length * noteLineHeight + (hasAuthor ? 9 : 4)
  );

  if (currentY + noteBoxHeight + 46 > pageHeight - 14) {
    doc.addPage();
    currentY = 20;
  }

  doc.setFont("helvetica", "bold");
  doc.setFontSize(10.5);
  doc.setTextColor(17, 24, 39);
  doc.text("C. Catatan & Masukan Guru untuk Orang Tua / Siswa", 14, currentY);

  currentY += 3;
  doc.setFillColor(255, 251, 235);
  doc.setDrawColor(251, 191, 36);
  doc.roundedRect(14, currentY, pageWidth - 28, noteBoxHeight, 2, 2, "FD");

  doc.setFont("helvetica", "italic");
  doc.setFontSize(9.5);
  doc.setTextColor(55, 65, 81);
  doc.text(splitNote, 18, currentY + 7.5, { lineHeightFactor: 1.25 });

  if (student.reportNote?.authorName) {
    doc.setFont("helvetica", "normal");
    doc.setFontSize(7.5);
    doc.setTextColor(120, 113, 108);
    doc.text(
      `Ditulis oleh: ${student.reportNote.authorName}`,
      pageWidth - 18,
      currentY + noteBoxHeight - 3,
      { align: "right" }
    );
  }

  currentY += noteBoxHeight + 12;

  // Signatures Area
  const signerName =
    metadata.teachersByClass?.[student.classGroup || "A"] ||
    metadata.fallbackSignerName ||
    "Wali Kelas";
  const dateFormatted = format(metadata.printDate, "dd MMMM yyyy", { locale: localeId });

  doc.setFont("helvetica", "normal");
  doc.setFontSize(9.5);
  doc.setTextColor(31, 41, 55);

  // Left: Parent / Guardian
  doc.text("Mengetahui,", 26, currentY);
  doc.text("Orang Tua / Wali Murid", 26, currentY + 5);
  doc.line(22, currentY + 26, 74, currentY + 26);
  doc.setFontSize(8.5);
  doc.setTextColor(107, 114, 128);
  doc.text("( Tanda Tangan & Nama Terang )", 24, currentY + 31);

  // Right: Homeroom Teacher / Admin
  doc.setFontSize(9.5);
  doc.setTextColor(31, 41, 55);
  const rightSignX = 132;
  const rightSignMaxWidth = pageWidth - 14 - rightSignX;
  const wrappedDateCity = doc.splitTextToSize(`${metadata.city}, ${dateFormatted}`, rightSignMaxWidth);
  doc.text(wrappedDateCity, rightSignX, currentY);
  doc.text(
    metadata.fallbackSignerTitle || `Wali Kelas ${classCode}`,
    rightSignX,
    currentY + 5
  );
  doc.setFont("helvetica", "bold");
  const wrappedSigner = doc.splitTextToSize(signerName, rightSignMaxWidth);
  doc.text(wrappedSigner, rightSignX, currentY + 24);
  const signerOffset = wrappedSigner.length * 4.5;
  doc.setFont("helvetica", "normal");
  doc.text("SDN 231 Sukaasih", rightSignX, currentY + 24 + signerOffset + 1);
}

/**
 * Menghasilkan dan mengunduh file PDF Raport Nilai LMS untuk 1 siswa,
 * pilihan beberapa siswa, atau seluruh siswa dikelompokkan berdasarkan kelasnya.
 */
export function generateRaportPDF({
  students,
  quizResources,
  metadata,
  mode,
  classLabel,
}: {
  students: RaportStudentInput[];
  quizResources: RaportQuizResource[];
  metadata: RaportPdfMetadata;
  mode: RaportExportMode;
  classLabel?: string;
}): string {
  if (!students || students.length === 0) {
    throw new Error("Tidak ada data siswa untuk dicetak.");
  }

  const sortedStudents = sortStudentsByClassAndName(students);
  const distinctClasses = Array.from(
    new Set(sortedStudents.map((s) => s.classGroup || "A"))
  );
  const includeClassDividers = mode === "all" && distinctClasses.length > 1;

  const doc = new jsPDF({
    orientation: "portrait",
    unit: "mm",
    format: "a4",
  });

  let isFirstPage = true;
  let lastClassGroup: string | null = null;

  for (const student of sortedStudents) {
    const cg = student.classGroup || "A";

    // Sisipkan lembar pemisah kelas jika mencetak menyeluruh lintas kelas
    if (includeClassDividers && cg !== lastClassGroup) {
      if (!isFirstPage) {
        doc.addPage();
      }
      const classCount = sortedStudents.filter((s) => (s.classGroup || "A") === cg).length;
      drawClassDividerPage(
        doc,
        cg,
        classCount,
        metadata.teachersByClass?.[cg],
        metadata
      );
      isFirstPage = false;
      lastClassGroup = cg;
    }

    if (!isFirstPage) {
      doc.addPage();
    }
    drawStudentReportPage(doc, student, quizResources, metadata);
    isFirstPage = false;
    lastClassGroup = cg;
  }

  // Tambah nomor halaman di footer setiap halaman
  const totalPages = doc.getNumberOfPages();
  for (let p = 1; p <= totalPages; p++) {
    doc.setPage(p);
    const pageWidth = doc.internal.pageSize.getWidth();
    const pageHeight = doc.internal.pageSize.getHeight();
    doc.setFont("helvetica", "normal");
    doc.setFontSize(8);
    doc.setTextColor(148, 163, 184);
    doc.text(
      `Rapor Digital LMS SDN 231 Sukaasih • Halaman ${p} dari ${totalPages}`,
      pageWidth / 2,
      pageHeight - 7,
      { align: "center" }
    );
  }

  const dateStamp = format(metadata.printDate, "yyyy-MM-dd");
  let filename = `Raport_LMS_SDN231_${dateStamp}.pdf`;
  if (mode === "single" && sortedStudents.length === 1) {
    const s = sortedStudents[0];
    filename = `Raport_LMS_${s.name.replace(/[^a-zA-Z0-9]+/g, "_")}_6${s.classGroup || "A"}.pdf`;
  } else if (mode === "selected") {
    filename = `Raport_LMS_Pilihan_${sortedStudents.length}_Siswa_${dateStamp}.pdf`;
  } else if (classLabel) {
    filename = `Raport_LMS_${classLabel.replace(/[^a-zA-Z0-9]+/g, "_")}_${dateStamp}.pdf`;
  }

  doc.save(filename);
  return filename;
}
