# Al-Lughah Explorer

LMS gamifikasi pembelajaran bahasa Arab. Dibangun dengan React, TypeScript, Vite, CSS responsif, Supabase, dan Vercel.

## Struktur pembelajaran terbaru

- **Beranda:** sapaan personal, streak, XP, pencapaian, progres bab, kuis terakhir, dan ulasan ringkas delapan materi Nahwu.
- **Learning Atlas:** delapan bab Nahwu aktif, masing-masing 20 soal unik (160 soal), empat opsi jawaban, analisis setiap opsi, dan penguncian jawaban setelah dipilih.
- **Bab IX dan Bab X:** kartu disiapkan tetapi dikunci sampai cakupan materi diberikan.
- **Mini Games:** sepuluh permainan edukatif: Ular Tangga Arab, Explorer Map, Word Match, Stickman Dash, Block Blast, Block World, Obby Quest, Memory Cards, Word Hunt, dan Sentence Builder.
- **Maharah Istima dan Kalam:** menu yang sudah ada dipertahankan untuk pengembangan dialog dan paket latihan tematik pada tahap berikutnya.
- **Akun murid/guru:** Supabase untuk autentikasi dan sinkronisasi progres jika dikonfigurasi; mode demo lokal tersedia untuk pratinjau.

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
3. Salin `.env.example` menjadi `.env`.
4. Isi `VITE_SUPABASE_URL` dan `VITE_SUPABASE_ANON_KEY`.
5. Jalankan ulang `npm run dev`.
6. Buat akun murid dari halaman daftar.
7. Untuk akun guru, buat akun terlebih dahulu, lalu promosikan role melalui SQL Editor sesuai petunjuk pada `supabase/schema.sql`.

Jangan pernah menaruh `service_role` key di frontend. Gunakan hanya anon/publishable key.

## Catatan materi

Peta Bab I–VIII disusun mengikuti cakupan yang diberikan pengguna. Bab III dan Bab IV menggunakan kaidah Nahwu yang benar:
- Kana wa Akhawatuha: isim Kana marfu' dan khabar Kana manshub.
- Inna wa Akhawatuha: isim Inna manshub dan khabar Inna marfu'.

Silakan cocokkan kembali materi dan istilah dengan PDF An-Nahwu Al-Wadhih sebelum publikasi akademik. Bab IX dan Bab X belum diisi karena topiknya belum diberikan.
