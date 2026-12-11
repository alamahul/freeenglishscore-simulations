# EnglishScore Prep Studio

Aplikasi web belajar mandiri untuk persiapan ujian British Council EnglishScore Core Skills dan mata kuliah Praktikum Bahasa Inggris. Seluruh materi, latihan soal, transkrip, serta 50 audio MP3 tersusun dalam antarmuka fokus satu kartu atau satu soal per layar agar nyaman dipelajari tanpa perlu menggulir PDF panjang.

## Sumber Materi dan Data

Dataset pada aplikasi ini diekstrak langsung ke JSON dari tiga dokumen materi:

- **Bank soal resmi**: 200 soal latihan (`50 Grammar`, `50 Vocabulary`, `50 Reading`, `50 Listening`) beserta kunci jawaban, transkrip, dan 50 audio MP3 offline (`public/audio/`).
- **Materi perkuliahan Praktikum Bahasa Inggris**: aturan target minimal kelulusan **A2-260** (maksimal 4 kesempatan ujian), strategi Reading (A2-C1) dan Listening A2, teks beranotasi *Discourse Markers*, 53 latihan Reading tambahan, serta 4 lab visual Listening (`public/slides/`).
- **Validity Report Core Skills**: alur tes 40 menit, mekanisme jalur adaptif (`Lowest`, `Breakthrough+`, `Threshold+`, `Vantage+`), batas skor maksimum berdasarkan Part 1 Grammar & Vocabulary (`<150` maks `350`, `<250` maks `450`, `<350` dan `>=350` maks `599`), serta batas maksimal 2 kali pemutaran audio Listening.

## Fitur Utama

1. **Ringkasan & Target (`DashboardView`)**
   - Pelacakan progres pengerjaan untuk 253 soal dan penguasaan materi dasar G&V level A2-B1.
   - Pintasan peninjauan soal salah dan soal yang ditandai (*bookmark*).
   - Penyimpanan otomatis di `localStorage` dengan fitur ekspor dan impor backup JSON.
2. **Kartu Strategi (`StrategyCardsView`)**
   - 8 modul materi ringkas tanpa scroll panjang (MCQ A2, Sentence Rearrangement B1, 7 kategori Discourse Markers, Referencing & Theme-Rheme, Headings B2, Scanning C1, 7 Topik Listening A2, dan Peta Materi G&V).
   - Panel referensi kontrak perkuliahan dan tabel aturan *score cap* adaptif.
3. **Bank Latihan Terpadu (`PracticeView` & `QuestionCard`)**
   - Filter berdasarkan Skill, Level CEFR (`A2`, `B1`, `B2`, `C1`), Sumber (`EnglishScore Practice PDF` atau `Slide Praktikum Dosen`), dan Status (`Belum Dikerjakan` atau `Salah / Ditandai Saja`).
   - Susun kalimat interaktif berurutan (1, 2, 3) untuk soal Reading B1 *Sentence Ordering*.
   - Shortcut keyboard: angka `1-4` untuk memilih opsi dan tombol panah kiri/kanan untuk berpindah soal.
4. **Listening Studio (`ListeningStudioView`)**
   - Pemutar 50 audio MP3 offline dengan pengaturan kecepatan (`0.85x`, `1.0x`, `1.15x`) dan toggle **Mode Belajar** vs **Mode Ujian** (maksimal 2 kali putar, transkrip terkunci sebelum menjawab).
   - Lab visual slide dosen (*Travel Directions*, *Shopping Worksheet*, *Health & Medicine Labels*, dan *Work & Study*).
5. **Simulasi Adaptif 40 Menit (`MockTestView`)**
   - Simulasi 3 tahap berurutan: Tahap 1 G&V (24 soal proporsional A2-C1), Tahap 2 Reading sesuai jalur adaptif yang terbuka, dan Tahap 3 Listening (maksimal 2 kali putar per soal).
   - Perhitungan estimasi skor skala `0-599`, band CEFR, indikator pencapaian target `260`, serta daftar evaluasi jawaban salah.

## Struktur Direktori

```text
study-app/
├── public/
│   ├── audio/          # 50 file MP3 Listening offline
│   └── slides/         # Gambar materi dan latihan visual dari slide dosen
├── scripts/
│   ├── extract_data.py         # Ekstraktor soal EnglishScore PDF dan pengunduh MP3
│   └── build_praktikum_data.py # Penyusun dataset strategi dan latihan slide dosen
├── src/
│   ├── components/     # Komponen UI (Dashboard, StrategyCards, Practice, Listening, MockTest)
│   ├── data/           # Dataset JSON (englishscore_questions, praktikum_drills, strategies)
│   ├── lib/            # Loader dataset, mesin skoring adaptif, penyimpanan localStorage, unit test
│   ├── App.tsx
│   ├── index.css
│   └── types.ts
├── index.html
├── package.json
├── tsconfig.json
└── vite.config.ts
```

## Prasyarat dan Cara Menjalankan

- Node.js dan `pnpm`

Instal dependensi lalu jalankan server pengembangan lokal:

```powershell
pnpm install
pnpm dev
```

Perintah lain yang tersedia:

```powershell
pnpm lint       # Pemeriksaan ESLint
pnpm typecheck  # Pemeriksaan tipe TypeScript
pnpm test       # Menjalankan unit test dan test komponen dengan Vitest
pnpm build      # Kompilasi production build ke folder dist/
pnpm preview    # Menjalankan pratinjau hasil build lokal
```

## Lisensi

Proyek ini menggunakan lisensi [MIT](LICENSE).
