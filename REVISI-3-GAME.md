# Revisi 3 game (Map Explorer, Arabic Escape Room, Word Hunt)
- src/NewGames.tsx + src/newgames.css: game Lapangan (map) dan Escape Room baru.
- src/MiniGames.tsx: menyambungkan game baru, 5 bilik Map (Rumah, Sekolah, Pasar, Rumah Sakit, Masjid & Taman), dan memperbaiki makeWordSearch (Easy 7x7/8x8, hanya mendatar/menurun, semua kata dijamin ada di grid).
- Tombol Full Screen memakai tombol bawaan modal game. XP +20 tetap lewat finishLevel.

## Autentikasi (username + nama + password)
- src/auth.ts: register/login lokal, SHA-256 (murid: salt+password), sesi divalidasi ulang saat dimuat.
- Akun guru: isi VITE_TEACHER_USERNAME & VITE_TEACHER_PASSWORD_HASH (lihat .env.example), lalu build ulang.
