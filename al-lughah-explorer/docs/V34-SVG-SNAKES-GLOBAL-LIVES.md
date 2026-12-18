# V34 — Ular Tangga SVG dan lima nyawa global

## Perubahan
- Papan Ular Tangga tetap 10 × 10 dengan penomoran zigzag dari petak 1 hingga 100. Semua enam koneksi ular dan enam tangga asli dipertahankan. Ilustrasi raster digantikan dengan SVG vektor terpisah yang tidak menangkap interaksi, dengan badan tebal meruncing, gradien, belang, kepala, mata bercahaya, pipi, lidah, dan bayangan lembut.
- Papan tetap persegi dan disesuaikan untuk layar penuh/mobil. Nomor dan pion berada pada lapisan yang dapat terlihat di atas ilustrasi.
- Hub kembali menampilkan 10 permainan. Explorer Map memakai lima bilik dari implementasi LapanganGame; Stickman Dash memakai arena terbang empat pilihan. ID lama `map` dan `stickman` kembali digunakan untuk kompatibilitas progres.
- `GameSession.tsx` menyediakan `MAX_LIVES = 5`, kontrol sesi, dan pembersihan timer tertunda ketika sesi dihentikan. Header bersama menampilkan tepat 5 hati, termasuk hati redup serta animasi shake dan umpan balik suara saat kehilangan nyawa.
- Saat nyawa 0, permainan aktif dilepas sehingga timer, animasi dan input karakter berhenti. Tombol **Ulang dari Awal** memasang ulang game di level yang sama dengan lima nyawa dan state awal. Progres level yang sebelumnya disimpan tidak dihapus; XP tetap mengikuti sistem penghargaan yang sudah ada.
- Dalam mode Ular Tangga multipemain, lima nyawa adalah satu kumpulan untuk seluruh pemain manusia di sesi tersebut. Bot tidak mengurangi nyawa pemain. Salah kuis atau mendarat di kepala ular mengurangi satu nyawa. Reset mempertahankan nama/roster pemain tetapi semua pion kembali ke petak 1, giliran pertama, skor 0, dadu 1 dan terkunci sampai kuis dijawab benar.
- Waktu habis pada Memory Cards/Escape Room memakai satu nyawa dan mengulang hitungan waktu jika nyawa belum habis. Game Over penuh mengulang timer, skor/streak, ronde, lokasi, dan papan dari awal.
- Block Blast memeriksa balok pengecoh dan posisi kata RTL yang tidak tepat, tanpa menghukum aksi undo/reset papan sebagian. Word Hunt mendukung tap awal/akhir dan drag; input garis yang tidak lurus atau kata yang salah mengurangi nyawa.

## Berkas utama yang berubah
- `src/GameSession.tsx` (baru)
- `src/SnakeArtwork.tsx` (baru)
- `src/MiniGames.tsx`
- `src/NewGames.tsx`
- `src/styles.css`

Salinan proyek pada folder `al-lughah-explorer/` memiliki pembaruan yang sama.

## Validasi
- `npm ci`, `npm run build` (TypeScript + Vite) berhasil. Vite memberi peringatan ukuran chunk JavaScript, bukan kegagalan build.
- Uji Chromium headless: seluruh 10 mini game dimulai dengan 5 nyawa, kehilangan nyawa satu per satu hingga 0, menampilkan Game Over, dan tombol ulang mengembalikan ke 5.
- Ular Tangga: jawaban benar tidak mengurangi nyawa, dadu memindahkan pion, kemudian Game Over mengembalikan pion ke petak 1 dan mengunci dadu.
- Block Blast: penyusunan kalimat RTL yang tepat melanjutkan ronde tanpa mengurangi nyawa.
- Escape Room: timer awal kembali setelah Game Over.
- Tampilan papan desktop dan viewport HP diperiksa. Tidak ada page error pada skenario pengujian tersebut.
