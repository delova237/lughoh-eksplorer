# V24 — Navigasi langsung dan hover MENU BELAJAR

## MENU BELAJAR
- Beranda
- Bedah Materi
- Peta Kuis
- Istima
- Mini Games

Setiap menu dapat dibuka langsung dengan klik. Item navigasi memiliki hover biru muda, transisi halus, cursor pointer, indikator fokus keyboard, dan status halaman aktif yang tetap terlihat.

## Alur halaman
- Tidak ada tombol Next berantai dari Beranda ke Bedah Materi lalu ke Peta Kuis.
- Di bagian bawah Beranda, kartu hanya menampilkan tombol jika ada kuis yang benar-benar tersimpan untuk dilanjutkan.
- Jika belum ada kuis aktif, kartu memberi petunjuk untuk memilih halaman melalui MENU BELAJAR dan tidak mengarahkan ke halaman lain.
- Tombol aksi yang memang kontekstual tetap tersedia, misalnya membuka Bedah Materi dari kartu materi, membaca materi dari Peta Kuis, dan memulai kuis bab secara opsional.
- Tombol Sebelumnya/Lanjut di dalam sesi kuis dan Istima tetap dipertahankan karena merupakan kontrol internal aktivitas, bukan navigasi antarhalaman.

## Aksesibilitas
- `aria-current="page"` menandai menu yang sedang aktif.
- `:focus-visible` menampilkan ring fokus keyboard.
- Hover biru muda diterapkan pada item aktif maupun tidak aktif.

## File
- `src/App.tsx`
- `src/styles.css`
- Salinan deployment `al-lughah-explorer/src/App.tsx`
- Salinan deployment `al-lughah-explorer/src/styles.css`
