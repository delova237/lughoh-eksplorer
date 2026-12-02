# Al-Lughah Explorer

LMS gamifikasi pembelajaran bahasa Arab. Dibangun dengan React, TypeScript, Vite, CSS responsif, Supabase, dan Vercel.

## Struktur pembelajaran

- **Beranda:** sapaan personal, streak, XP, pencapaian, progres bab, kuis terakhir, dan ulasan ringkas materi Nahwu.
- **Learning Atlas:** tepat delapan bab Nahwu aktif, masing-masing 20 soal unik (160 soal), empat opsi jawaban, analisis setiap opsi, dan penguncian jawaban setelah dipilih.
- **Mini Games:** sepuluh permainan dengan 20 level independen per game (total 200 level). Level dibuka bertahap dari Easy sampai Expert dan progres setiap game tersimpan terpisah.
- **Istima:** delapan bab mengikuti Learning Atlas, masing-masing 10 soal audio (80 soal), empat opsi A–D, jawaban terkunci, dan analisis hanya untuk jawaban benar. Audio Arab mencoba pemutaran MP3 online dan memakai suara Arab perangkat sebagai fallback; layanan online tidak resmi dapat mengalami pembatasan.
- **Kalam:** menu dan fungsi Kalam telah dihapus dari aplikasi sesuai revisi.
- **Akun murid/guru:** Supabase untuk autentikasi dan sinkronisasi progres jika dikonfigurasi; mode demo lokal tersedia untuk pratinjau.

## Delapan bab Learning Atlas

1. Jumlah Ismiyyah
2. Jumlah Fi'liyyah
3. Kana wa Akhawatuha
4. Inna wa Akhawatuha
5. Zharaf Zaman dan Makan
6. Na't dan Man'ut
7. Mudhaf dan Mudhaf Ilaih
8. Tawaabi

## Sepuluh Mini Games

1. **Ular Tangga Arab** — board chaos 8×8/10×10, mode solo melawan bot nakal atau dua pemain, tangga, ular, petak jebakan, ranjau, tukar posisi, magnet, dan token Arab cepat.
2. **Explorer Map** — peta petualangan bercabang, fog of war, kompas, koin, gerbang Arab, jalur alternatif, dan peti harta.
3. **Word Match** — cocokkan kosakata Arab dengan arti/pasangannya melalui klik atau drag, chain combo, Freeze, dan Shuffle.
4. **Stickman Dash** — action runner tiga jalur dengan double jump, slide, tebas musuh, dash menembus gerbang, peluru, jebakan, streak api, dan high score.
5. **Block Blast** — survival puzzle grid 8×8 dengan baris tekanan yang naik, blok ranjau/terkunci, chain reaction, serta modifier Bomb 3×3, Row, dan Column.
6. **Block World** — pulau voxel, gerak penjelajah, tambang sumber daya berlabel Arab, crafting jembatan, dan pembangunan menara.
7. **Obby Quest** — platformer parkour dengan jurang, moving platform, bounce pad, checkpoint, dan pilihan kata di lintasan.
8. **Memory Cards** — kartu flip 3D, pasangan kosakata/kaidah, streak, Peek, dan timer.
9. **Word Hunt** — pencarian kata Arab dengan drag/swipe, highlight jalur, hint cahaya, bonus waktu, dan skor.
10. **Sentence Builder** — tile kata RTL yang dapat di-drag/tap, undo/clear, pemeriksaan otomatis, dan badge jabatan kata.

Setiap game memiliki level 1–20. Level 1–5 Easy, 6–10 Normal, 11–15 Hard, dan 16–20 Expert. Level berikutnya terbuka setelah level aktif diselesaikan. +20 XP diberikan ketika setiap level selesai untuk pertama kali; mengulang level yang sudah selesai tidak memberi XP ganda.

## Jalankan di komputer

Persyaratan: Node.js 20.19+ atau 22.12+ dan npm.

```bash
npm install
npm run dev
```

Buka URL lokal yang diberikan Vite.

## Akun demo

Mode demo aktif jika file `.env` belum diisi.

- Murid: `murid@allughah.id`
- Guru: `guru@allughah.id`
- Kata sandi keduanya: `belajar123`

Akun demo hanya untuk pratinjau lokal. Data demo tidak dibagikan antarpengguna/perangkat.

## Mengaktifkan Supabase

1. Buat project di Supabase.
2. Buka SQL Editor dan jalankan seluruh isi `supabase/schema.sql`.
3. Buat file `.env`.
4. Isi `VITE_SUPABASE_URL` dan `VITE_SUPABASE_ANON_KEY`.
5. Jalankan ulang `npm run dev`.
6. Buat akun murid dari halaman daftar.
7. Untuk akun guru, buat akun terlebih dahulu, lalu promosikan role melalui SQL Editor sesuai petunjuk pada `supabase/schema.sql`.

Jangan pernah menaruh `service_role` key di frontend. Gunakan hanya anon/publishable key.

## Catatan kaidah

- Kana wa Akhawatuha: isim Kana marfu' dan khabar Kana manshub.
- Inna wa Akhawatuha: isim Inna manshub dan khabar Inna marfu'.

Materi tetap perlu dicocokkan dengan PDF An-Nahwu Al-Wadhih sebelum publikasi akademik.


## Istima V6 deployment verification
After uploading this ZIP, confirm the GitHub `src/Istima.tsx` file contains the text `ANALISIS JAWABAN`. If the live page still shows `Jawaban sudah dikunci`, Vercel is serving an older deployment or a different Root Directory/branch. In V6, that lock-note text is not part of the Istima component.


## V7 deployment note (important)
This ZIP deliberately contains two synchronized copies:
- Project root files (`src/`, `package.json`, `index.html`, etc.)
- The same current project under `al-lughah-explorer/`

The GitHub repository currently contains both locations, and the Vercel project has previously been configured with Root Directory `al-lughah-explorer`. Extract this ZIP at the repository root and allow it to overwrite both copies. This ensures Vercel builds the corrected nested copy even if Root Directory remains `al-lughah-explorer`.

## Quiz feedback behavior
- Correct response: displays a correct status and the question's explanation.
- Incorrect response: displays the correct option and the question's explanation.
- Distractor options are not individually analyzed.
- The answer remains one-attempt-only; no visible "jawaban terkunci" message is shown.


## V8 — Peta Kuis and Qira'ah chapter deepening
- Renamed the Learning Atlas navigation/page to **Peta Kuis Nahwu**.
- Desktop chapter cards use a four-column grid: Bab I–IV in the first row and Bab V–VIII in the second row.
- Homepage review-card action **Buka bab ini** opens a dedicated **Qira'ah** page instead of the quiz map.
- Qira'ah includes an Arabic reading passage with harakat, Indonesian translation, focused kaidah analysis, a worked example, and key takeaways for each of the eight chapters.
- The Qira'ah page includes a browser text-to-speech control and a clear **Mulai Kuis Bab** action.
- The Peta Kuis chapter cards also include a link to revisit the chapter's Qira'ah material.
- Existing quiz questions, answers, progress schema, XP, Supabase synchronization, Istima, and Mini Games are preserved. Kalam was removed in a later revision.
