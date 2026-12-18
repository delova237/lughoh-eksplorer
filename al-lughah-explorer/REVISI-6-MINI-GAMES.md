# Revisi Mini Games — 6 permainan (19 Desember 2026)

## Daftar aktif
Desktop (≥1024px): 3 kolom, 2 baris. Tablet (≥640px): 2 kolom; layar kecil: 1 kolom.
1. Ular Tangga Arab
2. Word Match
3. Sentence Builder (sebelumnya Block Blast)
4. Tebak Gambar
5. Memory Cards
6. Word Hunt

Sentence Builder versi lama, Arabic Escape Room, Explorer Map, dan Stickman Dash dihapus dari daftar, dispatcher game, dan komponen terkait. ID aktif permainan susun kalimat adalah `sentence-builder`; progres dari ID lama Block Blast (`blast`) dimigrasikan. Progres game yang dihapus tidak digunakan lagi. XP total dan progres materi belajar dipertahankan.

## Sentence Builder
- Papan 4×3 atau 5×3 untuk Easy, menyesuaikan panjang kalimat; tahap berikutnya 5–6 kolom × 4 baris.
- Susun balok dalam satu baris dari kanan ke kiri. Klik/pilih lalu tempatkan, atau drag-and-drop.
- Dua balok pengecoh pada Easy, tiga pada Medium, empat pada Hard/Expert.
- Font Arab `clamp(1.25rem, 2vw, 1.75rem)`, line-height 1.7; panel statistik dan terjemahan dipadatkan.
- Papan dan tray berdampingan pada desktop; ditumpuk pada layar berukuran kecil. Pada perangkat sangat sempit, area papan dapat digeser horizontal agar huruf tetap terbaca.
- Penempatan salah (pengecoh, sel terisi, posisi/urutan tidak valid) mengurangi satu nyawa, dan tidak mengubah susunan.
- Reset papan tidak memulihkan nyawa. Kelima nyawa habis → Game Over; tombol Ulang dari Awal memulai ulang ronde pertama pada level aktif dengan skor nol dan lima nyawa.
- Semua game aktif memakai GameSession global yang sudah tersedia.

## Menjalankan
Dari folder utama (folder yang memuat package.json dan package-lock.json):
```sh
npm ci
npm run dev
```
Build produksi: `npm run build`.
Tes regresi: `node tests/minigames-check.cjs`.

## Validasi
- TypeScript dan Vite build: berhasil (peringatan ukuran chunk >500 KB, bukan error).
- Pemeriksaan render statis enam kartu, migrasi progres, pemasangan hook nyawa dan validasi 70 ronde: berhasil.
- Pengujian visual/interaktif browser belum dijalankan karena executable Chromium tidak tersedia di lingkungan pemeriksaan.
- Folder proyek bersarang yang sudah ada dalam ZIP sumber diselaraskan dengan versi utama; tidak dibuat salinan baru tambahan selain struktur semula.


## Penyesuaian tingkat Easy (revisi 19 Desember 2026)
- **Word Hunt:** level 1–5 memakai papan 5×5, hanya 3 kata, susunan mendatar, dan petunjuk berupa arti bahasa Indonesia secara langsung.
- **Sentence Builder:** level 1–5 hanya satu ronde dengan kalimat sederhana **تَقْرَأُ فَاطِمَةُ الْكِتَابَ** (fi'il–fa'il–maf'ul bih), tanpa balok pengecoh.
- **Memory Cards:** level 1–5 hanya 3 pasangan (6 kartu).
- Tingkat Normal, Hard, dan Expert tetap menggunakan pengaturan progresi sebelumnya.


## Perombakan layout global Mini Games (19 Desember 2026)
- Dialog semua enam permainan dipindahkan ke `document.body` melalui React portal agar tidak terperangkap stacking context halaman, header sticky, atau sidebar.
- Dialog menggunakan satu area gulir pada konten; header permainan dan footer navigasi tetap terlihat.
- Latar belakang halaman dikunci saat dialog terbuka dan dipulihkan saat dialog ditutup.
- Posisi gulir konten direset ke atas ketika game, level, atau hasil berubah.
- Ukuran dialog, papan, panel instruksi, tombol, dan kelompok level disesuaikan untuk desktop, tablet, ponsel, serta layar pendek.
- Overlay menutup seluruh viewport, bukan hanya area setelah sidebar. Tidak ada lagi offset kiri khusus yang membuat header aplikasi berada di atas dialog.
