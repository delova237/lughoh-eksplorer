# V32 — Adventure UI dan Maskot Lebah Nouri

## Arah visual

V32 mengganti identitas visual lama yang dominan biru-putih menjadi dunia petualangan edukasi yang cerah, ramah, dan berwarna. Referensi utama adalah screenshot UI yang disertakan pengguna.

- Sidebar menggunakan gradasi biru laut–toska (`#0E7490` sampai `#155E75`).
- Kanvas utama memakai gradasi langit biru muda dan mint dengan ornamen titik serta jalur peta putus-putus.
- Menu sidebar memakai tombol timbul berwarna: emas, hijau, ungu, oranye, dan toska.
- Kartu statistik Beranda memakai empat gradasi berbeda: oranye-merah, emas, biru, dan ungu.
- Kartu bab Beranda dan Peta Kuis memakai warna penuh, sudut membulat, ilustrasi tematik, serta bayangan timbul.
- Bedah Materi, Istima', Mini Games, kuis, hasil evaluasi, login, dan dashboard guru memakai token warna dan gaya tombol yang sama.
- Semua teks Arab tetap menggunakan Amiri/Naskh dan arah RTL yang telah digunakan materi sebelumnya.

## Maskot dan favicon

- Mengganti ilustrasi kunang-kunang biru sebelumnya dengan Nouri: lebah kuning-emas, sayap biru transparan, topi penjelajah, syal, dan tas kecil.
- `public/nouri-mascot.webp` dipakai sebagai gambar utama untuk sidebar, sapaan Beranda, profil kanan atas, kotak XP, login, Bedah Materi, Peta Kuis, Istima', Mini Games, dan identitas dashboard guru.
- `public/nouri-favicon.png` menjadi favicon dan Apple touch icon; `public/nouri-favicon.svg` diselaraskan sebagai alternatif.

## File utama yang berubah

- `src/App.tsx`: memakai aset Nouri yang sama di seluruh area; menambahkan Nouri besar pada sidebar, maskot di kotak XP, profil, sapaan, dan hero materi; memperbarui label maskot.
- `src/styles.css`: menambahkan sistem visual V32 dan responsive overrides untuk login, Beranda, Peta Kuis, Bedah Materi, Istima', Mini Games, kuis, hasil, dan dashboard guru.
- `index.html`: memperbarui theme color, favicon PNG/SVG, Apple touch icon, dan judul tab.
- `public/nouri-mascot.webp`, `public/nouri-mascot.png`, `public/nouri-favicon.png`, `public/nouri-favicon.svg`: aset maskot dan ikon tab.

## Fungsi yang dipertahankan

Perubahan V32 bersifat visual dan presentasional. Alur autentikasi Supabase V31, email tunggal Guru, verifikasi PIN, mode demo non-persisten, dashboard pemantauan guru, data materi, kuis, progres murid, Istima', dan mini games tidak diubah.

## Pemeriksaan

- Parser TypeScript: sintaks `App.tsx`, `Istima.tsx`, `MiniGames.tsx`, dan `NewGames.tsx` lolos.
- Parser CSS: tidak ditemukan error sintaks pada `styles.css`.
- `npm ci` mengalami timeout pada lingkungan kerja sehingga dependensi tidak lengkap; `npm run build` belum dapat diverifikasi.
- Screenshot browser headless tidak berhasil dijalankan di lingkungan ini. Karena itu, pemeriksaan akhir visual tetap perlu dilakukan setelah dependensi berhasil dipasang dan aplikasi dijalankan secara lokal atau di preview deployment.
