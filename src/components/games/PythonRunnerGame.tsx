"use client";

import { useState, useEffect, useRef } from "react";
import { 
  PYTHON_RUNNER_LEVELS, 
  PYTHON_TUTORIALS, 
  PythonLevel, 
  PythonTutorialSection 
} from "@/lib/gamesData";
import { 
  Terminal, 
  Play, 
  RotateCcw, 
  Star, 
  Sparkles, 
  ChevronLeft, 
  CheckCircle2, 
  AlertTriangle, 
  BookOpen, 
  Lightbulb, 
  ArrowRight, 
  Bot, 
  Cpu, 
  Zap,
  HelpCircle,
  Copy,
  X
} from "lucide-react";
import toast from "react-hot-toast";
import { saveStudentGameProgress } from "@/app/actions/studentGames";

interface PythonRunnerGameProps {
  onBackToLibrary: () => void;
  savedLevelsProgress?: {
    [level: number]: {
      stars: number;
      score: number;
    };
  };
}

export default function PythonRunnerGame({
  onBackToLibrary,
  savedLevelsProgress = {},
}: PythonRunnerGameProps) {
  const [currentLevelIdx, setCurrentLevelIdx] = useState(0);
  const currentLevel: PythonLevel = PYTHON_RUNNER_LEVELS[currentLevelIdx];

  const [code, setCode] = useState("");
  const [terminalLogs, setTerminalLogs] = useState<Array<{ type: "input" | "output" | "error" | "ai" | "success"; text: string }>>([]);
  const [isEvaluating, setIsEvaluating] = useState(false);
  const [levelStatus, setLevelStatus] = useState<"IDLE" | "SUCCESS" | "ERROR">("IDLE");
  const [errorMessage, setErrorMessage] = useState("");
  const [showHint, setShowHint] = useState(false);
  const [showTutorialModal, setShowTutorialModal] = useState(false);
  const [activeTutorialTab, setActiveTutorialTab] = useState(0);
  const [showVictoryModal, setShowVictoryModal] = useState(false);
  const [attempts, setAttempts] = useState(0);

  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const terminalEndRef = useRef<HTMLDivElement>(null);

  // Auto-scroll terminal
  useEffect(() => {
    terminalEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [terminalLogs]);

  // Reset state when level changes
  useEffect(() => {
    setCode("");
    setLevelStatus("IDLE");
    setErrorMessage("");
    setShowHint(false);
    setShowVictoryModal(false);
    setAttempts(0);
    setTerminalLogs([
      { type: "output", text: "Python 3.12 (Virtual Mini Console - SDN 231 Sukaasih)" },
      { type: "output", text: `Memuat ${currentLevel.title}...` },
      { type: "ai", text: `💡 Misi: ${currentLevel.missionPrompt}` },
    ]);
  }, [currentLevelIdx, currentLevel.title, currentLevel.missionPrompt]);

  // Insert helper text into textarea at current cursor position
  const handleInsertHelper = (snippet: string) => {
    const textarea = textareaRef.current;
    if (!textarea) {
      setCode((prev) => prev + snippet);
      return;
    }

    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const newCode = code.substring(0, start) + snippet + code.substring(end);
    setCode(newCode);

    setTimeout(() => {
      textarea.focus();
      const newCursor = start + snippet.length;
      textarea.setSelectionRange(newCursor, newCursor);
    }, 50);
  };

  // Validasi Sintaks Python yang fleksibel & edukatif untuk anak SD
  const evaluatePythonCode = (userCode: string, levelNum: number): { isValid: boolean; output: string; error?: string } => {
    const raw = userCode.trim();
    if (!raw) {
      return { isValid: false, output: "", error: "Kotak kodemu masih kosong. Ketikkan perintah koding terlebih dahulu ya!" };
    }

    // Normalisasi tanda petik tunggal ke ganda untuk pengecekan mudah
    const normalized = raw.replace(/'/g, '"');

    switch (levelNum) {
      case 1: {
        // Target: print("Selamat Pagi")
        // Izinkan variasi spasi dan huruf
        const regex = /^print\s*\(\s*"selamat pagi"\s*\)$/i;
        if (regex.test(normalized)) {
          return { isValid: true, output: "Selamat Pagi" };
        }
        if (!normalized.startsWith("print")) {
          return { isValid: false, output: "", error: "Gunakan perintah print(...) untuk membuat komputer menampilkan teks ke layar." };
        }
        if (!normalized.includes("(") || !normalized.includes(")")) {
          return { isValid: false, output: "", error: "Jangan lupa tanda kurung buka '(' dan kurung tutup ')' setelah print." };
        }
        if (!normalized.includes('"')) {
          return { isValid: false, output: "", error: "Teks 'Selamat Pagi' harus diapit tanda petik, contoh: print(\"Selamat Pagi\")" };
        }
        return { isValid: false, output: "", error: "Pastikan teks yang kamu ketik tepat berbunyi \"Selamat Pagi\"." };
      }

      case 2: {
        // Target: nama = "Budi"
        // Izinkan nama apapun atau format nama = "..."
        const regex = /^nama\s*=\s*"\s*([a-zA-Z0-9_ ]+)\s*"$/i;
        const match = normalized.match(regex);
        if (match) {
          const val = match[1];
          return { isValid: true, output: `nama = '${val}' (Tersimpan aman di Memori RAM Komputer)` };
        }
        if (!normalized.startsWith("nama")) {
          return { isValid: false, output: "", error: "Nama wadah variabel harus 'nama', contoh: nama = \"Budi\"" };
        }
        if (!normalized.includes("=")) {
          return { isValid: false, output: "", error: "Gunakan tanda sama dengan (=) untuk memasukkan data ke variabel." };
        }
        if (!normalized.includes('"')) {
          return { isValid: false, output: "", error: "Teks nama harus diapit tanda petik dua, contoh: \"Budi\"" };
        }
        return { isValid: false, output: "", error: "Format penulisan: nama = \"Budi\"" };
      }

      case 3: {
        // Target: print(5 + 5) atau print(10)
        const regexCalc = /^print\s*\(\s*5\s*\+\s*5\s*\)$/;
        const regexDirect = /^print\s*\(\s*10\s*\)$/;
        if (regexCalc.test(normalized) || regexDirect.test(normalized)) {
          return { isValid: true, output: "10" };
        }
        if (normalized.includes('"5 + 5"') || normalized.includes('"10"')) {
          return { isValid: false, output: "", error: "Ingat! Khusus perhitungan angka, tidak boleh pakai tanda petik agar komputer menghitung nilainya." };
        }
        if (!normalized.startsWith("print")) {
          return { isValid: false, output: "", error: "Gunakan perintah print(...) untuk menampilkan hasil penjumlahan 5 + 5." };
        }
        return { isValid: false, output: "", error: "Tuliskan penjumlahan di dalam kurung: print(5 + 5)" };
      }

      case 4: {
        // Target: data = ["kucing", "anjing"] atau hewan = ["kucing", "anjing"]
        const cleaned = normalized.replace(/\s+/g, " ");
        const regex = /^(data|hewan)\s*=\s*\[\s*"kucing"\s*,\s*"anjing"\s*\]$/i;
        if (regex.test(cleaned)) {
          return { isValid: true, output: "['kucing', 'anjing'] (Dataset AI: 2 Sampel Siap Dilatih)" };
        }
        if (!cleaned.includes("[") || !cleaned.includes("]")) {
          return { isValid: false, output: "", error: "List Python harus menggunakan kurung siku [ dan ], contoh: data = [ ... ]" };
        }
        if (!cleaned.includes(",")) {
          return { isValid: false, output: "", error: "Pisahkan objek 'kucing' dan 'anjing' dengan tanda koma (,)" };
        }
        return { isValid: false, output: "", error: "Format pembuatan list dataset: data = [\"kucing\", \"anjing\"]" };
      }

      case 5: {
        // Target: if lampu == "merah": print("berhenti")
        // Izinkan satu baris atau dua baris
        const singleLine = normalized.replace(/\r?\n\s*/g, " ").replace(/\s+/g, " ");
        const regex = /^if\s+lampu\s*==\s*"merah"\s*:\s*print\s*\(\s*"berhenti"\s*\)$/i;
        if (regex.test(singleLine)) {
          return { isValid: true, output: "Lampu Merah Terdeteksi -> berhenti 🛑 (Rem Darurat Otomatis Aktif!)" };
        }
        if (!singleLine.startsWith("if")) {
          return { isValid: false, output: "", error: "Gunakan kata kunci 'if' di awal untuk membuat kondisi logika cerdas." };
        }
        if (!singleLine.includes("==")) {
          return { isValid: false, output: "", error: "Dalam Python, untuk memeriksa apakah lampu sama dengan merah, gunakan tanda '==' ganda." };
        }
        if (!singleLine.includes(":")) {
          return { isValid: false, output: "", error: "Jangan lupa tanda titik dua (:) di akhir kondisi 'if lampu == \"merah\":'" };
        }
        if (!singleLine.includes("print")) {
          return { isValid: false, output: "", error: "Tuliskan aksi perintah print(\"berhenti\") setelah titik dua." };
        }
        return { isValid: false, output: "", error: "Format keputusan AI: if lampu == \"merah\": print(\"berhenti\")" };
      }

      default:
        return { isValid: false, output: "", error: "Level tidak valid." };
    }
  };

  // Eksekusi & Cek Jawaban
  const handleRunCode = async () => {
    if (isEvaluating) return;
    setIsEvaluating(true);
    setAttempts((prev) => prev + 1);

    // Tambahkan log input ke virtual terminal
    setTerminalLogs((prev) => [
      ...prev,
      { type: "input", text: `>>> ${code || "(kosong)"}` },
    ]);

    setTimeout(async () => {
      const result = evaluatePythonCode(code, currentLevel.levelNumber);

      if (result.isValid) {
        setLevelStatus("SUCCESS");
        setErrorMessage("");
        setTerminalLogs((prev) => [
          ...prev,
          { type: "output", text: result.output },
          { type: "success", text: currentLevel.terminalSuccessMessage },
          { type: "ai", text: `🤖 Kaitan Machine Learning: ${currentLevel.aiConnection}` },
        ]);

        // Kalkulasi bintang: 3 bintang jika <= 2 percobaan, 2 bintang jika <= 4 percobaan, 1 bintang jika > 4
        const calculatedStars = attempts <= 1 ? 3 : attempts <= 3 ? 2 : 1;
        const calculatedScore = calculatedStars * 30 + 10;

        try {
          await saveStudentGameProgress({
            gameKey: "python-runner",
            level: currentLevel.levelNumber,
            stars: calculatedStars,
            score: calculatedScore,
          });
        } catch (err) {
          console.error("Save progress error:", err);
        }

        toast.success("Hebat! Kode Python kamu berjalan sempurna!", { icon: "✨" });
        setShowVictoryModal(true);
      } else {
        setLevelStatus("ERROR");
        const err = result.error || "Ada kesalahan pada kodemu. Coba periksa kembali.";
        setErrorMessage(err);
        setTerminalLogs((prev) => [
          ...prev,
          { type: "error", text: `SyntaxWarning / Traceback: ${err}` },
        ]);
        toast.error("Kode belum tepat. Coba periksa petunjuk!", { icon: "💡" });
      }

      setIsEvaluating(false);
    }, 600);
  };

  const handleNextLevel = () => {
    setShowVictoryModal(false);
    if (currentLevelIdx < PYTHON_RUNNER_LEVELS.length - 1) {
      setCurrentLevelIdx((prev) => prev + 1);
    } else {
      toast.success("Luar biasa! Kamu telah menuntaskan semua misi Python Syntax Runner!", { icon: "🎓" });
      onBackToLibrary();
    }
  };

  return (
    <div className="flex-1 max-w-6xl w-full mx-auto p-3 sm:p-4 md:p-6 flex flex-col gap-5">
      {/* Top Bar Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-slate-800/80 backdrop-blur-md p-4 rounded-2xl border border-slate-700/80 shadow-lg">
        <div className="flex items-center gap-3">
          <button
            onClick={onBackToLibrary}
            className="p-2 bg-slate-700/60 hover:bg-slate-700 rounded-xl text-slate-300 hover:text-white transition-colors flex items-center gap-1.5 text-xs font-bold"
          >
            <ChevronLeft className="w-4 h-4" />
            Library
          </button>

          <div>
            <h2 className="text-lg sm:text-xl font-black text-white">
              Python Syntax Runner
            </h2>
            <p className="text-xs text-slate-400">
              Lab Koding Dasar Python & Fondasi Kecerdasan Buatan (AI)
            </p>
          </div>
        </div>

        {/* Tutorial Button & Level Tabs */}
        <div className="flex items-center gap-2 flex-wrap">
          <button
            onClick={() => setShowTutorialModal(true)}
            className="px-3 py-2 rounded-xl bg-gradient-to-r from-teal-500/20 to-emerald-500/20 hover:from-teal-500/30 hover:to-emerald-500/30 text-teal-300 font-bold text-xs flex items-center gap-1.5 border border-teal-500/30 transition-all shadow-sm"
          >
            <BookOpen className="w-4 h-4 text-teal-400" />
            <span>Tutorial & Konsep AI</span>
          </button>

          <div className="flex items-center gap-1 p-1 bg-slate-900/80 rounded-xl border border-slate-700/60">
            {PYTHON_RUNNER_LEVELS.map((lvl, idx) => {
              const saved = savedLevelsProgress[lvl.levelNumber];
              const isCurrent = idx === currentLevelIdx;
              return (
                <button
                  key={lvl.levelNumber}
                  onClick={() => setCurrentLevelIdx(idx)}
                  className={`w-7 h-7 sm:w-8 sm:h-8 rounded-lg text-xs font-bold transition-all flex items-center justify-center relative ${
                    isCurrent
                      ? "bg-gradient-to-r from-emerald-500 to-teal-500 text-white shadow-md scale-105"
                      : saved
                      ? "bg-slate-800 text-emerald-400 hover:bg-slate-700"
                      : "bg-slate-800 text-slate-400 hover:bg-slate-700"
                  }`}
                >
                  {lvl.levelNumber}
                  {saved && saved.stars > 0 && (
                    <span className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-amber-400 rounded-full" />
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Main Game Grid: Left Editor & Right Terminal */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Left Column: Mission & Code Editor (7 cols) */}
        <div className="lg:col-span-7 flex flex-col gap-4">
          {/* Mission Card */}
          <div className="bg-slate-800/90 border border-slate-700 rounded-2xl p-4 sm:p-5 shadow-xl relative overflow-hidden">
            <div className="flex items-start justify-between gap-3">
              <div>
                <span className="inline-block px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 text-xs font-bold border border-emerald-500/30 mb-2">
                  {currentLevel.conceptBadge}
                </span>
                <h3 className="text-base sm:text-lg font-bold text-white flex items-center gap-2">
                  <span>{currentLevel.title}</span>
                </h3>
              </div>

              <button
                onClick={() => setShowHint(!showHint)}
                className={`p-2 rounded-xl text-xs font-semibold flex items-center gap-1 transition-colors ${
                  showHint ? "bg-amber-500/20 text-amber-300 border border-amber-500/40" : "bg-slate-700/60 text-slate-300 hover:text-white"
                }`}
              >
                <Lightbulb className="w-4 h-4 text-amber-400" />
                <span className="hidden sm:inline">Petunjuk</span>
              </button>
            </div>

            <div className="mt-3 bg-slate-900/60 p-3.5 rounded-xl border border-slate-700/50">
              <p className="text-sm font-semibold text-slate-200">
                🎯 {currentLevel.missionPrompt}
              </p>
              <p className="text-xs text-slate-400 mt-1 leading-relaxed">
                {currentLevel.explanation}
              </p>
            </div>

            {/* Hint Box (Collapsible) */}
            {showHint && (
              <div className="mt-3 p-3 bg-amber-950/40 border border-amber-500/30 rounded-xl text-xs text-amber-200 animate-in fade-in duration-200">
                <div className="font-bold mb-1 flex items-center gap-1.5">
                  <Lightbulb className="w-3.5 h-3.5 text-amber-400" />
                  Tips Bantuan:
                </div>
                <ul className="list-disc list-inside space-y-1 text-amber-300/90">
                  {currentLevel.hints.map((h, i) => (
                    <li key={i}>{h}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          {/* Code Editor Window */}
          <div className="bg-slate-950 border border-slate-800 rounded-2xl overflow-hidden shadow-2xl flex flex-col">
            {/* Editor Top Bar */}
            <div className="bg-slate-900 px-4 py-2.5 border-b border-slate-800 flex items-center justify-between text-xs text-slate-400">
              <div className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-full bg-rose-500/80 inline-block" />
                <span className="w-3 h-3 rounded-full bg-amber-500/80 inline-block" />
                <span className="w-3 h-3 rounded-full bg-emerald-500/80 inline-block" />
                <span className="ml-2 font-mono text-slate-300 flex items-center gap-1">
                  📄 main.py
                </span>
              </div>
              <span className="text-[11px] text-slate-500 font-mono">Python 3.12</span>
            </div>

            {/* Textarea Area */}
            <div className="relative p-3 sm:p-4 bg-slate-950">
              <textarea
                ref={textareaRef}
                value={code}
                onChange={(e) => setCode(e.target.value)}
                placeholder="# Ketik kodemu di sini..."
                rows={4}
                className="w-full bg-transparent text-emerald-400 font-mono text-sm sm:text-base outline-none resize-none placeholder:text-slate-600 leading-relaxed tracking-wide"
                spellCheck={false}
              />
            </div>

            {/* Quick Insert Keyboard Row (Super Mobile-Friendly!) */}
            <div className="bg-slate-900/90 px-3 py-2.5 border-t border-slate-800/80 flex flex-col gap-2">
              <div className="text-[11px] text-slate-400 font-medium flex items-center gap-1.5">
                <Zap className="w-3.5 h-3.5 text-teal-400" />
                <span>Tombol Cepat (Bantu Ketik di HP):</span>
              </div>
              <div className="flex items-center gap-1.5 flex-wrap overflow-x-auto pb-1 scrollbar-none">
                {currentLevel.helperButtons.map((btn, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => handleInsertHelper(btn)}
                    className="px-2.5 py-1 bg-slate-800 hover:bg-slate-700 active:bg-slate-600 text-teal-300 hover:text-white rounded-lg text-xs font-mono font-semibold border border-slate-700 transition-all shrink-0 active:scale-95"
                  >
                    + {btn}
                  </button>
                ))}
                <button
                  type="button"
                  onClick={() => handleInsertHelper('""')}
                  className="px-2 py-1 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg text-xs font-mono border border-slate-700 shrink-0"
                >
                  &quot;&quot;
                </button>
                <button
                  type="button"
                  onClick={() => handleInsertHelper('()')}
                  className="px-2 py-1 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg text-xs font-mono border border-slate-700 shrink-0"
                >
                  ()
                </button>
                <button
                  type="button"
                  onClick={() => handleInsertHelper('[]')}
                  className="px-2 py-1 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg text-xs font-mono border border-slate-700 shrink-0"
                >
                  []
                </button>
                <button
                  type="button"
                  onClick={() => handleInsertHelper('=')}
                  className="px-2 py-1 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg text-xs font-mono border border-slate-700 shrink-0"
                >
                  =
                </button>
              </div>
            </div>

            {/* Actions Bar */}
            <div className="bg-slate-900 px-4 py-3 border-t border-slate-800 flex items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => setCode("")}
                className="px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white text-xs font-semibold flex items-center gap-1.5 transition-colors"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Hapus</span>
              </button>

              <button
                type="button"
                onClick={handleRunCode}
                disabled={isEvaluating}
                className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-emerald-500 via-teal-500 to-cyan-500 hover:brightness-110 active:scale-95 text-white font-bold text-xs sm:text-sm flex items-center gap-2 shadow-lg shadow-teal-500/20 transition-all disabled:opacity-50"
              >
                {isEvaluating ? (
                  <>
                    <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    <span>Mengecek Kode...</span>
                  </>
                ) : (
                  <>
                    <Play className="w-4 h-4 fill-white" />
                    <span>Jalankan & Cek Jawaban</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>

        {/* Right Column: Virtual Terminal Console (5 cols) */}
        <div className="lg:col-span-5 flex flex-col gap-4">
          <div className="bg-slate-950 border border-slate-800 rounded-2xl overflow-hidden shadow-2xl flex flex-col h-full min-h-[380px] sm:min-h-[460px]">
            {/* Terminal Top Bar */}
            <div className="bg-slate-900 px-4 py-2.5 border-b border-slate-800 flex items-center justify-between text-xs text-slate-400">
              <div className="flex items-center gap-2">
                <Terminal className="w-4 h-4 text-teal-400" />
                <span className="font-mono text-slate-300 font-bold">Virtual Terminal</span>
              </div>
              <span className="text-[11px] text-emerald-400 font-semibold flex items-center gap-1">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                Online
              </span>
            </div>

            {/* Terminal Content Screen */}
            <div className="flex-1 p-4 bg-slate-950 font-mono text-xs sm:text-sm overflow-y-auto max-h-[420px] flex flex-col gap-2.5 select-text">
              {terminalLogs.map((log, idx) => {
                if (log.type === "input") {
                  return (
                    <div key={idx} className="text-cyan-400 font-bold">
                      {log.text}
                    </div>
                  );
                }
                if (log.type === "output") {
                  return (
                    <div key={idx} className="text-slate-300 pl-2 border-l-2 border-slate-700">
                      {log.text}
                    </div>
                  );
                }
                if (log.type === "success") {
                  return (
                    <div key={idx} className="text-emerald-300 bg-emerald-950/40 p-2.5 rounded-lg border border-emerald-500/30">
                      {log.text}
                    </div>
                  );
                }
                if (log.type === "ai") {
                  return (
                    <div key={idx} className="text-teal-300 bg-teal-950/30 p-2.5 rounded-lg border border-teal-500/30 flex items-start gap-2">
                      <Bot className="w-4 h-4 text-teal-400 shrink-0 mt-0.5" />
                      <span>{log.text}</span>
                    </div>
                  );
                }
                if (log.type === "error") {
                  return (
                    <div key={idx} className="text-rose-300 bg-rose-950/40 p-2.5 rounded-lg border border-rose-500/30">
                      {log.text}
                    </div>
                  );
                }
                return null;
              })}
              <div ref={terminalEndRef} />
            </div>

            {/* Machine Learning Insight Footer in Terminal */}
            <div className="bg-slate-900/90 p-3 border-t border-slate-800 text-xs text-slate-400 flex items-center justify-between">
              <span className="flex items-center gap-1.5 text-slate-300">
                <Cpu className="w-3.5 h-3.5 text-teal-400" />
                Modul Python Machine Learning SD
              </span>
              <span className="text-[11px] text-slate-500">
                Tantangan {currentLevel.levelNumber} / 5
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Tutorial & AI Concept Modal */}
      {showTutorialModal && (
        <div className="fixed inset-0 z-[130] bg-gray-950/80 backdrop-blur-sm p-3 sm:p-4 md:p-6 flex items-center justify-center animate-in fade-in duration-200">
          <div className="bg-slate-900 border border-slate-700 rounded-3xl w-full max-w-2xl max-h-[90vh] overflow-hidden shadow-2xl flex flex-col text-white">
            {/* Modal Header */}
            <div className="p-5 sm:p-6 bg-gradient-to-r from-emerald-600 via-teal-600 to-cyan-600 flex items-center justify-between text-white shrink-0">
              <div>
                <h3 className="text-lg sm:text-xl font-black">Panduan Dasar Python & AI</h3>
                <p className="text-xs text-emerald-100">Konsep mudah dimengerti untuk siswa SD</p>
              </div>
              <button
                onClick={() => setShowTutorialModal(false)}
                className="w-8 h-8 rounded-full bg-black/20 hover:bg-black/40 flex items-center justify-center text-white transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Concept Selector Tabs */}
            <div className="flex items-center gap-1 p-2 bg-slate-950 border-b border-slate-800 overflow-x-auto scrollbar-none shrink-0">
              {PYTHON_TUTORIALS.map((tut, idx) => (
                <button
                  key={tut.id}
                  onClick={() => setActiveTutorialTab(idx)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors ${
                    activeTutorialTab === idx
                      ? "bg-teal-500 text-white shadow"
                      : "text-slate-400 hover:text-slate-200 hover:bg-slate-800"
                  }`}
                >
                  {tut.badge}
                </button>
              ))}
            </div>

            {/* Modal Body: Active Tutorial Details */}
            <div className="p-5 sm:p-6 overflow-y-auto space-y-4 text-slate-200 text-xs sm:text-sm">
              {(() => {
                const tut = PYTHON_TUTORIALS[activeTutorialTab];
                return (
                  <div className="space-y-4 animate-in fade-in duration-150">
                    <div>
                      <span className="text-xs font-bold text-teal-400 uppercase tracking-wider">
                        {tut.badge}
                      </span>
                      <h4 className="text-base sm:text-lg font-black text-white mt-0.5">
                        {tut.title}
                      </h4>
                    </div>

                    {/* Analogi Ramah Anak */}
                    <div className="p-3.5 bg-slate-800/80 rounded-xl border border-slate-700/80">
                      <div className="font-bold text-amber-300 text-xs mb-1 flex items-center gap-1.5">
                        <Lightbulb className="w-4 h-4 text-amber-400" />
                        Analogi Sehari-hari:
                      </div>
                      <p className="text-slate-300 leading-relaxed">
                        {tut.analogy}
                      </p>
                    </div>

                    {/* Penjelasan Singkat */}
                    <p className="leading-relaxed text-slate-300">
                      {tut.explanation}
                    </p>

                    {/* Code Snippet Box */}
                    <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 font-mono">
                      <div className="text-[11px] text-slate-500 mb-1.5">Contoh Kode Python:</div>
                      <pre className="text-emerald-400 font-semibold">{tut.sampleCode}</pre>
                      
                      <div className="text-[11px] text-slate-500 mt-3 mb-1">Hasil Output:</div>
                      <div className="text-cyan-300 text-xs">{tut.outputPreview}</div>
                    </div>

                    {/* Kaitan dengan Machine Learning */}
                    <div className="p-3.5 bg-teal-950/40 rounded-xl border border-teal-500/30 flex items-start gap-3">
                      <Bot className="w-5 h-5 text-teal-400 shrink-0 mt-0.5" />
                      <div>
                        <div className="font-bold text-teal-300 text-xs mb-0.5">
                          Kaitan dengan Kecerdasan Buatan (Machine Learning):
                        </div>
                        <p className="text-slate-300 text-xs leading-relaxed">
                          {tut.aiConnection}
                        </p>
                      </div>
                    </div>
                  </div>
                );
              })()}
            </div>

            {/* Modal Footer */}
            <div className="p-4 bg-slate-950 border-t border-slate-800 flex items-center justify-between shrink-0">
              <span className="text-xs text-slate-500">
                Konsep {activeTutorialTab + 1} dari {PYTHON_TUTORIALS.length}
              </span>
              <button
                onClick={() => setShowTutorialModal(false)}
                className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 text-white font-bold text-xs hover:brightness-110 transition-all shadow-md"
              >
                Paham, Ayo Mulai Main! 🚀
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Victory / Level Cleared Modal */}
      {showVictoryModal && (
        <div className="fixed inset-0 z-[140] bg-gray-950/80 backdrop-blur-sm p-4 flex items-center justify-center animate-in zoom-in-95 duration-200">
          <div className="bg-slate-900 border border-slate-700 rounded-3xl p-6 sm:p-8 max-w-sm w-full text-center shadow-2xl flex flex-col items-center">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-emerald-500 to-teal-400 flex items-center justify-center shadow-lg shadow-teal-500/30 mb-4 animate-bounce text-white">
              <CheckCircle2 className="w-9 h-9" />
            </div>

            <h3 className="text-2xl font-black text-white">Misi Berhasil!</h3>
            <p className="text-xs text-slate-300 mt-1">
              Kamu berhasil mengeksekusi sintaks Python dengan benar!
            </p>

            {/* Stars */}
            <div className="flex items-center justify-center gap-2 my-5">
              {[1, 2, 3].map((s) => {
                const earned = attempts <= 1 ? 3 : attempts <= 3 ? 2 : 1;
                return (
                  <Star
                    key={s}
                    className={`w-9 h-9 ${
                      s <= earned
                        ? "fill-amber-400 text-amber-400 drop-shadow-[0_0_8px_rgba(251,191,36,0.6)]"
                        : "text-slate-700"
                    }`}
                  />
                );
              })}
            </div>

            <div className="w-full bg-slate-800/80 rounded-2xl p-3.5 border border-slate-700/80 mb-6 text-xs text-slate-300">
              <div className="flex items-center justify-between mb-1">
                <span>Bonus XP Belajar:</span>
                <span className="font-bold text-amber-400">
                  +{attempts <= 1 ? 45 : attempts <= 3 ? 30 : 15} XP
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span>Status Kode:</span>
                <span className="font-bold text-emerald-400">Zero Error ✨</span>
              </div>
            </div>

            <div className="flex flex-col gap-2.5 w-full">
              <button
                onClick={handleNextLevel}
                className="w-full py-3 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 hover:brightness-110 text-white font-black text-sm shadow-lg shadow-teal-500/30 flex items-center justify-center gap-2 active:scale-95 transition-all"
              >
                <span>Misi Selanjutnya</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <button
                onClick={onBackToLibrary}
                className="w-full py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white font-bold text-xs transition-colors"
              >
                Kembali ke Library
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
