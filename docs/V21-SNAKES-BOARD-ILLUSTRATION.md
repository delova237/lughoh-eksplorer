# V21 — Revisi visual Ular Tangga Arab

## Arah visual
- Mengikuti referensi pengguna: papan permainan anak yang cerah, penuh warna, bersih, dan ramah.
- Palet utama toska/biru muda dan krem, petak membulat dengan bayangan lembut, bingkai hijau, dan dekorasi taman.
- Ular digambar sebagai kurva SVG halus dengan tubuh berwarna, pola, kepala bulat, mata, pipi, senyum, dan lidah kecil.
- Tangga digambar sebagai dua rel kayu dengan anak tangga sejajar, highlight, dan bayangan.
- Header papan menampilkan identitas permainan dan penanda START/FINISH.

## Aturan permainan yang dipertahankan
- Papan tetap 9×9 = 81 petak, nomor 1–81.
- Satu papan utama tanpa sistem level.
- Pengaturan 1–4 pemain dan nama pemain; satu pemain bermain melawan Bot AI.
- Pemain wajib menjawab satu kuis sebelum dadu dibuka. Jawaban salah melewatkan giliran.
- Tangga menaikkan bidak, ular menurunkan bidak, dan kemenangan di petak 81 memberikan +20 XP.

## Implementasi
- SVG ular dan tangga dirender di atas grid 81 petak agar tetap responsif dan interaktif.
- Tile number, token, dan kontrol permainan tetap berupa elemen DOM terpisah; gambar papan bukan satu gambar statis.
- CSS visual baru ditambahkan sebagai override V21 agar mekanik, ID game, progres, dan autentikasi tidak berubah.
- Root project dan folder `al-lughah-explorer/` disinkronkan pada `src/MiniGames.tsx` dan `src/styles.css`.

## Validasi
- Transpilasi sintaks TSX dengan TypeScript `transpileModule`: 0 diagnostic.
- Build Vite penuh dan browser playtest belum dilakukan karena dependensi proyek tidak tersedia di lingkungan ini.
