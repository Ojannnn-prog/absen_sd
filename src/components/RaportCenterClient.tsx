"use client";

import { useMemo, useState } from "react";
import {
  FileText,
  Download,
  Search,
  MessageSquarePlus,
  CheckCircle2,
  AlertCircle,
  Users,
  Award,
  Loader2,
  X,
  Save,
  Sparkles,
  BookOpen,
  SlidersHorizontal,
} from "lucide-react";
import toast from "react-hot-toast";
import {
  buildStudentRaportSummary,
  type RaportStudentInput,
} from "@/lib/grading";
import { generateRaportPDF } from "@/lib/raportPdf";
import {
  saveStudentReportNote,
  type RaportCenterData,
} from "@/app/actions/raportActions";

const QUICK_NOTE_TEMPLATES = [
  "Ananda menunjukkan semangat belajar yang sangat baik dan mampu menyelesaikan tugas LMS dengan hasil memuaskan. Pertahankan prestasi ini!",
  "Perkembangan belajar ananda sudah baik. Terus latih ketelitian saat membaca soal evaluasi agar hasilnya semakin maksimal.",
  "Mohon pendampingan orang tua di rumah untuk membantu ananda mengulang materi serta melengkapi quiz LMS yang masih belum dikerjakan.",
  "Ananda aktif dan disiplin dalam kehadiran. Tingkatkan fokus dan pemahaman konsep pada mata pelajaran yang nilainya masih di bawah KKM.",
];

const GRADE_BADGE_CLASSES: Record<string, string> = {
  A: "bg-emerald-100 text-emerald-800 border-emerald-200",
  B: "bg-blue-100 text-blue-800 border-blue-200",
  C: "bg-amber-100 text-amber-800 border-amber-200",
  D: "bg-rose-100 text-rose-800 border-rose-200",
  "-": "bg-gray-100 text-gray-500 border-gray-200",
};

interface Props {
  initialData: RaportCenterData;
}

export default function RaportCenterClient({ initialData }: Props) {
  const [students, setStudents] = useState<RaportStudentInput[]>(initialData.students);
  const { quizResources, viewerRole, viewerName, lockedClassGroup, teachersByClass } = initialData;

  // Filters
  const [classFilter, setClassFilter] = useState<string>(lockedClassGroup || "ALL");
  const [noteFilter, setNoteFilter] = useState<"ALL" | "FILLED" | "EMPTY">("ALL");
  const [search, setSearch] = useState("");

  // Selection for batch export
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  // Print Metadata Settings
  const [showSettings, setShowSettings] = useState(false);
  const [semester, setSemester] = useState("Semester Ganjil");
  const [academicYear, setAcademicYear] = useState("2026/2027");
  const [city, setCity] = useState("Bandung");
  const [customSignerTitle, setCustomSignerTitle] = useState("");
  const [customSignerName, setCustomSignerName] = useState("");

  // Loading states
  const [exportingMode, setExportingMode] = useState<string | null>(null);

  // Modal Note Editor & Preview
  const [editingStudent, setEditingStudent] = useState<RaportStudentInput | null>(null);
  const [noteDraft, setNoteDraft] = useState("");
  const [savingNote, setSavingNote] = useState(false);

  const filteredStudents = useMemo(() => {
    return students.filter((s) => {
      const cg = s.classGroup || "A";
      if (lockedClassGroup && cg !== lockedClassGroup) return false;
      if (!lockedClassGroup && classFilter !== "ALL" && cg !== classFilter) return false;

      const hasNote = Boolean(s.reportNote?.note?.trim());
      if (noteFilter === "FILLED" && !hasNote) return false;
      if (noteFilter === "EMPTY" && hasNote) return false;

      const q = search.trim().toLowerCase();
      if (q) {
        const matchName = s.name.toLowerCase().includes(q);
        const matchCode = s.studentCode.toLowerCase().includes(q);
        if (!matchName && !matchCode) return false;
      }

      return true;
    });
  }, [students, lockedClassGroup, classFilter, noteFilter, search]);

  const allFilteredSelected =
    filteredStudents.length > 0 && filteredStudents.every((s) => selectedIds.includes(s.id));

  const toggleSelectAll = () => {
    if (allFilteredSelected) {
      const filteredSet = new Set(filteredStudents.map((s) => s.id));
      setSelectedIds((prev) => prev.filter((id) => !filteredSet.has(id)));
    } else {
      const merged = new Set([...selectedIds, ...filteredStudents.map((s) => s.id)]);
      setSelectedIds(Array.from(merged));
    }
  };

  const toggleSelectOne = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const buildPdfMetadata = () => ({
    semester: semester.trim() || "Semester Ganjil",
    academicYear: academicYear.trim() || "2026/2027",
    city: city.trim() || "Bandung",
    printDate: new Date(),
    teachersByClass,
    fallbackSignerTitle: customSignerTitle.trim() || undefined,
    fallbackSignerName:
      customSignerName.trim() || (viewerRole === "teacher" ? viewerName : undefined),
  });

  const handleExportAll = () => {
    if (filteredStudents.length === 0) {
      toast.error("Tidak ada data siswa yang sesuai filter untuk dicetak.");
      return;
    }

    setExportingMode("all");
    const toastId = toast.loading(
      `Menyusun 1 file PDF utuh untuk ${filteredStudents.length} siswa...`
    );
    try {
      const label = lockedClassGroup
        ? `Kelas_6${lockedClassGroup}`
        : classFilter === "ALL"
        ? "Semua_Kelas"
        : `Kelas_6${classFilter}`;

      const filename = generateRaportPDF({
        students: filteredStudents,
        quizResources,
        metadata: buildPdfMetadata(),
        mode: "all",
        classLabel: label,
      });

      toast.success(`PDF Raport Menyeluruh (${filename}) berhasil diunduh!`, {
        id: toastId,
      });
    } catch (err) {
      console.error(err);
      toast.error("Gagal men-generate PDF raport.", { id: toastId });
    } finally {
      setExportingMode(null);
    }
  };

  const handleExportSelected = () => {
    const selectedStudents = students.filter((s) => selectedIds.includes(s.id));
    if (selectedStudents.length === 0) {
      toast.error("Pilih minimal 1 siswa terlebih dahulu.");
      return;
    }

    setExportingMode("selected");
    const toastId = toast.loading(
      `Membuat PDF raport untuk ${selectedStudents.length} siswa terpilih...`
    );
    try {
      const filename = generateRaportPDF({
        students: selectedStudents,
        quizResources,
        metadata: buildPdfMetadata(),
        mode: "selected",
      });
      toast.success(`Berhasil mengunduh ${filename}!`, { id: toastId });
    } catch (err) {
      console.error(err);
      toast.error("Gagal membuat PDF raport pilihan.", { id: toastId });
    } finally {
      setExportingMode(null);
    }
  };

  const handleExportSingle = (student: RaportStudentInput) => {
    setExportingMode(student.id);
    const toastId = toast.loading(`Membuat PDF raport ${student.name}...`);
    try {
      const filename = generateRaportPDF({
        students: [student],
        quizResources,
        metadata: buildPdfMetadata(),
        mode: "single",
      });
      toast.success(`Rapor ${student.name} (${filename}) berhasil diunduh!`, {
        id: toastId,
      });
    } catch (err) {
      console.error(err);
      toast.error("Gagal mencetak raport siswa.", { id: toastId });
    } finally {
      setExportingMode(null);
    }
  };

  const openNoteModal = (student: RaportStudentInput) => {
    setEditingStudent(student);
    setNoteDraft(student.reportNote?.note || "");
  };

  const closeNoteModal = () => {
    setEditingStudent(null);
    setNoteDraft("");
  };

  const handleSaveNote = async (alsoPrint: boolean = false) => {
    if (!editingStudent) return;
    setSavingNote(true);
    const toastId = toast.loading("Menyimpan masukan guru...");
    try {
      const res = await saveStudentReportNote(editingStudent.id, noteDraft);
      if (!res.success) {
        toast.error(res.message || "Gagal menyimpan masukan.", { id: toastId });
        return;
      }

      const updatedStudent: RaportStudentInput = {
        ...editingStudent,
        reportNote: res.savedNote || {
          note: noteDraft.trim(),
          authorName: viewerName,
          authorRole: viewerRole,
          updatedAt: new Date().toISOString(),
        },
      };

      setStudents((prev) =>
        prev.map((s) => (s.id === editingStudent.id ? updatedStudent : s))
      );
      setEditingStudent(updatedStudent);

      toast.success(res.message || "Masukan berhasil disimpan!", { id: toastId });

      if (alsoPrint) {
        handleExportSingle(updatedStudent);
        closeNoteModal();
      } else {
        closeNoteModal();
      }
    } catch {
      toast.error("Terjadi kesalahan sistem.", { id: toastId });
    } finally {
      setSavingNote(false);
    }
  };

  const editingSummary = editingStudent
    ? buildStudentRaportSummary(editingStudent, quizResources)
    : null;

  const filledNotesCount = filteredStudents.filter((s) =>
    Boolean(s.reportNote?.note?.trim())
  ).length;

  return (
    <div className="w-full min-w-0 max-w-7xl mx-auto pb-10 space-y-6">
      {/* Header Banner */}
      <div className="card-soft p-5 sm:p-6 md:p-8 bg-gradient-to-br from-indigo-900 via-indigo-800 to-violet-900 text-white rounded-3xl shadow-xl relative overflow-hidden">
        <div className="absolute -right-12 -top-12 w-64 h-64 bg-white/5 rounded-full blur-2xl pointer-events-none" />
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 relative z-10">
          <div className="space-y-2 max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/15 border border-white/20 text-xs font-bold">
              <Award className="w-4 h-4 text-amber-300" />
              <span>
                {viewerRole === "admin"
                  ? "Administrator Sekolah — Semua Kelas"
                  : `Wali Kelas 6${lockedClassGroup || "A"}`}
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black tracking-tight">
              Pusat Raport Digital LMS (PDF)
            </h1>
            <p className="text-sm text-indigo-100 leading-relaxed">
              Cetak laporan resmi hasil evaluasi Quiz LMS untuk orang tua siswa—mendukung ekspor{" "}
              <strong className="text-white">1 PDF utuh seluruh siswa</strong> (terkelompok per kelas) maupun{" "}
              <strong className="text-white">per-user / siswa pilihan</strong> beserta kolom masukan dari guru.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row flex-wrap gap-3 shrink-0">
            {selectedIds.length > 0 && (
              <button
                type="button"
                onClick={handleExportSelected}
                disabled={exportingMode !== null}
                className="px-5 py-3 bg-amber-400 hover:bg-amber-500 text-gray-900 font-extrabold text-sm rounded-2xl shadow-lg flex items-center justify-center gap-2 transition-all cursor-pointer disabled:opacity-60"
              >
                {exportingMode === "selected" ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Download className="w-4 h-4" />
                )}
                <span>Export Terpilih ({selectedIds.length} Siswa)</span>
              </button>
            )}

            <button
              type="button"
              onClick={handleExportAll}
              disabled={exportingMode !== null || filteredStudents.length === 0}
              className="px-5 py-3 bg-white text-indigo-900 hover:bg-indigo-50 font-extrabold text-sm rounded-2xl shadow-lg flex items-center justify-center gap-2 transition-all cursor-pointer disabled:opacity-60"
            >
              {exportingMode === "all" ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <FileText className="w-4 h-4 text-indigo-600" />
              )}
              <span>
                Generate Semua Raport ({filteredStudents.length} Siswa)
              </span>
            </button>
          </div>
        </div>
      </div>

      {/* Info Stats & Grade Scale */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="bg-white p-4 rounded-2xl border border-gray-100 shadow-sm flex items-center gap-4">
          <div className="w-11 h-11 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0">
            <BookOpen className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-bold text-gray-400 uppercase tracking-wider">
              Pembagi Nilai Akhir LMS
            </p>
            <p className="text-lg font-black text-gray-900">
              {quizResources.length} Quiz Aktif di LMS
            </p>
            <p className="text-xs text-gray-500">
              Skor akhir = Total nilai terbaik ÷ {quizResources.length || 1} quiz
            </p>
          </div>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-gray-100 shadow-sm flex items-center gap-4">
          <div className="w-11 h-11 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center shrink-0">
            <MessageSquarePlus className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-bold text-gray-400 uppercase tracking-wider">
              Status Masukan Guru
            </p>
            <p className="text-lg font-black text-gray-900">
              {filledNotesCount} / {filteredStudents.length} Siswa Terisi
            </p>
            <p className="text-xs text-gray-500">
              Dapat diisi langsung oleh Guru Kelas atau Admin
            </p>
          </div>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-gray-100 shadow-sm flex flex-col justify-center">
          <p className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">
            Rentang Predikat Raport
          </p>
          <div className="flex flex-wrap gap-1.5 text-xs font-bold">
            <span className="px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-700 border border-emerald-200">
              A: 90–100
            </span>
            <span className="px-2.5 py-1 rounded-lg bg-blue-50 text-blue-700 border border-blue-200">
              B: 70–89
            </span>
            <span className="px-2.5 py-1 rounded-lg bg-amber-50 text-amber-700 border border-amber-200">
              C: 60–69
            </span>
            <span className="px-2.5 py-1 rounded-lg bg-rose-50 text-rose-700 border border-rose-200">
              D: 0–59
            </span>
          </div>
        </div>
      </div>

      {/* Print Settings Toggle + Filter Bar */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-2">
            {!lockedClassGroup && (
              <div className="flex items-center gap-1.5 bg-gray-100 p-1 rounded-xl">
                {[
                  { id: "ALL", label: "Semua Kelas" },
                  { id: "A", label: "Kelas 6A" },
                  { id: "B", label: "Kelas 6B" },
                  { id: "C", label: "Kelas 6C" },
                ].map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setClassFilter(tab.id)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                      classFilter === tab.id
                        ? "bg-indigo-600 text-white shadow-sm"
                        : "text-gray-600 hover:bg-white"
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            )}

            <select
              value={noteFilter}
              onChange={(e) => setNoteFilter(e.target.value as "ALL" | "FILLED" | "EMPTY")}
              className="px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl text-xs font-bold text-gray-700 outline-none focus:ring-2 focus:ring-indigo-500 cursor-pointer"
            >
              <option value="ALL">Semua Catatan</option>
              <option value="FILLED">Sudah Ada Masukan</option>
              <option value="EMPTY">Belum Ada Masukan</option>
            </select>

            <button
              type="button"
              onClick={() => setShowSettings((prev) => !prev)}
              className={`px-3 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 border transition-colors cursor-pointer ${
                showSettings
                  ? "bg-indigo-50 border-indigo-200 text-indigo-700"
                  : "bg-gray-50 border-gray-200 text-gray-700 hover:bg-gray-100"
              }`}
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
              <span>Pengaturan Kop & Semester</span>
            </button>
          </div>

          <div className="relative w-full md:w-72">
            <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari nama atau NIS siswa..."
              className="w-full pl-9 pr-4 py-2 bg-gray-50 border border-gray-200 rounded-xl text-sm font-medium focus:bg-white focus:ring-2 focus:ring-indigo-500 outline-none"
            />
          </div>
        </div>

        {showSettings && (
          <div className="pt-4 border-t border-gray-100 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 animate-in fade-in duration-200">
            <div>
              <label className="block text-[11px] font-bold text-gray-500 uppercase mb-1">
                Semester
              </label>
              <input
                type="text"
                value={semester}
                onChange={(e) => setSemester(e.target.value)}
                className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl text-sm font-semibold"
                placeholder="Semester Ganjil"
              />
            </div>
            <div>
              <label className="block text-[11px] font-bold text-gray-500 uppercase mb-1">
                Tahun Ajaran
              </label>
              <input
                type="text"
                value={academicYear}
                onChange={(e) => setAcademicYear(e.target.value)}
                className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl text-sm font-semibold"
                placeholder="2026/2027"
              />
            </div>
            <div>
              <label className="block text-[11px] font-bold text-gray-500 uppercase mb-1">
                Kota Cetak
              </label>
              <input
                type="text"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl text-sm font-semibold"
                placeholder="Bandung"
              />
            </div>
            <div>
              <label className="block text-[11px] font-bold text-gray-500 uppercase mb-1">
                Jabatan Penandatangan (Opsional)
              </label>
              <input
                type="text"
                value={customSignerTitle}
                onChange={(e) => setCustomSignerTitle(e.target.value)}
                className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl text-sm font-semibold"
                placeholder="Otomatis Wali Kelas 6X"
              />
            </div>
            <div>
              <label className="block text-[11px] font-bold text-gray-500 uppercase mb-1">
                Nama Penandatangan (Opsional)
              </label>
              <input
                type="text"
                value={customSignerName}
                onChange={(e) => setCustomSignerName(e.target.value)}
                className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl text-sm font-semibold"
                placeholder="Otomatis Wali Kelas masing-masing"
              />
            </div>
          </div>
        )}
      </div>

      {/* Students Report Table */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[920px]">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-100 text-xs font-extrabold uppercase tracking-wider text-gray-500">
                <th className="py-3.5 px-4 w-12 text-center">
                  <input
                    type="checkbox"
                    checked={allFilteredSelected}
                    onChange={toggleSelectAll}
                    title="Pilih Semua"
                    className="w-4 h-4 rounded border-gray-300 text-indigo-600 focus:ring-indigo-500 cursor-pointer"
                  />
                </th>
                <th className="py-3.5 px-4">Siswa & Kelas</th>
                <th className="py-3.5 px-4">Rincian Nilai Quiz LMS</th>
                <th className="py-3.5 px-4 text-center">Nilai Akhir & Predikat</th>
                <th className="py-3.5 px-4">Masukan Guru</th>
                <th className="py-3.5 px-4 text-right">Cetak Rapor</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 text-sm">
              {filteredStudents.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-gray-500 font-medium">
                    <Users className="w-10 h-10 text-gray-300 mx-auto mb-2" />
                    Tidak ada data siswa yang ditemukan.
                  </td>
                </tr>
              ) : (
                filteredStudents.map((student) => {
                  const summary = buildStudentRaportSummary(student, quizResources);
                  const noteText = student.reportNote?.note?.trim() || "";
                  const badgeStyle = GRADE_BADGE_CLASSES[summary.finalPredicate.grade];

                  return (
                    <tr key={student.id} className="hover:bg-gray-50/70 transition-colors">
                      <td className="py-4 px-4 text-center">
                        <input
                          type="checkbox"
                          checked={selectedIds.includes(student.id)}
                          onChange={() => toggleSelectOne(student.id)}
                          className="w-4 h-4 rounded border-gray-300 text-indigo-600 focus:ring-indigo-500 cursor-pointer"
                        />
                      </td>

                      <td className="py-4 px-4">
                        <div className="font-bold text-gray-900">{student.name}</div>
                        <div className="flex items-center gap-2 mt-1">
                          <span className="text-xs font-mono text-gray-500 bg-gray-100 px-2 py-0.5 rounded">
                            {student.studentCode}
                          </span>
                          <span className="text-xs font-extrabold text-indigo-700 bg-indigo-50 px-2 py-0.5 rounded border border-indigo-100">
                            Kelas 6{student.classGroup || "A"}
                          </span>
                        </div>
                      </td>

                      <td className="py-4 px-4 max-w-xs">
                        {summary.rows.length === 0 ? (
                          <span className="text-xs text-gray-400 italic">
                            Belum ada Quiz di LMS
                          </span>
                        ) : (
                          <div className="space-y-1.5">
                            <div className="flex flex-wrap gap-1.5">
                              {summary.rows.map((r) => (
                                <span
                                  key={r.resourceId}
                                  title={`${r.subjectName}: ${
                                    r.bestScore !== null ? r.bestScore : "Belum mengerjakan"
                                  }`}
                                  className={`text-xs font-bold px-2 py-0.5 rounded-md border ${
                                    GRADE_BADGE_CLASSES[r.predicate.grade]
                                  }`}
                                >
                                  {r.subjectName.slice(0, 14)}
                                  {r.subjectName.length > 14 ? "…" : ""}:{" "}
                                  {r.bestScore !== null ? r.bestScore : "-"}
                                </span>
                              ))}
                            </div>
                            <div className="text-[11px] font-semibold text-gray-500">
                              Selesai {summary.completedQuizzes} dari {summary.totalQuizzes} Quiz
                            </div>
                          </div>
                        )}
                      </td>

                      <td className="py-4 px-4 text-center">
                        <div className="inline-flex flex-col items-center gap-1">
                          <div className="flex items-center gap-1.5">
                            <span className="text-lg font-black text-gray-900">
                              {summary.finalAverageScore !== null
                                ? summary.finalAverageScore
                                : "-"}
                            </span>
                            <span
                              className={`text-xs font-black px-2 py-0.5 rounded-md border ${badgeStyle}`}
                            >
                              {summary.finalPredicate.grade}
                            </span>
                          </div>
                          <span className="text-[11px] font-semibold text-gray-500">
                            {summary.finalPredicate.label}
                          </span>
                        </div>
                      </td>

                      <td className="py-4 px-4 max-w-xs">
                        {noteText ? (
                          <div className="space-y-1">
                            <p className="text-xs text-gray-700 line-clamp-2 italic">
                              &ldquo;{noteText}&rdquo;
                            </p>
                            <button
                              type="button"
                              onClick={() => openNoteModal(student)}
                              className="text-xs font-bold text-indigo-600 hover:text-indigo-800 inline-flex items-center gap-1 cursor-pointer"
                            >
                              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
                              Edit Masukan & Detail
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => openNoteModal(student)}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-700 border border-amber-200 text-xs font-bold transition-colors cursor-pointer"
                          >
                            <MessageSquarePlus className="w-3.5 h-3.5" />
                            Input Masukan Guru
                          </button>
                        )}
                      </td>

                      <td className="py-4 px-4 text-right">
                        <button
                          type="button"
                          onClick={() => handleExportSingle(student)}
                          disabled={exportingMode !== null}
                          className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs rounded-xl shadow-sm transition-all cursor-pointer disabled:opacity-60"
                        >
                          {exportingMode === student.id ? (
                            <Loader2 className="w-3.5 h-3.5 animate-spin" />
                          ) : (
                            <Download className="w-3.5 h-3.5" />
                          )}
                          <span>Unduh PDF</span>
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal Detail Raport Siswa & Editor Masukan Guru */}
      {editingStudent && editingSummary && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-gray-900/60 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-white rounded-3xl shadow-2xl w-full max-w-3xl max-h-[90vh] overflow-hidden flex flex-col border border-gray-100 animate-in zoom-in-95 duration-200">
            {/* Modal Header */}
            <div className="px-6 py-5 bg-gradient-to-r from-indigo-600 to-violet-600 text-white flex items-center justify-between shrink-0">
              <div>
                <h3 className="text-lg font-black">
                  Detail Nilai & Masukan Guru — {editingStudent.name}
                </h3>
                <p className="text-xs text-indigo-100 font-medium">
                  NIS: {editingStudent.studentCode} • Kelas 6{editingStudent.classGroup || "A"} •
                  Nilai Akhir:{" "}
                  <strong className="text-white">
                    {editingSummary.finalAverageScore ?? "-"} ({editingSummary.finalPredicate.grade})
                  </strong>
                </p>
              </div>
              <button
                type="button"
                onClick={closeNoteModal}
                className="p-1.5 text-white/80 hover:text-white hover:bg-white/10 rounded-xl transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-6 overflow-y-auto space-y-6 custom-scrollbar">
              {/* Preview Table per Subject/Quiz */}
              <div>
                <h4 className="text-sm font-extrabold text-gray-800 mb-3 flex items-center gap-2">
                  <Award className="w-4 h-4 text-indigo-600" />
                  Rincian Nilai Mata Pelajaran / Quiz LMS
                </h4>

                <div className="border border-gray-200 rounded-2xl overflow-hidden">
                  <table className="w-full text-left text-xs border-collapse">
                    <thead>
                      <tr className="bg-gray-50 border-b border-gray-200 text-gray-600 font-bold">
                        <th className="py-2.5 px-3">Mata Pelajaran / Quiz</th>
                        <th className="py-2.5 px-3 text-center">Nilai Terbaik</th>
                        <th className="py-2.5 px-3 text-center">Predikat</th>
                        <th className="py-2.5 px-3">Keterangan</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                      {editingSummary.rows.length === 0 ? (
                        <tr>
                          <td colSpan={4} className="py-6 text-center text-gray-400">
                            Belum ada Quiz aktif pada LMS.
                          </td>
                        </tr>
                      ) : (
                        editingSummary.rows.map((r) => (
                          <tr key={r.resourceId}>
                            <td className="py-2.5 px-3">
                              <div className="font-bold text-gray-900">{r.subjectName}</div>
                              {r.subjectName !== r.quizTitle && (
                                <div className="text-[11px] text-gray-500">{r.quizTitle}</div>
                              )}
                            </td>
                            <td className="py-2.5 px-3 text-center font-black text-sm text-gray-900">
                              {r.bestScore !== null ? r.bestScore : "-"}
                            </td>
                            <td className="py-2.5 px-3 text-center">
                              <span
                                className={`inline-block px-2 py-0.5 rounded font-black border ${
                                  GRADE_BADGE_CLASSES[r.predicate.grade]
                                }`}
                              >
                                {r.predicate.grade}
                              </span>
                            </td>
                            <td className="py-2.5 px-3 text-gray-600">
                              {r.predicate.description}
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>

                <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-xs text-gray-500 bg-gray-50 px-3 py-2 rounded-xl border border-gray-100">
                  <span>
                    Total Skor Gabungan:{" "}
                    <strong className="text-gray-800">
                      {editingSummary.totalScoreSum} / {editingSummary.maxPossibleSum}
                    </strong>{" "}
                    ({editingSummary.completedQuizzes}/{editingSummary.totalQuizzes} Quiz)
                  </span>
                  <span>
                    Kehadiran:{" "}
                    <strong className="text-gray-800">
                      {editingSummary.attendanceSummary.hadir} Hadir,{" "}
                      {editingSummary.attendanceSummary.izin} Izin,{" "}
                      {editingSummary.attendanceSummary.alpha} Alpha
                    </strong>
                  </span>
                </div>
              </div>

              {/* Teacher Comment / Input Editor */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <label className="text-sm font-extrabold text-gray-800 flex items-center gap-2">
                    <MessageSquarePlus className="w-4 h-4 text-amber-500" />
                    Kolom Masukan dari Guru untuk Orang Tua & Ananda
                  </label>
                  <span className="text-xs font-semibold text-gray-400">
                    {noteDraft.length} / 1200 karakter
                  </span>
                </div>

                <textarea
                  value={noteDraft}
                  onChange={(e) => setNoteDraft(e.target.value.slice(0, 1200))}
                  rows={4}
                  placeholder="Tuliskan apresiasi, evaluasi perkembangan belajar, dan saran perbaikan untuk orang tua / wali murid..."
                  className="w-full p-4 bg-amber-50/40 border-2 border-amber-200 rounded-2xl text-sm text-gray-800 focus:bg-white focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 outline-none transition-all"
                />

                {/* Quick Templates */}
                <div className="space-y-1.5">
                  <p className="text-[11px] font-bold text-gray-400 uppercase flex items-center gap-1">
                    <Sparkles className="w-3.5 h-3.5 text-amber-500" /> Template Cepat Catatan Guru:
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {QUICK_NOTE_TEMPLATES.map((tpl, idx) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => setNoteDraft(tpl)}
                        className="text-left text-[11px] font-semibold px-2.5 py-1.5 rounded-lg bg-gray-100 hover:bg-indigo-50 hover:text-indigo-700 text-gray-600 transition-colors cursor-pointer"
                      >
                        Template {idx + 1}: {tpl.slice(0, 42)}…
                      </button>
                    ))}
                  </div>
                </div>

                {editingStudent.reportNote?.authorName && (
                  <p className="text-xs text-gray-400 flex items-center gap-1.5">
                    <AlertCircle className="w-3.5 h-3.5" />
                    Terakhir diperbarui oleh:{" "}
                    <strong>{editingStudent.reportNote.authorName}</strong>
                  </p>
                )}
              </div>
            </div>

            {/* Modal Footer */}
            <div className="px-6 py-4 bg-gray-50 border-t border-gray-100 flex flex-col sm:flex-row items-center justify-end gap-3 shrink-0">
              <button
                type="button"
                onClick={closeNoteModal}
                className="w-full sm:w-auto px-4 py-2.5 rounded-xl bg-white border border-gray-200 text-gray-700 font-bold text-sm hover:bg-gray-100 transition-colors cursor-pointer"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={() => handleSaveNote(false)}
                disabled={savingNote}
                className="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-white font-bold text-sm flex items-center justify-center gap-2 shadow-sm transition-all cursor-pointer disabled:opacity-60"
              >
                {savingNote ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Save className="w-4 h-4" />
                )}
                <span>Simpan Masukan</span>
              </button>
              <button
                type="button"
                onClick={() => handleSaveNote(true)}
                disabled={savingNote}
                className="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-sm flex items-center justify-center gap-2 shadow-md transition-all cursor-pointer disabled:opacity-60"
              >
                {savingNote ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Download className="w-4 h-4" />
                )}
                <span>Simpan & Cetak PDF</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
