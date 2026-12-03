# V20 — Identitas Nouri, autentikasi guru, dan dashboard pemantauan

## Identitas visual
- Ikon Guru menggunakan ilustrasi guru dewasa berkacamata, berkopiah, dan membawa buku dengan palet teal/navy/emas.
- Ikon Murid menggunakan ilustrasi murid lebih muda berseragam, membawa buku dan tas dengan palet biru/kuning.
- Logo sidebar, logo login, modal autentikasi, dan favicon menggunakan simbol Nouri yang sama.

## Autentikasi
- Login guru menggunakan email dan password saja; tidak ada kolom PIN.
- Password yang ditetapkan pengguna untuk akun guru adalah `lovacantik`.
- Dengan Supabase aktif, email/password diverifikasi oleh Supabase Auth dan role harus `teacher` pada `profiles`. Pendaftaran mandiri guru tetap ditutup.
- Tanpa Supabase, hanya demo guru `guru@allughah.id` + `lovacantik` yang dapat dipakai. Sesi demo diberi ID `demo-*`, tidak ditulis ke localStorage, dan tidak menulis progres ke penyimpanan lokal/database.
- Demo murid juga hanya sesi sementara; tidak disimpan ke progres lokal.
- Akun Supabase yang sudah dibuat dapat login kembali tanpa mendaftar ulang.

## Dashboard Guru
- Sidebar guru hanya berisi Panel Pantau Murid dan Keluar. Menu Beranda murid, Peta Kuis, Istima, Mini Games, serta reset progres tidak ditampilkan.
- Dashboard menampilkan jumlah akun murid, murid aktif 7 hari, total XP, penyelesaian Nahwu dan Istima, serta riwayat per murid.
- Data resmi diambil dari `profiles` dengan relasi `student_progress`, termasuk murid yang baru mendaftar tetapi belum memiliki progres.
- Demo teacher menampilkan data simulasi yang hanya ada di memori sesi, dengan penanda yang jelas dan tidak dimasukkan ke daftar akun resmi.

## Migrasi Supabase
Jalankan `supabase/migrations/20261203_teacher_dashboard.sql` di SQL Editor (atau jalankan ulang `supabase/schema.sql`). Migrasi menambahkan kolom `profiles.email`, mengisi email akun lama dari `auth.users`, memperbarui trigger profil, dan mengaktifkan Realtime untuk profil bila belum aktif. Setelah itu:
1. Buat akun guru dari Supabase Authentication (atau gunakan akun guru yang sudah ada).
2. Atur password akun guru menjadi `lovacantik` melalui Supabase Auth.
3. Promosikan role akun guru pada SQL Editor: `update public.profiles set role = 'teacher' where email = 'alamat-guru@domain.id';`
4. Pastikan RLS `profiles` dan `student_progress` dari schema aktif. Role guru hanya dapat membaca progres; dashboard tidak menyediakan fitur edit progres murid.

## Batasan keamanan yang perlu diketahui
`lovacantik` adalah password bersama yang diminta pengguna. Untuk produksi, Supabase Auth tetap harus memverifikasi email/password dan role; jangan membuat otorisasi guru hanya berdasarkan pemeriksaan password di browser. Gunakan password unik per guru bila nanti ingin memperkuat keamanan.

## Validasi
- Pemeriksaan sintaks TSX, type-check terfokus, CSS balance, dan arsip ZIP dilakukan setelah perubahan.
- Build penuh dan browser playtest perlu dijalankan di lingkungan dengan dependensi terpasang dan konfigurasi Supabase proyek pengguna.
