# Al-Lughah Explorer — Sky Blue Edition

LMS pembelajaran bahasa Arab berbasis React, TypeScript, Vite, CSS responsif, dan Supabase.

## Pembaruan pada paket ini

- Identitas visual diperbarui dengan palet Sky Blue, cyan, ice blue, dan deep blue.
- Maskot Nouri diperkenalkan sebagai **Little Firefly**: kunang-kunang kecil pembawa lentera berbentuk bintang. Ilustrasi vektor Nouri dibuat langsung di komponen React agar dapat digunakan ulang dan tetap tajam.
- Pilihan role Guru dan Murid menggunakan ilustrasi karakter kecil, bukan ikon generik berukuran besar.
- Menu Kurikulum diganti menjadi **Learning Atlas**.
- Jawaban kuis dikunci setelah satu opsi dipilih; opsi lain tidak dapat ditekan setelah jawaban dikirim.
- Tombol **Ulangi kuis** tersedia untuk menghapus percobaan aktif pada tema tersebut dan memulai dari awal.
- Progres murid tetap memakai penyimpanan lokal dan sinkronisasi Supabase yang sudah ada.

## Catatan penting tentang materi Nahwu

PDF An-Nahwu Al-Wadhih belum disertakan dalam paket input yang tersedia saat revisi ini dibuat. Karena itu, materi enam tema lama belum diklaim sebagai pemetaan yang sudah diverifikasi terhadap kitab. Struktur Nahwu harus direvisi setelah PDF kitab diunggah dan ditelaah, agar urutan bab, subbab, contoh, dan latihan benar-benar mengikuti sumber utama.

Learning Atlas pada paket ini adalah penamaan dan fondasi navigasi; integrasi penuh peta kompetensi Nahwu–Istima–Kalam–Qira'ah–Kitabah, bank soal Istima tematik, dialog Kalam per tema dengan penilaian lahjah, analisis individual setiap opsi, serta beragam mini-game masih merupakan pekerjaan pengembangan lanjutan. Fitur perekaman Kalam saat ini hanya merekam dan memutar ulang audio di browser; belum ada penilaian makhraj/lahjah otomatis atau pengiriman rekaman ke guru.

## Menjalankan proyek

Persyaratan: Node.js 20.19+ atau 22.12+ dan npm.

```bash
npm install
npm run dev
```

## Akun demo

Mode demo aktif jika konfigurasi Supabase belum diisi.

- Murid: `murid@allughah.id`
- Guru: `guru@allughah.id`
- Kata sandi: `belajar123`

Akun demo hanya untuk pratinjau lokal dan tidak membagikan data antarperangkat.

## Mengaktifkan Supabase

1. Buat project di Supabase.
2. Jalankan `supabase/schema.sql` di SQL Editor.
3. Salin `.env.example` menjadi `.env`.
4. Isi `VITE_SUPABASE_URL` dan `VITE_SUPABASE_ANON_KEY`.
5. Untuk akun guru, administrator harus menetapkan role `teacher` pada tabel `profiles`.

Jangan pernah menaruh `service_role` key di frontend.

## Deploy ke GitHub dan Vercel

1. Unggah isi folder proyek ini ke repository GitHub (pastikan `package.json` berada di root).
2. Impor repository di Vercel.
3. Build command: `npm run build`.
4. Output directory: `dist`.
5. Jika menggunakan Supabase, tambahkan kedua environment variable di pengaturan Vercel.

## Keterbatasan yang diketahui

- Web Speech API dan suara Arab bergantung pada dukungan browser/perangkat.
- Audio Kalam belum dinilai otomatis dan belum tersimpan ke akun guru.
- Akun guru perlu dipromosikan administrator; pendaftaran guru publik tidak diaktifkan.
- Materi dan soal yang tersedia masih konten awal dan perlu ditinjau guru bahasa Arab sebelum digunakan sebagai asesmen resmi.
