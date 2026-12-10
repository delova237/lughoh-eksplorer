# V31 — Autentikasi Tunggal Guru dan Dashboard Pemantauan

## Ringkasan perubahan

- Satu-satunya email yang diizinkan untuk role Guru adalah `adminguru.lughoheksplorer@gmail.com`.
- Login Guru membutuhkan email, kata sandi akun khusus yang diverifikasi Supabase Auth, dan PIN numerik.
- PIN tidak ditanam dalam JavaScript, tidak dimasukkan ke variabel `VITE_*`, dan tidak disimpan sebagai teks biasa. Database menyimpan hash bcrypt dan memverifikasinya melalui RPC `verify_teacher_pin`.
- Lima kegagalan PIN berturut-turut mengunci verifikasi PIN selama 15 menit.
- Pendaftaran Guru dari antarmuka aplikasi ditutup.
- Mode Demo diakses melalui tombol terpisah. Data demo hanya berada dalam state/memori sesi dan tidak ditulis ke `localStorage`, `student_progress`, atau daftar murid resmi.
- Login dan pendaftaran murid melalui Supabase Auth tetap menggunakan akun masing-masing. Akun murid yang sudah terdaftar dapat login kembali tanpa mendaftar ulang.
- Dashboard Guru hanya menampilkan pemantauan murid: jumlah akun, aktivitas tujuh hari, XP, progres Nahwu, progres Istima', dan ringkasan riwayat latihan. Tidak ada menu atau fitur bermain kuis dan Mini Games.

## Konfigurasi Supabase yang wajib dilakukan

1. Pastikan akun dengan email `adminguru.lughoheksplorer@gmail.com` sudah dibuat di **Supabase → Authentication → Users**.
2. Atur kata sandi baru yang kuat dan unik untuk akun tersebut melalui Supabase Auth. Kata sandi tidak dimasukkan ke source code atau repository.
3. Jalankan `supabase/migrations/20261210_teacher_single_email_pin.sql` pada SQL Editor.
4. Jika akun guru sudah ada sebelum migrasi, migrasi akan mempromosikan profil dengan email resmi ke role `teacher`. Jika akun dibuat setelah migrasi, jalankan:

   ```sql
   update public.profiles p
   set role = 'teacher', email = u.email
   from auth.users u
   where p.id = u.id
     and lower(u.email) = 'adminguru.lughoheksplorer@gmail.com';
   ```

5. Buka `supabase/configure-teacher-pin.example.sql`, ganti placeholder dengan PIN pribadi 4–12 angka, lalu jalankan perintah tersebut di SQL Editor. File contoh hanya berisi placeholder; jangan menggantinya dengan PIN asli di repository.
6. Pastikan `.env` berisi `VITE_SUPABASE_URL` dan `VITE_SUPABASE_ANON_KEY`. Jangan pernah menaruh `service_role` key di frontend.
7. Deploy ulang aplikasi. Login Guru baru akan berhasil setelah Supabase Auth, role, migrasi, dan hash PIN sudah dikonfigurasi.

## Pengamanan dan batasan

- Email resmi diperiksa di frontend dan ditegakkan kembali oleh fungsi role/RLS di database. Mengubah email atau role pada localStorage tidak memberikan hak akses ke data murid.
- Fungsi `verify_teacher_pin` hanya dapat dipanggil oleh pengguna yang sudah terautentikasi; fungsi memeriksa email dan role resmi sebelum membandingkan hash PIN.
- Tabel hash PIN dan tabel percobaan PIN tidak dapat dibaca langsung oleh role `anon` atau `authenticated`.
- Kata sandi akun tetap dikelola Supabase Auth. Pengelola proyek perlu melakukan reset/set password di dashboard Supabase; aplikasi ini tidak memiliki akses admin untuk mengganti kata sandi akun yang sudah ada.
- Demo tidak boleh dipakai untuk laporan resmi. Untuk memantau murid sungguhan, gunakan akun murid terdaftar yang tersimpan di Supabase.

## Isi dashboard Guru

- KPI jumlah murid resmi, murid aktif tujuh hari, total XP, dan total bab selesai.
- Daftar murid resmi dengan email, progres delapan bab Nahwu, progres delapan bab Istima', XP, dan status aktivitas.
- Detail riwayat bab yang diselesaikan dan jumlah soal Peta Kuis/Istima' yang dijawab serta jawaban benar.
- Tidak menampilkan daftar permainan, kontrol kuis, atau tombol untuk memainkan materi sebagai Guru.
