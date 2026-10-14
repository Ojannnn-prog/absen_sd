export type Direction = "UP" | "RIGHT" | "DOWN" | "LEFT";

export type BlockType = "MOVE" | "TURN_LEFT" | "TURN_RIGHT" | "LOOP_2" | "LOOP_3";

export interface MazeLevel {
  levelNumber: number;
  title: string;
  gridSize: { rows: number; cols: number };
  start: { row: number; col: number; dir: Direction };
  target: { row: number; col: number };
  stars: Array<{ row: number; col: number; collected?: boolean }>;
  obstacles: Array<{ row: number; col: number }>; // batu / tembok
  allowedBlocks: BlockType[];
  maxBlocks: number;
  hint: string;
}

export interface BugHunterCase {
  caseNumber: number;
  title: string;
  scenario: string;
  gridSize: { rows: number; cols: number };
  start: { row: number; col: number; dir: Direction };
  target: { row: number; col: number };
  obstacles: Array<{ row: number; col: number }>;
  buggyBlocks: BlockType[];
  bugDescription: string;
  hint: string;
}

export interface GameMetadata {
  id: "robot-maze" | "bug-hunter" | "python-runner" | "pixel-artist" | "cyber-guard" | "sorting-librarian" | "ai-trainer";
  title: string;
  subtitle: string;
  badge: string;
  themeColor: string;
  ageRecommendation: string;
  category: string;
  lore: string;
  skillsLearned: string[];
  instructions: {
    step: number;
    title: string;
    description: string;
  }[];
  tips: string[];
}

export const GAMES_CATALOG: GameMetadata[] = [
  {
    id: "robot-maze",
    title: "Petualangan Robot Logika",
    subtitle: "Runtutan Perintah Algoritma & Jalur Balok",
    badge: "Algoritma & Looping",
    themeColor: "from-indigo-600 to-purple-600",
    ageRecommendation: "9 – 12 Tahun (Kelas 4 – 6 SD)",
    category: "Computational Thinking",
    lore: "Robo-231 sedang bertugas mengantarkan data laporan sekolah ke Server Pusat. Sayangnya, sistem lorong sedang mengalami pemadaman darurat dan banyak rintangan tembok! Kamu adalah programmer pengendali Robo-231. Susun balok instruksi langkah demi langkah agar Robo-231 bisa mengumpulkan bintang energi dan mencapai pintu portal sebelum baterainya habis!",
    skillsLearned: [
      "Algoritma Runtutan (Sequencing)",
      "Orientasi Arah & Spasial (Turn Logic)",
      "Konsep Perulangan Efisien (Looping)",
      "Optimasi Kode (Sedikit blok, banyak bintang)",
    ],
    instructions: [
      {
        step: 1,
        title: "Perhatikan Peta Labirin",
        description: "Lihat posisi Robo-231, arah hadapnya, posisi bintang energi, dan pintu keluar portal.",
      },
      {
        step: 2,
        title: "Susun Balok Perintah",
        description: "Klik balok di toolbox (Maju, Belok Kiri, Belok Kanan, Ulangi) untuk memasukkannya ke antrean program.",
      },
      {
        step: 3,
        title: "Uji & Jalankan Kode ▶️",
        description: "Tekan tombol Jalankan! Perhatikan Robo-231 melangkah. Jika menabrak, tekan Reset dan perbaiki susunan balokmu.",
      },
    ],
    tips: [
      "Gunakan balok Ulangi (Loop) jika ada gerakan maju beruntun agar mendapatkan nilai 3 Bintang sempurna!",
      "Ingat: Belok Kiri dan Kanan didasarkan pada arah hadap Robot, bukan arah mata angin laptopmu.",
    ],
  },
  {
    id: "bug-hunter",
    title: "Detektif Bug: Misi Debugging",
    subtitle: "Analisis Kesalahan Kode & Perbaikan Sistem",
    badge: "Logika Analisis & Debugging",
    themeColor: "from-amber-500 to-rose-600",
    ageRecommendation: "9 – 12 Tahun (Kelas 4 – 6 SD)",
    category: "Software Debugging",
    lore: "Gawat! Kode otomatisasi mesin sekolah mengalami error (Bug) yang ditulis oleh teknisi magang. Akibatnya, robot pengirim tugas berjalan ke arah tembok dan tersesat! Sebagai Detektif Koding Cilik, tugasmu adalah membaca barisan kode yang rusak, menemukan instruksi mana yang keliru, menghapusnya, dan menggantinya dengan balok yang benar!",
    skillsLearned: [
      "Analisis Alur Kode (Code Tracing)",
      "Identifikasi Kesalahan Logika (Bug Detection)",
      "Koreksi Kesalahan Program (Debugging)",
      "Ketelitian & Berpikir Kritis",
    ],
    instructions: [
      {
        step: 1,
        title: "Simulasi Jalur Error 🔍",
        description: "Klik tombol 'Simulasi Bug' untuk melihat di mana dan kenapa robot mengalami tabrakan.",
      },
      {
        step: 2,
        title: "Temukan Balok yang Salah",
        description: "Cari instruksi yang keliru pada daftar balok. Hapus balok yang salah menggunakan tombol hapus.",
      },
      {
        step: 3,
        title: "Ganti & Uji Perbaikan 🛠️",
        description: "Tambahkan balok perintah yang benar, lalu klik 'Uji Perbaikan'. Jika robot sampai di tujuan, kasus solved!",
      },
    ],
    tips: [
      "Kesalahan paling sering terjadi adalah arah belok yang tertukar atau jumlah langkah yang kelebihan satu (Off-by-One).",
      "Perhatikan baik-baik titik tabrakan saat simulasi untuk mengetahui letak baris yang rusak.",
    ],
  },
  {
    id: "python-runner",
    title: "Python Syntax Runner",
    subtitle: "Ketik Kode Nyata & Fondasi Machine Learning AI",
    badge: "Sintaks Python & AI Cilik",
    themeColor: "from-emerald-500 via-teal-600 to-cyan-600",
    ageRecommendation: "9 – 12 Tahun (Kelas 4 – 6 SD)",
    category: "Real Coding & AI Fundamentals",
    lore: "Selamat datang di Lab AI Cilik SDN 231 Sukaasih! Python adalah bahasa pemrograman nomor satu di dunia yang digunakan oleh pembuat ChatGPT, robotika modern, dan kecerdasan buatan (Machine Learning). Di sini, kamu belajar mengetik kode Python nyata: membuat komputer berbicara, mengingat data, menghitung cepat, hingga mengajari mobil otonom mengambil keputusan pintar!",
    skillsLearned: [
      "Perintah Dasar Output Komputer: print()",
      "Variabel & Wadah Memori Komputer",
      "Kalkulasi Angka & Matematika Mesin",
      "Dataset List [...] untuk Machine Learning",
      "Logika Keputusan Kecerdasan Buatan (if condition)",
    ],
    instructions: [
      {
        step: 1,
        title: "Pelajari Tutorial & Konsep 💡",
        description: "Buka tutorial ramah anak sebelum masuk level agar kamu mengerti cara kerja perintah Python dan kaitannya dengan AI.",
      },
      {
        step: 2,
        title: "Ketik Kode di Editor Python ⌨️",
        description: "Ketik perintah kodemu. Manfaatkan tombol cepat di keyboard koding untuk menyisipkan tanda petik, kurung, dan kata kunci tanpa repot di HP.",
      },
      {
        step: 3,
        title: "Uji Jawaban di Terminal ▶️",
        description: "Klik 'Jalankan & Cek Jawaban'. Jika tepat, terminal virtual akan menampilkan hasil dan simulasi AI!",
      },
    ],
    tips: [
      "Teks harus diapit tanda petik dua (\") atau satu ('), contoh: \"Selamat Pagi\".",
      "Gunakan tombol shortcut di layar ponsel jika kesulitan mencari simbol seperti tanda kurung atau petik.",
      "Perhatikan huruf besar dan kecil, Python sangat teliti!",
    ],
  },
  {
    id: "pixel-artist",
    title: "Pixel Art Coordinate Builder",
    subtitle: "Grafika Game, Matriks Warna & Koordinat (X, Y)",
    badge: "Grafika & Koordinat",
    themeColor: "from-pink-500 via-rose-500 to-amber-500",
    ageRecommendation: "9 – 12 Tahun (Kelas 4 – 6 SD)",
    category: "Game Graphics & Math Coordinates",
    lore: "Di balik karakter game favoritmu seperti Minecraft dan arcade retro, semua gambar tersusun dari piksel mini pada bidang koordinat matematika! Sebagai Digital Artist Cilik, warnai piksel pada koordinat (X, Y) yang tepat untuk merakit karya seni piksel legendaris!",
    skillsLearned: [
      "Sistem Koordinat Kartesius (X, Y)",
      "Representasi Gambar Digital (Matrix Grid)",
      "Kode Palet Warna Komputer",
      "Ketelitian Spasial & Logika Visual",
    ],
    instructions: [
      {
        step: 1,
        title: "Perhatikan Gambar Target 🎨",
        description: "Lihat contoh karya seni piksel yang harus kamu buat pada layar panduan.",
      },
      {
        step: 2,
        title: "Pilih Warna & Tentukan Koordinat 📍",
        description: "Pilih warna di palet cat, lalu tap petak koordinat (X, Y) pada kanvas untuk mewarnainya.",
      },
      {
        step: 3,
        title: "Cek Akurasi Karya Seni ✨",
        description: "Klik 'Cek Hasil Lukisan'. Jika seluruh koordinat piksel cocok 100%, kamu berhasil menuntaskan level!",
      },
    ],
    tips: [
      "Sumbu X adalah baris mendatar (kiri ke kanan), sumbu Y adalah baris tegak (atas ke bawah).",
      "Jika salah mewarnai, pilih warna putih/penghapus lalu klik petak yang keliru.",
    ],
  },
  {
    id: "cyber-guard",
    title: "Cyber Guard: Satpam Sandi Digital",
    subtitle: "Logika Sandi Biner (0 & 1) & Pertahanan Siber",
    badge: "Keamanan Siber & Biner",
    themeColor: "from-blue-600 via-indigo-600 to-cyan-500",
    ageRecommendation: "9 – 12 Tahun (Kelas 4 – 6 SD)",
    category: "Cybersecurity & Binary Logic",
    lore: "Peringatan darurat! Jaringan data sekolah mendeteksi upaya peretasan oleh glitch nakal. Sebagai Satpam Siber Cilik, pecahkan transmisi biner (0 dan 1), pasang aturan firewall penyaring data, dan amankan brankas digital sekolah dengan sandi super kuat!",
    skillsLearned: [
      "Bahasa Asli Komputer: Sistem Biner (0 & 1)",
      "Enkripsi & Dekripsi Sandi Rahasia",
      "Logika Boolean True/False",
      "Keamanan Privasi & Password Kuat",
    ],
    instructions: [
      {
        step: 1,
        title: "Baca Tantangan Keamanan 🛡️",
        description: "Periksa apakah misimu mengubah angka ke biner, memperkuat password, atau menangkis malware.",
      },
      {
        step: 2,
        title: "Aktifkan Saklar Biner / Aturan ⚡",
        description: "Klik tombol bit 0 atau 1 untuk mengubah nilai biner (1, 2, 4, 8) sesuai target desimal.",
      },
      {
        step: 3,
        title: "Aktifkan Proteksi Server 🔒",
        description: "Klik 'Verifikasi Pertahanan'. Jika sistem aman dari serangan siber, pintu brankas akan terbuka!",
      },
    ],
    tips: [
      "Angka biner dibaca dari kanan: bit pertama bernilai 1, kedua bernilai 2, ketiga bernilai 4, dan keempat bernilai 8.",
      "Password yang kuat wajib mencampurkan huruf besar, angka, dan simbol unik.",
    ],
  },
  {
    id: "sorting-librarian",
    title: "Robot Pustakawan: Sorting & Searching",
    subtitle: "Algoritma Pengurutan & Pencarian Cepat Data",
    badge: "Algoritma Pengurutan",
    themeColor: "from-amber-500 via-orange-500 to-yellow-500",
    ageRecommendation: "9 – 12 Tahun (Kelas 4 – 6 SD)",
    category: "Algorithms & Efficiency",
    lore: "Perpustakaan digital SDN 231 menerima kiriman buku koding baru dalam kondisi acak-acakan! Bantu Robo-Lib mengurutkan nomor buku dari terkecil ke terbesar menggunakan algoritma pertukaran (Swap) dan temukan nomor buku rahasia secara cerdas dengan teknik Binary Search!",
    skillsLearned: [
      "Algoritma Pengurutan Data (Sorting)",
      "Logika Perbandingan (Lebih Besar / Lebih Kecil)",
      "Pencarian Cepat Berpola (Binary Search)",
      "Efisiensi Waktu & Langkah Komputasi",
    ],
    instructions: [
      {
        step: 1,
        title: "Periksa Urutan Buku / Angka 📚",
        description: "Lihat angka pada buku yang berantakan di rak perpustakaan.",
      },
      {
        step: 2,
        title: "Lakukan Tukar Posisi (Swap) 🔄",
        description: "Pilih dua buku yang bersebelahan untuk menukar tempatnya hingga tersusun urut dari kecil ke besar.",
      },
      {
        step: 3,
        title: "Selesaikan dalam Langkah Paling Sedikit 🎯",
        description: "Semakin sedikit langkah tukar yang kamu gunakan, semakin banyak bintang yang kamu dapatkan!",
      },
    ],
    tips: [
      "Gunakan prinsip Bubble Sort: bandingkan dua buku yang bersebelahan, jika yang kiri lebih besar dari kanan, langsung tukar!",
      "Pada tebak angka Binary Search, selalu tebak nilai tengah agar memangkas separuh kemungkinan sekaligus.",
    ],
  },
  {
    id: "ai-trainer",
    title: "AI Vision Trainer: Klasifikasi Cilik",
    subtitle: "Melatih Model Machine Learning & Pohon Keputusan",
    badge: "Machine Learning & Pola",
    themeColor: "from-violet-600 via-purple-600 to-pink-600",
    ageRecommendation: "9 – 12 Tahun (Kelas 4 – 6 SD)",
    category: "Machine Learning & Pattern Recognition",
    lore: "Bagaimana cara kamera mengenali apakah suatu gambar adalah Kucing atau Burung? Komputer belajar dari ciri-ciri khas (Fitur Data)! Sebagai Insinyur AI Cilik, latih otak Machine Learning dengan menyusun pohon keputusan cerdas dan uji akurasi modelmu hingga mencapai 100%!",
    skillsLearned: [
      "Konsep Ekstraksi Fitur (Feature Extraction)",
      "Pohon Keputusan Logika (Decision Tree)",
      "Pengujian Dataset Validasi (Testing Data)",
      "Evaluasi Skor Akurasi Model AI",
    ],
    instructions: [
      {
        step: 1,
        title: "Amati Ciri-Ciri Data (Fitur) 🔍",
        description: "Pelajari kartu contoh dataset: apakah hewan tersebut memiliki sayap, bulu lebat, atau bernapas dengan insang.",
      },
      {
        step: 2,
        title: "Susun Aturan Keputusan AI 🧠",
        description: "Pilih aturan logika pembeda: misalnya 'JIKA Punya Sayap == Ya -> Burung'.",
      },
      {
        step: 3,
        title: "Uji Model pada Data Misterius 🚀",
        description: "Klik 'Uji Akurasi AI' untuk melihat berapa banyak gambar misterius yang berhasil ditebak dengan benar oleh AI buatanmu!",
      },
    ],
    tips: [
      "Pilihlah ciri khas yang paling membedakan kedua kelompok agar AI tidak bingung saat menebak.",
      "Akurasi 100% berarti model Machine Learning buatanmu sempurna tanpa kesalahan!",
    ],
  },
];

// 5 Progressive Levels for Robot Maze Game
export const ROBOT_MAZE_LEVELS: MazeLevel[] = [
  {
    levelNumber: 1,
    title: "Langkah Pertama: Jalur Lurus",
    gridSize: { rows: 5, cols: 5 },
    start: { row: 3, col: 0, dir: "RIGHT" },
    target: { row: 3, col: 4 },
    stars: [{ row: 3, col: 2 }],
    obstacles: [
      { row: 2, col: 2 },
      { row: 4, col: 2 },
    ],
    allowedBlocks: ["MOVE"],
    maxBlocks: 4,
    hint: "Robo sudah menghadap ke kanan. Cukup perintahkan maju 4 langkah untuk mencapai portal!",
  },
  {
    levelNumber: 2,
    title: "Belok Menuju Bintang",
    gridSize: { rows: 5, cols: 5 },
    start: { row: 4, col: 1, dir: "UP" },
    target: { row: 1, col: 3 },
    stars: [{ row: 1, col: 1 }],
    obstacles: [
      { row: 3, col: 2 },
      { row: 2, col: 2 },
    ],
    allowedBlocks: ["MOVE", "TURN_RIGHT", "TURN_LEFT"],
    maxBlocks: 6,
    hint: "Maju ke atas untuk ambil bintang, lalu belok kanan dan maju ke portal!",
  },
  {
    levelNumber: 3,
    title: "Labirin Berliku",
    gridSize: { rows: 5, cols: 5 },
    start: { row: 4, col: 0, dir: "RIGHT" },
    target: { row: 0, col: 4 },
    stars: [
      { row: 4, col: 3 },
      { row: 2, col: 3 },
    ],
    obstacles: [
      { row: 3, col: 0 },
      { row: 3, col: 1 },
      { row: 3, col: 2 },
      { row: 1, col: 2 },
      { row: 1, col: 3 },
      { row: 1, col: 4 },
    ],
    allowedBlocks: ["MOVE", "TURN_RIGHT", "TURN_LEFT"],
    maxBlocks: 10,
    hint: "Ikuti jalur terbuka yang berliku seperti huruf S mengitari rintangan batu.",
  },
  {
    levelNumber: 4,
    title: "Kekuatan Perulangan (Loop)",
    gridSize: { rows: 6, cols: 6 },
    start: { row: 5, col: 0, dir: "UP" },
    target: { row: 0, col: 5 },
    stars: [
      { row: 0, col: 0 },
      { row: 0, col: 3 },
    ],
    obstacles: [
      { row: 3, col: 2 },
      { row: 4, col: 2 },
      { row: 2, col: 4 },
    ],
    allowedBlocks: ["MOVE", "TURN_RIGHT", "TURN_LEFT", "LOOP_2", "LOOP_3"],
    maxBlocks: 7,
    hint: "Gunakan balok 'Ulangi 3x (Maju)' untuk melewati jalur lurus yang panjang secara efisien!",
  },
  {
    levelNumber: 5,
    title: "Master Labirin Tangga",
    gridSize: { rows: 6, cols: 6 },
    start: { row: 5, col: 0, dir: "RIGHT" },
    target: { row: 1, col: 4 },
    stars: [
      { row: 4, col: 2 },
      { row: 2, col: 4 },
    ],
    obstacles: [
      { row: 4, col: 0 },
      { row: 3, col: 1 },
      { row: 2, col: 2 },
      { row: 1, col: 3 },
      { row: 5, col: 3 },
    ],
    allowedBlocks: ["MOVE", "TURN_RIGHT", "TURN_LEFT", "LOOP_2"],
    maxBlocks: 10,
    hint: "Pola gerakannya berulang: Maju, Belok Kiri, Maju, Belok Kanan. Gunakan Loop untuk menghemat balok!",
  },
];

// 5 Progressive Debugging Cases for Bug Hunter Game
export const BUG_HUNTER_CASES: BugHunterCase[] = [
  {
    caseNumber: 1,
    title: "Kasus 01: Salah Belok Menabrak Dinding",
    scenario: "Robot seharusnya belok Kiri menuju pintu lab komputer, tetapi programmer sebelumnya salah pasang balok menjadi Belok Kanan sehingga robot menabrak tembok server!",
    gridSize: { rows: 5, cols: 5 },
    start: { row: 3, col: 1, dir: "RIGHT" },
    target: { row: 1, col: 2 },
    obstacles: [{ row: 4, col: 2 }],
    buggyBlocks: ["MOVE", "TURN_RIGHT", "MOVE", "MOVE"],
    bugDescription: "Perhatikan balok ke-2 (Belok Kanan). Dari arah timur, jika belok kanan robot akan menuju tembok bawah!",
    hint: "Ganti balok 'Belok Kanan' menjadi 'Belok Kiri'.",
  },
  {
    caseNumber: 2,
    title: "Kasus 02: Langkah Kelebihan (Off-by-One)",
    scenario: "Jarak ke saklar lampu hanya 2 langkah, tetapi robot diprogram maju 3 langkah sehingga terjatuh menabrak kotak kabel!",
    gridSize: { rows: 5, cols: 5 },
    start: { row: 2, col: 0, dir: "RIGHT" },
    target: { row: 2, col: 2 },
    obstacles: [{ row: 2, col: 3 }],
    buggyBlocks: ["MOVE", "MOVE", "MOVE"],
    bugDescription: "Langkah ke-3 membuat robot menabrak kotak rintangan di petak (2,3).",
    hint: "Hapus satu balok 'Maju 1 Langkah'. Cukup 2 langkah saja!",
  },
  {
    caseNumber: 3,
    title: "Kasus 03: Urutan Terbalik",
    scenario: "Robot seharusnya belok terlebih dahulu baru berjalan, tetapi kodenya malah berjalan dulu sehingga keluar jalur!",
    gridSize: { rows: 5, cols: 5 },
    start: { row: 4, col: 2, dir: "UP" },
    target: { row: 3, col: 4 },
    obstacles: [{ row: 2, col: 2 }],
    buggyBlocks: ["MOVE", "MOVE", "TURN_RIGHT", "MOVE"],
    bugDescription: "Jika robot maju 2 langkah dulu, ia akan menabrak rintangan di depan!",
    hint: "Maju 1 langkah, lalu belok kanan, lalu maju 2 langkah.",
  },
  {
    caseNumber: 4,
    title: "Kasus 04: Loop Terlalu Banyak Putaran",
    scenario: "Programmer menggunakan Loop 3x, padahal lorong hanya membutuhkan perulangan 2x.",
    gridSize: { rows: 5, cols: 5 },
    start: { row: 4, col: 0, dir: "RIGHT" },
    target: { row: 2, col: 2 },
    obstacles: [{ row: 1, col: 3 }],
    buggyBlocks: ["LOOP_3", "MOVE", "TURN_LEFT"],
    bugDescription: "Loop 3x membuat robot melampaui portal target dan menabrak pembatas.",
    hint: "Ganti 'Ulangi 3x' menjadi langkah yang terukur atau Loop 2x.",
  },
  {
    caseNumber: 5,
    title: "Kasus 05: Misteri Dua Bug Sekaligus",
    scenario: "Sistem alarm menyala! Ada 2 kesalahan fatal: arah belok salah dan ada balok maju yang berlebih di akhir.",
    gridSize: { rows: 6, cols: 6 },
    start: { row: 5, col: 1, dir: "UP" },
    target: { row: 2, col: 4 },
    obstacles: [
      { row: 1, col: 1 },
      { row: 2, col: 5 },
    ],
    buggyBlocks: ["MOVE", "MOVE", "TURN_LEFT", "MOVE", "MOVE", "MOVE"],
    bugDescription: "Robot belok ke kiri padahal portal ada di sebelah kanan!",
    hint: "Perbaiki belokan menjadi 'Belok Kanan' dan pastikan jumlah langkah maju di akhir tepat 3 langkah.",
  },
];

// ==========================================
// DATASET TUTORIAL & LEVEL PYTHON SYNTAX RUNNER
// ==========================================

export interface PythonTutorialSection {
  id: string;
  title: string;
  badge: string;
  analogy: string;
  explanation: string;
  sampleCode: string;
  outputPreview: string;
  aiConnection: string;
}

export const PYTHON_TUTORIALS: PythonTutorialSection[] = [
  {
    id: "tut-print",
    title: "1. Mulut Komputer: Perintah print()",
    badge: "Dasar Output",
    analogy: "Bayangkan komputer punya mulut untuk berbicara kepadamu. Perintah print() adalah cara kita menyuruhnya bersuara!",
    explanation: "Semua tulisan yang ingin dicetak wajib dimasukkan ke dalam tanda kurung dan diapit tanda petik dua (\") atau satu (').",
    sampleCode: 'print("Selamat Pagi")',
    outputPreview: "Selamat Pagi",
    aiConnection: "Asisten cerdas seperti ChatGPT atau bot TemanMu di sekolah menggunakan perintah output teks seperti ini saat menjawab pertanyaanmu!",
  },
  {
    id: "tut-var",
    title: "2. Lemari Loker: Variabel",
    badge: "Memori Data",
    analogy: "Variabel seperti toples kue atau loker di kelas. Di luarnya ada label nama, dan di dalamnya ada barang yang disimpan.",
    explanation: "Kita membuat variabel dengan menuliskan namanya, tanda sama dengan (=), lalu isi datanya.",
    sampleCode: 'nama = "Budi"\npesan = "Halo Kawan"',
    outputPreview: "nama: 'Budi' tersimpan di memori",
    aiConnection: "Sistem kamera presensi wajah sekolah menyimpan nama siswa ke dalam variabel setelah mencocokkan wajahmu!",
  },
  {
    id: "tut-math",
    title: "3. Kalkulator Super: Angka & Matematika",
    badge: "Komputasi Cepat",
    analogy: "Komputer adalah kalkulator yang bisa menghitung miliaran angka dalam sekejap mata tanpa pernah lelah.",
    explanation: "Khusus untuk angka dan hitungan matematika, kita TIDAK perlu memakai tanda petik. Komputer akan langsung menjumlahkan angkanya!",
    sampleCode: "print(5 + 5)",
    outputPreview: "10",
    aiConnection: "Otak kecerdasan buatan (Machine Learning) menghitung miliaran angka setiap detik untuk memperkirakan cuaca dan mengenali suara manusia.",
  },
  {
    id: "tut-list",
    title: "4. Kantong Data AI: Python List [...]",
    badge: "Dataset Machine Learning",
    analogy: "List seperti album kartu Pokémon atau daftar belanja. Kumpulan banyak benda disimpan rapi dalam satu kantong kurung siku [...].",
    explanation: "Gunakan tanda kurung siku dan pisahkan setiap item dengan koma.",
    sampleCode: 'data = ["kucing", "anjing"]',
    outputPreview: "['kucing', 'anjing'] (2 objek)",
    aiConnection: "Ini disebut Dataset Training! AI dilatih dengan membaca ribuan contoh data di dalam list hingga bisa mengenali foto hewan di dunia nyata.",
  },
  {
    id: "tut-if",
    title: "5. Otak Keputusan AI: Logika JIKA (if)",
    badge: "Decision Making",
    analogy: "Seperti aturan hidup: 'JIKA hari hujan, MAKA ambil payung'. Robot juga butuh aturan berpikir logis!",
    explanation: "Gunakan perintah if diikuti kondisi yang ingin dicek, tanda titik dua (:), dan aksi yang harus dilakukan.",
    sampleCode: 'if lampu == "merah":\n    print("berhenti")',
    outputPreview: "berhenti 🛑 (Mobil pintar mengerem)",
    aiConnection: "Mobil otonom (tanpa sopir) menggunakan jutaan aturan logika 'if' agar selalu tahu kapan harus jalan, berbelok, atau mengerem darurat!",
  },
];

export interface PythonLevel {
  levelNumber: number;
  title: string;
  conceptBadge: string;
  missionPrompt: string;
  explanation: string;
  sampleSolution: string;
  expectedOutput: string;
  aiConnection: string;
  terminalSuccessMessage: string;
  hints: string[];
  helperButtons: string[];
}

export const PYTHON_RUNNER_LEVELS: PythonLevel[] = [
  {
    levelNumber: 1,
    title: "Misi 01: Sapaan Pertama Komputer",
    conceptBadge: "Output & Print",
    missionPrompt: 'Coba tuliskan perintah Python untuk menampilkan teks: "Selamat Pagi"',
    explanation: 'Gunakan perintah print(...) dan masukkan teks di dalam tanda petik dua ("...") agar komputer dapat mencetaknya.',
    sampleSolution: 'print("Selamat Pagi")',
    expectedOutput: "Selamat Pagi",
    aiConnection: "Robot AI SDN 231 menyapa siswa di pagi hari menggunakan fungsi output teks ini!",
    terminalSuccessMessage: "✨ Robot berhasil menyapa dengan ramah: 'Selamat Pagi'!",
    hints: [
      'Gunakan perintah: print(...)',
      'Teks diapit tanda petik dua: "Selamat Pagi"',
      'Contoh lengkap: print("Selamat Pagi")',
    ],
    helperButtons: ['print()', '""', '"Selamat Pagi"', 'print("Selamat Pagi")'],
  },
  {
    levelNumber: 2,
    title: "Misi 02: Memori Nama Teman",
    conceptBadge: "Variabel Teks",
    missionPrompt: 'Simpan nama temanmu ke dalam memori komputer! Buat variabel bernama nama yang berisi teks "Budi"',
    explanation: 'Tuliskan nama variabel diikuti tanda sama dengan (=) dan teks yang diapit tanda petik.',
    sampleSolution: 'nama = "Budi"',
    expectedOutput: 'nama: "Budi" (Tersimpan di Memori Komputer)',
    aiConnection: "Kamera presensi menyimpan nama siswa di variabel setelah mencocokkan wajah!",
    terminalSuccessMessage: "✨ Memori RAM berhasil menyimpan variabel nama = 'Budi'!",
    hints: [
      'Tulis: nama',
      'Tambahkan tanda sama dengan: =',
      'Isi dengan teks: "Budi"',
      'Contoh: nama = "Budi"',
    ],
    helperButtons: ['nama', '=', '""', '"Budi"', 'nama = "Budi"'],
  },
  {
    levelNumber: 3,
    title: "Misi 03: Otak Berhitung Cepat",
    conceptBadge: "Matematika Mesin",
    missionPrompt: 'Minta komputer menghitung nilai 5 + 5 dan tampilkan hasilnya dengan perintah print!',
    explanation: 'Untuk angka dan perhitungan, kamu TIDAK perlu memakai tanda petik. Komputer akan langsung menjumlahkannya.',
    sampleSolution: 'print(5 + 5)',
    expectedOutput: "10",
    aiConnection: "Model Machine Learning menghitung jutaan angka per detik untuk memprediksi pola data!",
    terminalSuccessMessage: "⚡ Komputer menghitung 5 + 5 = 10 dalam 0.0001 detik!",
    hints: [
      'Gunakan: print(...)',
      'Di dalam kurung, masukkan angka: 5 + 5 (tanpa tanda petik!)',
      'Bisa juga menulis: print(10)',
    ],
    helperButtons: ['print()', '5', '+', '5 + 5', 'print(5 + 5)'],
  },
  {
    levelNumber: 4,
    title: "Misi 04: Dataset Latihan AI",
    conceptBadge: "List & Dataset",
    missionPrompt: 'Kumpulkan data untuk melatih AI mengenali hewan! Buat list berisi hewan: data = ["kucing", "anjing"]',
    explanation: 'Gunakan kurung siku [...] untuk membuat daftar (list). Pisahkan setiap teks dengan tanda koma (,).',
    sampleSolution: 'data = ["kucing", "anjing"]',
    expectedOutput: "['kucing', 'anjing'] (2 Data Sampel AI)",
    aiConnection: "AI mengenali foto kucing dan anjing setelah mempelajari ribuan contoh di dalam list data!",
    terminalSuccessMessage: "🐱🐶 Dataset AI siap! Model Machine Learning siap dilatih mengenali hewan!",
    hints: [
      'Tulis nama variabel: data =',
      'Buka kurung siku: [ ]',
      'Masukkan dua hewan: ["kucing", "anjing"]',
    ],
    helperButtons: ['data = []', '""', '"kucing"', '"anjing"', ',', 'data = ["kucing", "anjing"]'],
  },
  {
    levelNumber: 5,
    title: "Misi 05: Otak Keputusan Mobil Pintar",
    conceptBadge: "Logika Keputusan (if)",
    missionPrompt: 'Ajarkan mobil AI berhenti saat lampu merah! Tuliskan: if lampu == "merah": print("berhenti")',
    explanation: 'Logika keputusan: JIKA lampu merah, MAKA cetak berhenti. Gunakan tanda == untuk mengecek kesamaan.',
    sampleSolution: 'if lampu == "merah": print("berhenti")',
    expectedOutput: "Lampu Merah Terdeteksi -> berhenti 🛑 (Rem Aktif)",
    aiConnection: "Mobil tanpa sopir (Self-Driving Car) menggunakan jutaan logika kondisi agar aman berkendara di jalan raya!",
    terminalSuccessMessage: "🚗 Sensor kamera mendeteksi lampu merah! Mobil pintar otomatis menginjak rem!",
    hints: [
      'Tulis: if lampu == "merah":',
      'Lanjutkan dengan aksi: print("berhenti")',
      'Contoh satu baris: if lampu == "merah": print("berhenti")',
    ],
    helperButtons: ['if', '==', '""', '"merah"', ':', 'print("berhenti")', 'if lampu == "merah": print("berhenti")'],
  },
];

// ==========================================
// DATASET PIXEL ART COORDINATE BUILDER
// ==========================================

export interface PixelLevel {
  levelNumber: number;
  title: string;
  targetName: string;
  gridSize: number; // e.g. 5 for 5x5
  storyPrompt: string;
  targetPixels: Array<{ x: number; y: number; color: string }>;
  palette: string[]; // hex or color names
  hint: string;
}

export const PIXEL_ARTIST_LEVELS: PixelLevel[] = [
  {
    levelNumber: 1,
    title: "Karya 01: Hati Merah (Pixel Heart)",
    targetName: "Hati Nyawa Game",
    gridSize: 5,
    storyPrompt: "Karakter game membutuhkan ikon nyawa! Warnai piksel koordinat merah untuk membentuk hati.",
    targetPixels: [
      { x: 1, y: 1, color: "#ef4444" },
      { x: 3, y: 1, color: "#ef4444" },
      { x: 0, y: 2, color: "#ef4444" },
      { x: 1, y: 2, color: "#ef4444" },
      { x: 2, y: 2, color: "#ef4444" },
      { x: 3, y: 2, color: "#ef4444" },
      { x: 4, y: 2, color: "#ef4444" },
      { x: 1, y: 3, color: "#ef4444" },
      { x: 2, y: 3, color: "#ef4444" },
      { x: 3, y: 3, color: "#ef4444" },
      { x: 2, y: 4, color: "#ef4444" },
    ],
    palette: ["#ef4444", "#3b82f6", "#10b981", "#ffffff"],
    hint: "Warnai bagian atas di (1,1) & (3,1), baris tengah penuh di Y=2, lalu bentuk lancip ke bawah di (2,4)!",
  },
  {
    levelNumber: 2,
    title: "Karya 02: Pedang Berlian (Diamond Sword)",
    targetName: "Pedang Pixel Arcade",
    gridSize: 5,
    storyPrompt: "Tempa pedang piksel legendaris dengan mata pedang biru dan gagang cokelat!",
    targetPixels: [
      { x: 4, y: 0, color: "#06b6d4" },
      { x: 3, y: 1, color: "#06b6d4" },
      { x: 2, y: 2, color: "#06b6d4" },
      { x: 1, y: 3, color: "#854d0e" },
      { x: 0, y: 4, color: "#854d0e" },
      { x: 2, y: 3, color: "#64748b" },
      { x: 1, y: 2, color: "#64748b" },
    ],
    palette: ["#06b6d4", "#854d0e", "#64748b", "#ffffff"],
    hint: "Bilah pedang membentang secara diagonal dari (2,2) ke (4,0)!",
  },
  {
    levelNumber: 3,
    title: "Karya 03: Apel Emas Penambah Energi",
    targetName: "Apel Emas Super",
    gridSize: 5,
    storyPrompt: "Bentuk buah apel emas dengan tangkai hijau di bagian atas!",
    targetPixels: [
      { x: 2, y: 0, color: "#16a34a" },
      { x: 1, y: 1, color: "#eab308" },
      { x: 2, y: 1, color: "#eab308" },
      { x: 3, y: 1, color: "#eab308" },
      { x: 0, y: 2, color: "#eab308" },
      { x: 1, y: 2, color: "#eab308" },
      { x: 2, y: 2, color: "#fef08a" },
      { x: 3, y: 2, color: "#eab308" },
      { x: 4, y: 2, color: "#eab308" },
      { x: 1, y: 3, color: "#eab308" },
      { x: 2, y: 3, color: "#eab308" },
      { x: 3, y: 3, color: "#eab308" },
      { x: 2, y: 4, color: "#ca8a04" },
    ],
    palette: ["#eab308", "#16a34a", "#fef08a", "#ca8a04", "#ffffff"],
    hint: "Tangkai hijau di posisi koordinat (2,0), lalu kelilingi dengan warna emas!",
  },
  {
    levelNumber: 4,
    title: "Karya 04: Wajah Robo-231 (Pixel Bot)",
    targetName: "Kepala Robot Pintar",
    gridSize: 5,
    storyPrompt: "Gambar wajah Robo-231 lengkap dengan antena pemancar dan mata sensor biru!",
    targetPixels: [
      { x: 2, y: 0, color: "#6366f1" },
      { x: 1, y: 1, color: "#475569" },
      { x: 2, y: 1, color: "#475569" },
      { x: 3, y: 1, color: "#475569" },
      { x: 0, y: 2, color: "#475569" },
      { x: 1, y: 2, color: "#06b6d4" }, // mata kiri
      { x: 2, y: 2, color: "#475569" },
      { x: 3, y: 2, color: "#06b6d4" }, // mata kanan
      { x: 4, y: 2, color: "#475569" },
      { x: 1, y: 3, color: "#475569" },
      { x: 2, y: 3, color: "#ef4444" }, // mulut
      { x: 3, y: 3, color: "#475569" },
      { x: 1, y: 4, color: "#334155" },
      { x: 3, y: 4, color: "#334155" },
    ],
    palette: ["#475569", "#06b6d4", "#ef4444", "#6366f1", "#334155", "#ffffff"],
    hint: "Mata biru terletak di koordinat (1,2) dan (3,2). Antena di (2,0)!",
  },
  {
    levelNumber: 5,
    title: "Karya 05: Bintang Prestasi Koding",
    targetName: "Bintang Emas Juara",
    gridSize: 5,
    storyPrompt: "Rakit bintang penghargaan tertinggi koding dengan koordinat simetris!",
    targetPixels: [
      { x: 2, y: 0, color: "#f59e0b" },
      { x: 2, y: 1, color: "#f59e0b" },
      { x: 0, y: 2, color: "#f59e0b" },
      { x: 1, y: 2, color: "#fbbf24" },
      { x: 2, y: 2, color: "#fef3c7" },
      { x: 3, y: 2, color: "#fbbf24" },
      { x: 4, y: 2, color: "#f59e0b" },
      { x: 1, y: 3, color: "#f59e0b" },
      { x: 3, y: 3, color: "#f59e0b" },
      { x: 0, y: 4, color: "#d97706" },
      { x: 4, y: 4, color: "#d97706" },
    ],
    palette: ["#f59e0b", "#fbbf24", "#fef3c7", "#d97706", "#ffffff"],
    hint: "Pusat bintang di (2,2) memiliki warna paling terang, dengan 5 ujung bintang di sekelilingnya!",
  },
];

// ==========================================
// DATASET CYBER GUARD: SATPAM SANDI DIGITAL
// ==========================================

export interface CyberGuardLevel {
  levelNumber: number;
  title: string;
  missionType: "BINARY_CONVERT" | "PASSWORD_STRENGTH" | "FIREWALL_FILTER";
  storyPrompt: string;
  targetDecimal?: number; // Target angka biner
  bitsCount?: number; // 4 bit
  passwordChallenges?: Array<{ id: string; password: string; isStrong: boolean; reason: string }>;
  firewallRules?: Array<{ id: string; packetName: string; port: number; isMalware: boolean; action: "ALLOW" | "BLOCK" }>;
  hint: string;
  cyberFact: string;
}

export const CYBER_GUARD_LEVELS: CyberGuardLevel[] = [
  {
    levelNumber: 1,
    title: "Protokol 01: Sandi Biner 4-Bit (Target 5)",
    missionType: "BINARY_CONVERT",
    storyPrompt: "Pintu brankas server meminta kode biner dari angka 5! Nyalakan saklar bit yang sesuai.",
    targetDecimal: 5,
    bitsCount: 4,
    hint: "Angka 5 adalah penjumlahan dari 4 + 1. Jadi saklar bernilai 4 dan 1 harus bernilai 1 (0101)!",
    cyberFact: "Komputer hanya mengerti arus listrik Hidup (1) dan Mati (0). Semua video, game, dan foto tersimpan dalam bentuk biner ini!",
  },
  {
    levelNumber: 2,
    title: "Protokol 02: Sandi Biner 4-Bit (Target 10)",
    missionType: "BINARY_CONVERT",
    storyPrompt: "Sinyal darurat membutuhkan transmisi biner angka 10 untuk mematikan alarm sekolah!",
    targetDecimal: 10,
    bitsCount: 4,
    hint: "Angka 10 berasal dari 8 + 2. Aktifkan saklar bit 8 dan bit 2 (1010)!",
    cyberFact: "Kombinasi 4 bit biner disebut 'Nibble', dan 8 bit biner disebut 'Byte' (seperti MegaByte atau GigaByte di HP-mu)!",
  },
  {
    levelNumber: 3,
    title: "Protokol 03: Identifikasi Password Super Kuat",
    missionType: "PASSWORD_STRENGTH",
    storyPrompt: "Pilih password yang paling aman dari serangan pembobol kata sandi!",
    passwordChallenges: [
      { id: "p1", password: "123456", isStrong: false, reason: "Terlalu mudah ditebak dalam 1 detik oleh hacker!" },
      { id: "p2", password: "sukaaasihkeren", isStrong: false, reason: "Hanya terdiri dari huruf kecil tanpa angka atau simbol unik." },
      { id: "p3", password: "SD231#Sukaasih!2026", isStrong: true, reason: "Kombinasi sempurna: huruf besar, kecil, angka, dan simbol unik!" },
      { id: "p4", password: "password", isStrong: false, reason: "Kata sandi paling umum di dunia dan sangat tidak aman!" },
    ],
    hint: "Password kuat wajib minimal 8 karakter, memiliki huruf besar, angka, dan tanda baca unik!",
    cyberFact: "Hacker menggunakan robot canggih bernama 'Brute Force' yang bisa mencoba jutaan kata sandi sederhana setiap detik!",
  },
  {
    levelNumber: 4,
    title: "Protokol 04: Filter Firewall Penangkal Malware",
    missionType: "FIREWALL_FILTER",
    storyPrompt: "Atur Firewall sekolah: IZINKAN paket belajar resmi dan BLOKIR paket virus mencurigakan!",
    firewallRules: [
      { id: "f1", packetName: "Modul_Koding_SD.pdf", port: 443, isMalware: false, action: "ALLOW" },
      { id: "f2", packetName: "Tebak_Hadiah_Gratis.exe", port: 8080, isMalware: true, action: "BLOCK" },
      { id: "f3", packetName: "Presensi_Siswa_Sync.json", port: 443, isMalware: false, action: "ALLOW" },
      { id: "f4", packetName: "Trojan_Keylogger_Steal.bat", port: 1337, isMalware: true, action: "BLOCK" },
    ],
    hint: "File resmi sekolah biasanya berekstensi .pdf atau .json aman. Waspadai file mencurigakan seperti .exe atau .bat yang menjanjikan hadiah!",
    cyberFact: "Firewall adalah tembok pelindung digital yang memeriksa setiap data yang keluar-masuk komputer kita dari internet.",
  },
  {
    levelNumber: 5,
    title: "Protokol 05: Sandi Brankas Master (Target 15)",
    missionType: "BINARY_CONVERT",
    storyPrompt: "Kunci brankas utama membutuhkan nilai biner maksimal 4-bit yaitu angka 15!",
    targetDecimal: 15,
    bitsCount: 4,
    hint: "15 adalah penjumlahan dari 8 + 4 + 2 + 1. Semua saklar harus dinyalakan (1111)!",
    cyberFact: "Selamat! Kamu telah menguasai dasar proteksi siber yang sama dengan yang dipelajari mahasiswa ilmu komputer!",
  },
];

// ==========================================
// DATASET ROBOT PUSTAKAWAN: SORTING & SEARCHING
// ==========================================

export interface SortingLevel {
  levelNumber: number;
  title: string;
  mode: "SORT" | "BINARY_SEARCH";
  storyPrompt: string;
  initialBooks: number[];
  targetBookNumber?: number; // for binary search
  minSearch?: number;
  maxSearch?: number;
  hint: string;
  funFact: string;
}

export const SORTING_LIBRARIAN_LEVELS: SortingLevel[] = [
  {
    levelNumber: 1,
    title: "Rak 01: Tiga Buku Acak",
    mode: "SORT",
    storyPrompt: "Susun 3 buku koding bernomor [5, 2, 8] dari nomor terkecil ke terbesar!",
    initialBooks: [5, 2, 8],
    hint: "Tukar buku nomor 5 dan 2 agar urutan menjadi [2, 5, 8]!",
    funFact: "Algoritma pertukaran dua angka bersebelahan ini disebut 'Bubble Sort' (Pengurutan Gelembung)!",
  },
  {
    levelNumber: 2,
    title: "Rak 02: Empat Buku Matematika",
    mode: "SORT",
    storyPrompt: "Rapikan 4 buku bernomor [7, 3, 9, 1] agar berurutan naik!",
    initialBooks: [7, 3, 9, 1],
    hint: "Buku bernomor 1 harus kamu geser ke paling kiri melalui pertukaran bertahap!",
    funFact: "Database Google dan YouTube mengurutkan miliaran video setiap detik menggunakan algoritma sorting canggih!",
  },
  {
    levelNumber: 3,
    title: "Rak 03: Lima Buku Ensiklopedia",
    mode: "SORT",
    storyPrompt: "Tantangan Master Sort! Susun 5 buku [4, 1, 5, 2, 3] menjadi [1, 2, 3, 4, 5]!",
    initialBooks: [4, 1, 5, 2, 3],
    hint: "Fokus tempatkan angka 1 di posisi pertama, lalu angka 2, 3, 4, dan 5!",
    funFact: "Pengurutan data membuat komputer bisa mencari informasi seribu kali lebih cepat dibanding mencari di data acak.",
  },
  {
    levelNumber: 4,
    title: "Rak 04: Detektif Buku Cepat (1 - 20)",
    mode: "BINARY_SEARCH",
    storyPrompt: "Robo-Lib menyembunyikan nomor buku rahasia antara 1 sampai 20. Tebak nomornya dengan petunjuk 'Terlalu Tinggi' atau 'Terlalu Rendah'!",
    initialBooks: [],
    targetBookNumber: 13,
    minSearch: 1,
    maxSearch: 20,
    hint: "Trik Binary Search: Mulailah menebak angka tengah yaitu 10. Jika terlalu rendah, tebak antara 11 - 20!",
    funFact: "Dengan Binary Search, kamu bisa menemukan 1 angka dari 1.000.000 angka hanya dalam maksimal 20 kali tebakan!",
  },
  {
    levelNumber: 5,
    title: "Rak 05: Master Binary Search (1 - 100)",
    mode: "BINARY_SEARCH",
    storyPrompt: "Pencarian buku arsip legendaris antara nomor 1 sampai 100! Gunakan strategi bagi-dua untuk menemukannya!",
    initialBooks: [],
    targetBookNumber: 68,
    minSearch: 1,
    maxSearch: 100,
    hint: "Tebak nilai tengah: 50. Jika terlalu rendah, tebak antara 51-100 (misal 75). Terus potong setengah!",
    funFact: "Algoritma pencarian inilah yang membuat mesin pencari seperti Google bisa menemukan jutaan web dalam 0.05 detik!",
  },
];

// ==========================================
// DATASET AI VISION TRAINER: KLASIFIKASI CILIK
// ==========================================

export interface AiTrainerLevel {
  levelNumber: number;
  title: string;
  storyPrompt: string;
  questionLabel: string; // Pertanyaan cabang pohon keputusan
  options: {
    yesLabel: string; // Klasifikasi jika Ya
    noLabel: string; // Klasifikasi jika Tidak
  };
  sampleCards: Array<{
    name: string;
    hasFeature: boolean; // Nilai fitur (true = Ya, false = Tidak)
    category: string;
    icon: string;
  }>;
  hint: string;
  aiFact: string;
}

export const AI_TRAINER_LEVELS: AiTrainerLevel[] = [
  {
    levelNumber: 1,
    title: "Model 01: Burung vs Ikan",
    storyPrompt: "Ajarkan AI membedakan Burung dan Ikan dengan memilih fitur fisik yang tepat!",
    questionLabel: "Apakah makhluk ini bisa terbang di udara?",
    options: {
      yesLabel: "Burung",
      noLabel: "Ikan",
    },
    sampleCards: [
      { name: "Burung Elang", hasFeature: true, category: "Burung", icon: "🦅" },
      { name: "Ikan Lumba-lumba", hasFeature: false, category: "Ikan", icon: "🐬" },
      { name: "Burung Kutilang", hasFeature: true, category: "Burung", icon: "🐦" },
      { name: "Ikan Badut (Nemo)", hasFeature: false, category: "Ikan", icon: "🐠" },
    ],
    hint: "Burung memiliki sayap dan bisa terbang (Ya), sedangkan ikan berenang di dalam air (Tidak)!",
    aiFact: "Dalam Machine Learning, proses memilih ciri khas unik seperti 'bisa terbang' disebut Feature Engineering!",
  },
  {
    levelNumber: 2,
    title: "Model 02: Mobil vs Kapal Laut",
    storyPrompt: "Latih mobil otonom mengenali jenis kendaraan darat vs kendaraan air!",
    questionLabel: "Apakah kendaraan ini melaju di atas air?",
    options: {
      yesLabel: "Kapal Laut",
      noLabel: "Mobil Darat",
    },
    sampleCards: [
      { name: "Kapal Feri", hasFeature: true, category: "Kapal Laut", icon: "🚢" },
      { name: "Mobil Sedan", hasFeature: false, category: "Mobil Darat", icon: "🚗" },
      { name: "Perahu Nelayan", hasFeature: true, category: "Kapal Laut", icon: "⛵" },
      { name: "Bus Sekolah", hasFeature: false, category: "Mobil Darat", icon: "🚌" },
    ],
    hint: "Kendaraan yang berjalan di air adalah Kapal Laut, kendaraan beroda di jalan raya adalah Mobil!",
    aiFact: "Kamera pada mobil pintar Tesla dan Waymo mengelompokkan kendaraan di sekitar dengan ribuan pohon keputusan!",
  },
  {
    levelNumber: 3,
    title: "Model 03: Buah vs Sayuran Hijau",
    storyPrompt: "Buat sistem pemilah makanan otomatis untuk kantin sehat sekolah!",
    questionLabel: "Apakah memiliki biji di bagian dalam dagingnya?",
    options: {
      yesLabel: "Buah-buahan",
      noLabel: "Sayuran Daun",
    },
    sampleCards: [
      { name: "Apel Merah", hasFeature: true, category: "Buah-buahan", icon: "🍎" },
      { name: "Bayam Hijau", hasFeature: false, category: "Sayuran Daun", icon: "🥬" },
      { name: "Semangka Segar", hasFeature: true, category: "Buah-buahan", icon: "🍉" },
      { name: "Brokoli Sehat", hasFeature: false, category: "Sayuran Daun", icon: "🥦" },
    ],
    hint: "Secara botani, tanaman berbiji adalah buah (Ya), sedangkan batang dan daun adalah sayur (Tidak)!",
    aiFact: "Robot di perkebunan modern menggunakan kamera AI untuk memetik buah matang secara otomatis tanpa merusak pohonnya!",
  },
  {
    levelNumber: 4,
    title: "Model 04: Robot Otomatis vs Manusia",
    storyPrompt: "Sistem gerbang sekolah perlu membedakan pengunjung manusia dan robot asisten!",
    questionLabel: "Apakah membutuhkan daya baterai atau listrik untuk bergerak?",
    options: {
      yesLabel: "Robot Otomatis",
      noLabel: "Manusia",
    },
    sampleCards: [
      { name: "Robo-231", hasFeature: true, category: "Robot Otomatis", icon: "🤖" },
      { name: "Siswa SD", hasFeature: false, category: "Manusia", icon: "👦" },
      { name: "Drone Patroli", hasFeature: true, category: "Robot Otomatis", icon: "🛸" },
      { name: "Ibu Guru", hasFeature: false, category: "Manusia", icon: "👩‍🏫" },
    ],
    hint: "Robot bekerja menggunakan sirkuit elektronik dan baterai (Ya), sedangkan manusia bernapas dan makan (Tidak)!",
    aiFact: "Sistem verifikasi 'Captcha' di internet (pilih gambar lampu lalu lintas) digunakan untuk memastikan kamu bukan robot!",
  },
  {
    levelNumber: 5,
    title: "Model 05: Hewan Darat vs Hewan Laut",
    storyPrompt: "Ujian Kelulusan Insinyur AI! Buat klasifikasi habitat untuk museum biologi digital!",
    questionLabel: "Apakah bernapas menggunakan insang?",
    options: {
      yesLabel: "Hewan Laut",
      noLabel: "Hewan Darat",
    },
    sampleCards: [
      { name: "Ikan Hiu", hasFeature: true, category: "Hewan Laut", icon: "🦈" },
      { name: "Kucing Lucu", hasFeature: false, category: "Hewan Darat", icon: "🐱" },
      { name: "Ikan Pari", hasFeature: true, category: "Hewan Laut", icon: "🐡" },
      { name: "Kelinci Putih", hasFeature: false, category: "Hewan Darat", icon: "🐰" },
    ],
    hint: "Insang digunakan untuk bernapas di dalam air oleh hewan laut. Hewan darat menggunakan paru-paru!",
    aiFact: "Hebat! Model AI Decision Tree buatanmu berhasil mencapai akurasi 100% pada semua data validasi!",
  },
];

// ==========================================
// DATASET UPCOMING / COMING SOON GAMES
// ==========================================

export interface UpcomingGame {
  id: string;
  title: string;
  collaborationSubject: string; // e.g. "Matematika x Koding"
  badgeColor: string;
  themeColor: string;
  ageRecommendation: string;
  teaserSubtitle: string;
  teaserLore: string;
  skillsPreview: string[];
  sneakPeekQuote: string;
  releaseTarget: string;
}

export const UPCOMING_GAMES: UpcomingGame[] = [
  {
    id: "geometry-turtle",
    title: "Geometri Robotika: Labirin Sudut Derajat",
    collaborationSubject: "Matematika x Koding",
    badgeColor: "bg-blue-500/20 text-blue-300 border-blue-500/30",
    themeColor: "from-blue-600 via-indigo-600 to-purple-600",
    ageRecommendation: "9 – 12 Tahun (Kelas 4 – 6 SD)",
    teaserSubtitle: "Seni Sudut Derajat (90°, 45°, 180°), Keliling & Bangun Datar",
    teaserLore: "Robo-Painter ingin melukis pola geometri rahasia seperti bintang berlian, segi enam beraturan, dan segitiga sama sisi di lapangan sekolah SDN 231! Bantu ia menghitung sudut putaran matematika dan mengulang garis secara presisi layaknya arsitek cilik!",
    skillsPreview: [
      "Sudut & Derajat Matematika (90°, 45°, 180°)",
      "Turtle Graphics Vector Code",
      "Perhitungan Keliling Bangun Datar",
      "Looping Pola Simetris",
    ],
    sneakPeekQuote: "Siapkan penggaris dan busur derajat logikamu! Kamu akan membuat karya seni geometris super megah hanya dengan 3 baris kode perulangan!",
    releaseTarget: "Segera Hadir • Semester 2",
  },
  {
    id: "nlp-detective",
    title: "Detektif Bahasa: Otak Percakapan AI (NLP Cilik)",
    collaborationSubject: "Bahasa Indonesia x Koding",
    badgeColor: "bg-rose-500/20 text-rose-300 border-rose-500/30",
    themeColor: "from-rose-600 via-pink-600 to-amber-600",
    ageRecommendation: "9 – 12 Tahun (Kelas 4 – 6 SD)",
    teaserSubtitle: "Struktur SPOK, Tokenisasi Kata & Kecerdasan Buatan Percakapan",
    teaserLore: "Robot asisten perpustakaan sekolah sedang belajar memahami dongeng dan percakapan ramah dengan siswa. Tapi kata-katanya masih terbalik dan salah tanda baca! Bantu AI memecah kalimat (Tokenizing), menyusun struktur Subjek-Predikat-Objek-Keterangan (SPOK), serta mengenali sinonim dan antonim agar ia bisa diajak mengobrol layaknya sahabat pintar!",
    skillsPreview: [
      "Analisis Tata Bahasa Kalimat (SPOK)",
      "Konsep Dasar NLP (Natural Language Processing)",
      "Pemisahan Kata & Tokenisasi Teks",
      "Kamus Leksikal & Sinonim-Antonim",
    ],
    sneakPeekQuote: "Ternyata asisten AI seperti ChatGPT belajar memahami bahasa manusia dengan aturan yang persis sama saat kita belajar Bahasa Indonesia di kelas!",
    releaseTarget: "Segera Hadir • Semester 2",
  },
  {
    id: "ecosystem-sim",
    title: "Ekosistem Simulator: Penjaga Hutan Tropis",
    collaborationSubject: "IPA Sains x Koding",
    badgeColor: "bg-emerald-500/20 text-emerald-300 border-emerald-500/30",
    themeColor: "from-emerald-600 via-teal-600 to-green-700",
    ageRecommendation: "9 – 12 Tahun (Kelas 4 – 6 SD)",
    teaserSubtitle: "Rantai Makanan, Variabel Suhu & Simulasi Kehidupan Alami",
    teaserLore: "Laboratorium sains digital sekolah membutuhkan penjaga biosfer! Rancang kode simulasi ekosistem alami: atur variabel suhu matahari, kadar air hujan, dan populasi rantai makanan. Jika populasi serangga terlalu banyak, gunakan logika kondisional (if-else) untuk memanggil burung pemangsa agar alam tetap seimbang!",
    skillsPreview: [
      "Rantai Makanan & Ekosistem Hayati IPA",
      "Variabel Keadaan Dinamis (State Variables)",
      "Logika Kondisional Keseimbangan Lingkungan",
      "Simulasi Siklus Berkelanjutan",
    ],
    sneakPeekQuote: "Rasakan serunya menjadi pengatur iklim bumi dengan koding! Satu perubahan variabel suhu bisa memicu reaksi berantai di seluruh hutan!",
    releaseTarget: "Segera Hadir • Semester 2",
  },
  {
    id: "symphony-coder",
    title: "Symphony Coder: Musisi Chiptune 8-Bit",
    collaborationSubject: "Seni Musik x Koding",
    badgeColor: "bg-purple-500/20 text-purple-300 border-purple-500/30",
    themeColor: "from-purple-600 via-fuchsia-600 to-indigo-600",
    ageRecommendation: "9 – 12 Tahun (Kelas 4 – 6 SD)",
    teaserSubtitle: "Tangga Nada Do-Re-Mi, Ketukan Birama & Generator Musik Loop",
    teaserLore: "Jadilah komposer musik digital cilik! Susun notasi tangga nada (Do, Re, Mi, Fa, Sol, La, Si), atur tempo ketukan birama (BPM), dan ciptakan melodi lagu tema game petualangan retro 8-bit yang seru dan menghentak menggunakan algoritma perulangan nada!",
    skillsPreview: [
      "Notasi Tangga Nada & Ketukan Birama Musik",
      "Frekuensi Suara & Gelombang Digital",
      "Algoritma Interval & Timer Musik",
      "Komposisi Kreatif Digital Chiptune",
    ],
    sneakPeekQuote: "Nggak perlu alat musik mahal—cukup baris balok kode untuk menciptakan lagu tema petualangan yang bikin teman-teman sekelas berdansa riang!",
    releaseTarget: "Segera Hadir • Semester 2",
  },
];



