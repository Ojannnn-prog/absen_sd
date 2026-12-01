# Sistem Absensi Digital, Gamifikasi, LMS & Raport — SDN 231 Sukaasih

Platform web & mobile (Android) terpadu untuk **SDN 231 Sukaasih** yang menggabungkan sistem absensi digital berbasis **QR Code & Face Recognition AI**, **Learning Management System (LMS)** interaktif, **Raport PDF otomatis**, **Gamifikasi belajar**, serta **Asisten AI (TemanMu)** dalam satu antarmuka *Soft UI Light* dengan navigasi *sidebar* responsif.

---

## Daftar Isi

- [Fitur Utama Berdasarkan Peran](#fitur-utama-berdasarkan-peran)
- [Sistem Penilaian & Raport PDF](#sistem-penilaian--raport-pdf)
- [Keamanan & Isolasi Akses](#keamanan--isolasi-akses)
- [Teknologi yang Digunakan](#teknologi-yang-digunakan)
- [Struktur Direktori](#struktur-direktori)
- [Instalasi & Menjalankan Secara Lokal](#instalasi--menjalankan-secara-lokal)
- [Variabel Lingkungan (.env)](#variabel-lingkungan-env)
- [Skrip Tersedia](#skrip-tersedia)

---

## Fitur Utama Berdasarkan Peran

### 1. Halaman Publik & Layanan Umum
- **Beranda & Papan Pengumuman**: Menampilkan pengumuman resmi sekolah (HTML tersanitasi) serta **Leaderboard** peringkat siswa aktif.
- **TemanMu AI (`/temanmu`)**: Asisten belajar cerdas berbasis LLM (OpenRouter API) yang dilengkapi penyimpanan riwayat percakapan per pengguna (`TemanMuConversation` & `TemanMuMessage`) dan pembatasan laju permintaan (*rate limit*).
- **Download APK Android (`/download`)**: Halaman distribusi aplikasi Android resmi (`@capacitor/android`) lengkap dengan statistik jumlah unduhan (`AppDownloadLog`) dan ulasan pengguna (`AppReview`).

### 2. Portal Siswa (`/student`)
- **Profil, KTA QR & Biometrik Wajah (`/student`)**: Kartu Tanda Anggota digital dengan QR Code unik (`studentCode`), pendaftaran foto/descriptor wajah AI (`@vladmandic/face-api`), rekap kehadiran pribadi, dan pergantian password.
- **Gamifikasi, Poin & Toko Virtual**: Perolehan poin otomatis dari kehadiran (`Hadir`), penyelesaian materi, dan kelulusan kuis; dapat ditukarkan dengan tema tampilan, Avatar Pass/kostumisasi avatar (`@dicebear/core`), serta Titel kehormatan.
- **Ruang Belajar / LMS (`/student/course`)**: Akses materi pembelajaran terurut (*Text*, *Photo*, *Video*, *Audio*) dan pengerjaan **Quiz interaktif** langsung di aplikasi.
- **Game Lab Koding & AI (`/student/games`)**: Arena belajar logika & pemrograman dengan 7 permainan edukatif (termasuk *Petualangan Robot Logika*, *Detektif Bug*, *Python Syntax Runner*, *Pixel Artist*, *Cyber Guard*, *Sorting Librarian*, dan *AI Trainer*) serta pencatatan progres bintang & skor per level.
- **Kartu Koleksi IT / Flash Card (`/student/flashcards`)**: Album digital berisi 30 kartu pengetahuan IT & koding dengan fitur klaim harian (*Daily Login*) menggunakan transaksi basis data yang aman.
- **Lab Maya AI (`/student/ai-lab`)**: Laboratorium mini interaktif untuk mengenal konsep dasar AI (anotasi data, pengenalan pola, dan latihan menggambar).

### 3. Portal Wali Kelas / Guru (`/teacher`)
> Seluruh data siswa, absensi, dan raport untuk peran guru **terisolasi di server** sesuai kelas pengampunya (`classGroup`: `6A`, `6B`, atau `6C`).
- **Dasbor Guru & Kelola Siswa (`/teacher`, `/teacher/student`)**: Pantauan kehadiran harian kelas, CRUD siswa khusus kelasnya, cetak QR/KTA, dan ekspor laporan kehadiran ke Excel (`.xlsx`).
- **Scanner Absensi Kelas (`/teacher/scanner`)**: Pemindaian kehadiran cepat menggunakan **QR Code Scanner** (`html5-qrcode`) maupun **Face Recognition AI** (`@vladmandic/face-api`) beserta absensi manual (*Hadir*, *Izin*, *Absen*).
- **Raport LMS Kelas (`/teacher/raport`)**: Memantau nilai kuis siswa di kelasnya, menginput **Catatan & Masukan Guru untuk Orang Tua/Siswa** (`StudentReportNote`), dan mengunduh raport dalam format PDF.
- **Modul Referensi Guru (`/teacher/references`)**: Akses materi referensi guru beserta catatan pribadi guru (`TeacherReferenceNote`).

### 4. Portal Administrator (`/admin`)
- **Dasbor Eksekutif (`/admin`)**: Statistik kehadiran seluruh kelas (`6A`, `6B`, `6C`), grafik tren kehadiran (`recharts`), dan manajemen Pengumuman Sekolah.
- **Kelola Siswa & Guru (`/admin/student`, `/admin/teacher`)**: Manajemen penuh akun guru (NIP, penugasan wali kelas) dan siswa (termasuk filter tab per kelas, *Bulk Move Class*, impor/ekspor Excel massal).
- **Sumber Belajar & Quiz LMS (`/admin/resources`)**: Mengelola modul materi (Text/Photo/Video/Audio/Quiz), kolom **Mata Pelajaran (`subject`)**, durasi, urutan materi, dan butir soal kuis.
- **Pusat Raport LMS (`/admin/raport`)**: Mengisi masukan raport dari sisi Admin dan mengekspor Raport PDF baik **per siswa**, **siswa terpilih**, maupun **seluruh kelas dalam 1 dokumen PDF utuh** (terpisah per kelas `6A -> 6B -> 6C` dengan halaman pembatas kelas).
- **Modul Referensi (`/admin/references`) & Scanner Utama (`/admin/scanner`)**: Pengelolaan file referensi guru dan pemindaian absensi lintas kelas.

---

## Sistem Penilaian & Raport PDF

Perhitungan raport LMS didefinisikan di `src/lib/grading.ts` dan dirender ke PDF A4 melalui `src/lib/raportPdf.ts` (`jspdf` + `jspdf-autotable`):

- **Skema Nilai Quiz (Best Score)**: Jika siswa mengulang kuis lebih dari satu kali, sistem otomatis mengambil **nilai tertinggi** pada kuis tersebut.
- **Kuis Belum Dikerjakan**: Kuis aktif pada LMS yang belum dikerjakan siswa tetap dicantumkan pada tabel raport dengan nilai `-` dan keterangan **"Belum mengerjakan quiz"** agar orang tua/wali mengetahui kelengkapan tugas anak.
- **Nilai Akhir Dinamis**: Dihitung dari rata-rata total keseluruhan kuis aktif di LMS (jika jumlah kuis bertambah, pembagi rata-rata ikut menyesuaikan otomatis).
- **Konversi Predikat**:
  | Rentang Nilai | Predikat | Keterangan |
  | :---: | :---: | :--- |
  | `90 – 100` | **A** | Sangat Baik |
  | `70 – 89` | **B** | Baik |
  | `60 – 69` | **C** | Cukup |
  | `0 – 59` | **D** | Perlu Bimbingan |
  | Belum dikerjakan | **`-`** | Belum Mengerjakan Quiz |

---

## Keamanan & Isolasi Akses

- **Autentikasi Sesi**: Menggunakan JWT bertanda tangan dalam cookie `HttpOnly` (`jose`) dan password ter-hash (`bcryptjs`).
- **Role-Based Access Control & Class Isolation**: Server Action dan Route Handler memverifikasi sesi serta membatasi akses guru agar hanya mengelola siswa pada `classGroup`-nya.
- **Sanitasi Konten**: Konten pengumuman HTML disaring di sisi server dan klien menggunakan `sanitize-html` (`src/lib/sanitize.ts`) untuk mencegah injeksi XSS.
- **Integritas Quiz & Poin**:
  - Kunci jawaban (`correctAnswer`) tidak dikirim ke klien untuk kuis yang belum lulus.
  - Pengiriman kuis yang sudah berstatus lulus diblokir melalui transaksi Prisma (`Serializable`) guna mencegah duplikasi poin, dan endpoint `markAsCompleted` tidak berlaku untuk resource bertipe `Quiz`.
  - Perhitungan poin siswa dihitung terpusat berdasarkan kuis unik yang lulus (`src/lib/points.ts`).
- **Rate Limiting**: Perlindungan laju permintaan diterapkan pada fitur AI TemanMu (`src/lib/ai-rate-limit.ts`) serta pelacakan unduhan/ulasan aplikasi (`src/lib/rate-limit.ts`).

---

## Teknologi yang Digunakan

| Kategori | Teknologi |
| :--- | :--- |
| **Framework** | Next.js `16.2.11` (App Router, Turbopack, Server Actions), React `19.2.4`, TypeScript `5` |
| **Styling & UI** | Tailwind CSS `v4`, `lucide-react`, `react-hot-toast`, `recharts` |
| **Database & ORM** | PostgreSQL (kompatibel Neon Serverless & `pg` Pool), Prisma ORM `7.9.0` (`@prisma/adapter-pg`, `@prisma/adapter-neon`) |
| **Autentikasi & Keamanan** | `jose`, `bcryptjs`, `sanitize-html` |
| **Biometrik & QR** | `@vladmandic/face-api`, `qrcode`, `html5-qrcode` |
| **Dokumen & Ekspor** | `jspdf`, `jspdf-autotable`, `html2canvas`, `xlsx` |
| **Mobile Wrapper** | Capacitor (`@capacitor/core`, `@capacitor/android`) |

---

## Struktur Direktori

```text
├── prisma/
│   └── schema.prisma            # Skema model PostgreSQL (Admin, Teacher, Student, Attendance, LMS, Quiz, Games, FlashCard, Raport)
├── public/                      # Aset statis, model face-api, dan unduhan APK
├── src/
│   ├── app/
│   │   ├── actions/             # Server Actions bersama (raport, games, flashcards, face, marketplace)
│   │   ├── admin/               # Halaman & actions Administrator (dasbor, siswa, guru, resources, raport, references, scanner)
│   │   ├── api/                 # API Routes (auth, leaderboard, student shop, temanmu AI)
│   │   ├── download/            # Halaman unduh APK Android & ulasan
│   │   ├── login/               # Halaman login multi-role
│   │   ├── student/             # Portal siswa (profil, course/quiz, games, flashcards, ai-lab)
│   │   ├── teacher/             # Portal wali kelas (dasbor, siswa, scanner, raport, references)
│   │   └── temanmu/             # Antarmuka chat asisten AI TemanMu
│   ├── components/              # Komponen UI bersama (Navbar sidebar, RaportCenterClient, AnnouncementBoard, dll.)
│   └── lib/                     # Utilitas inti (prisma, auth, grading, points, raportPdf, sanitize, rate-limit, gamesData, flashCardsData)
├── capacitor.config.ts          # Konfigurasi build Android Capacitor
├── next.config.ts               # Konfigurasi Next.js
└── package.json
```

---

## Instalasi & Menjalankan Secara Lokal

### 1. Prasyarat
- **Node.js** versi 20 atau lebih baru
- **Database PostgreSQL** (lokal atau Neon PostgreSQL)

### 2. Clone Repositori & Instal Dependensi
```bash
git clone https://github.com/Ojannnn-prog/absen_sd.git
cd absen_sd
npm install
```

### 3. Konfigurasi Database & Variabel Lingkungan
Salin `.env.example` menjadi `.env`, lalu sesuaikan nilainya (termasuk `DATABASE_URL` PostgreSQL Anda):
```bash
cp .env.example .env
```

### 4. Sinkronisasi Skema Prisma
```bash
npx prisma generate
npx prisma db push
```

### 5. Jalankan Server Pengembangan
```bash
npm run dev
```
Buka [http://localhost:3000](http://localhost:3000) di browser Anda.

---

## Variabel Lingkungan (`.env`)

| Variabel | Keterangan |
| :--- | :--- |
| `DATABASE_URL` | Connection string PostgreSQL (untuk koneksi Neon/TLS gunakan `sslmode=verify-full` bila diperlukan). |
| `JWT_SECRET` | Kunci rahasia acak minimal 32 karakter untuk menandatangani token sesi JWT. |
| `NEXT_PUBLIC_SITE_URL` | URL dasar situs untuk metadata dan pratinjau produksi. |
| `OPENROUTER_API_KEY` | API key OpenRouter khusus sisi server untuk asisten AI TemanMu. |
| `OPENROUTER_MODEL` | Nama model OpenRouter yang digunakan (contoh: `nvidia/nemotron-3.5-lightning:free`). |

---

## Skrip Tersedia

- `npm run dev` — Menjalankan server pengembangan Next.js.
- `npm run build` — Membangun aplikasi untuk produksi (`next build`).
- `npm run start` — Menjalankan server produksi dari hasil build (`next start`).
- `npm run lint` — Menjalankan pemeriksaan ESLint.
