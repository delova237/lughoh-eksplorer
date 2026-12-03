# Al-Lughah Explorer

LMS gamifikasi pembelajaran bahasa Arab. Dibangun dengan React, TypeScript, Vite, CSS responsif, Supabase, dan Vercel.

## Struktur pembelajaran

- **Beranda:** sapaan personal, streak, XP, pencapaian, progres bab, kuis terakhir, dan ulasan ringkas materi Nahwu.
- **Learning Atlas:** tepat delapan bab Nahwu aktif, masing-masing 20 soal unik (160 soal), empat opsi jawaban, analisis setiap opsi, dan penguncian jawaban setelah dipilih.
- **Mini Games:** sepuluh permainan dengan progres tersimpan. Ular Tangga Arab memakai satu papan utama 81 petak; Explorer Map memiliki tiga dunia (Easy, Medium, Hard) yang terbuka bertahap; delapan game lainnya mempertahankan progres 20 level.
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

1. **Ular Tangga Arab (Board Adventure)** — satu papan pastel 9×9 bernomor 1–81 tanpa level. Pilih 1–4 pemain dan nama; mode satu pemain menambahkan Bot AI. Setiap giliran wajib menjawab satu kuis sebelum dadu terbuka. Jawaban salah melewatkan giliran; tangga menaikkan bidak dan ular menurunkannya.
2. **Explorer Map (Treasure Map)** — tiga peta voxel yang terhubung dan terbuka bertahap: Easy rumah ke sekolah, Medium sekolah ke perpustakaan/pasar, Hard kompleks kota. Jelajahi objek, buka area berkabut, dan kumpulkan mufradat dengan tombol panah/WASD atau joystick HP.
3. **Word Match (Pair the Words)** — cocokkan dua kolom kartu Arab dan arti Indonesia. Pasangan benar berubah hijau dan menambah poin; pasangan salah berkedip merah lalu permainan berlanjut tanpa game over atau timer.
4. **Stickman Dash (Party Challenge)** — stickman berlari pada lintasan, pertanyaan tampil di atas, dan tiga platform dengan opsi jawaban berada pada ketinggian berbeda. Pemain berpindah jalur lalu melompat untuk memilih jawaban; jawaban salah mengurangi nyawa.
5. **Block Blast (Block Puzzle)** — papan grid 8×8 berisi balok kata Arab. Drag/drop atau pilih balok lalu tempatkan pada satu baris dari kanan ke kiri untuk membentuk kalimat; baris yang membentuk target akan meledak dan menambah skor.
6. **Tebak Gambar (Picture Guess)** — teka-teki gabungan ikon/gambar yang menjadi petunjuk satu kalimat Arab. Pemain memilih kalimat berharakat yang tepat; setelah benar tampil arti dan penjelasan singkat.
7. **Obby Quest (Obstacle Course)** — setiap level memiliki lima map parkour berbeda. Lewati jurang, platform bergerak, rintangan rendah, dan bounce pad; setelah menyelesaikan tiap map, jawab satu kuis untuk membuka map berikutnya.
8. **Memory Cards (Memory Match)** — flip dua kartu untuk memasangkan mufradat Arab dengan arti Indonesia. Pasangan benar tetap terbuka dan menambah poin; pasangan salah tertutup kembali. Tidak ada batas waktu.
9. **Word Hunt (Word Search)** — kotak huruf Arab acak dengan petunjuk arti dan kalimat rumpang. Tarik garis mendatar, menurun, atau diagonal untuk menemukan mufradat; kata yang ditemukan di-highlight dan dicoret dari daftar.
10. **Sentence Builder (Build a Sentence)** — susun balok kata dari kanan ke kiri dengan tap/drag, undo, dan clear. Easy memiliki tiga ronde pemula: أَذْهَبُ إِلَى الْمَدْرَسَةِ, قَرَأَ الْوَلَدُ الْكِتَابَ, dan الْبَيْتُ كَبِيرٌ; level berikutnya meningkatkan struktur dan pengecoh.

Delapan Mini Games memakai level 1–20 dengan tingkat Easy, Normal, Hard, dan Expert. Explorer Map memiliki tiga peta Easy, Medium, dan Hard yang terbuka setelah peta sebelumnya selesai. Ular Tangga Arab hanya memiliki satu papan utama. +20 XP diberikan saat tantangan selesai untuk pertama kali; mengulang tantangan yang sudah selesai tidak memberi XP ganda.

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

## V17 update

See `docs/V17-LEVEL-STABILITY-AND-GAME-REVISIONS.md` for the latest mini-game mechanics, stable per-level question content, and verification notes.

## V18 mini-game update
See `docs/V18-FULLSCREEN-BOARD-EXPLORER.md` for the current fullscreen behavior and the revised Board Adventure, Explorer Map, Stickman Dash, Memory Cards, and Word Hunt mechanics.


## V19 — Pastel Board and Explorer Worlds
- Ular Tangga Arab: single 81-tile 9×9 pastel board, 1–4 named players, solo Bot AI, quiz-before-dice turn rule, ladder/snake effects, centered trophy celebration.
- Explorer Map: three locked/unlocked voxel worlds (Easy home-to-school, Medium school-to-library/market, Hard city complex), with connected routes, fog reveal, collectible vocabulary, keyboard and touch joystick controls.
- See `docs/V19-PASTEL-BOARD-AND-THREE-EXPLORER-WORLDS.md` for implementation and validation details.

## V20 — Identitas, autentikasi, dan Dashboard Guru
- Ikon Guru dan Murid kini berupa ilustrasi SVG berbeda: guru dewasa berkacamata/berkopiah membawa buku; murid lebih muda berseragam membawa buku/tas.
- Logo sidebar, logo login, logo modal, dan favicon menggunakan ikon Nouri yang selaras.
- Login guru menggunakan email + password saja (tanpa PIN), dengan role `teacher` yang diverifikasi dari profil Supabase. Password akun guru yang ditetapkan adalah `lovacantik` dan harus diatur pada akun melalui Supabase Auth.
- Pendaftaran mandiri guru ditutup. Akun guru yang sudah dibuat dapat langsung login tanpa mendaftar ulang.
- Demo guru/murid tanpa Supabase hanya berlaku selama sesi, tidak disimpan ke localStorage, dan tidak menulis progres ke database. Data contoh di dashboard demo diberi label simulasi dan bukan daftar murid resmi.
- Dashboard Guru hanya menampilkan pemantauan: jumlah murid, aktivitas 7 hari, total XP, progres Nahwu/Istima, dan riwayat penyelesaian materi/game. Navigasi kuis dan Mini Games disembunyikan untuk guru.
- Jalankan `supabase/migrations/20261203_teacher_dashboard.sql` pada SQL Editor agar kolom email profil dan pemantauan murid berjalan. Lihat `docs/V20-TEACHER-AUTH-AND-DASHBOARD.md` untuk langkah konfigurasi akun guru dan batasan keamanan.

## V21 — Visual Ular Tangga Arab
- Papan 81 petak tetap interaktif, tetapi visual diperbarui mengikuti referensi: petak toska/krem membulat, latar taman cerah, ular SVG berwarna dengan bentuk melengkung dan wajah ramah, serta tangga kayu dengan anak tangga rapi.
- Mekanik, nomor petak, giliran, kuis sebelum dadu, pemain 1–4, Bot AI, dan reward +20 XP dipertahankan.
- Lihat `docs/V21-SNAKES-BOARD-ILLUSTRATION.md`.


## V23 — MENU BELAJAR & BEDAH MATERI

- Menambahkan menu langsung **Bedah Materi** berisi indeks delapan bab Nahwu dan halaman detail tiap bab.
- Urutan menu murid: Beranda, Bedah Materi, Peta Kuis, Istima, Mini Games.
- Hover menu berwarna biru muda dengan transisi dan fokus keyboard.
- Menghapus istilah lama Pendalaman Materi dari tautan dan judul utama.
- Perpindahan antarbagian dilakukan melalui menu; tombol latihan pada detail materi tetap menjadi aksi opsional, bukan alur Next berantai.


## Revisi V28 — Ular Tangga
Ilustrasi ular klasik bersisik telah diintegrasikan langsung ke papan 81 petak menggunakan overlay PNG transparan (`public/snake-board-overlay.png`). Kepala dan ekor setiap ular disejajarkan dengan petak awal/akhir; angka petak dan bidak tetap berada di lapisan atas.
