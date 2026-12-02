# Rencana revisi Al-Lughah Explorer

## Keputusan yang sudah ditetapkan
- Acuan Nahwu: An-Nahwu Al-Wadhih.
- Kedalaman: bertahap dari dasar menuju analisis yang lebih kompleks.
- Identitas visual: charcoal, cobalt, permukaan netral, dan aksen lime.
- Ilustrasi maskot dekoratif dihapus; visual menggunakan komponen antarmuka dan tipografi Arab.
- Nama peta pembelajaran: Peta Kuis Nahwu.
- Pilihan role: Guru menggunakan ikon presentasi; Murid menggunakan ikon buku.
- Kalam tidak termasuk dalam cakupan fitur aktif website.

## Tahap implementasi
1. Audit dan petakan isi PDF An-Nahwu Al-Wadhih: daftar bab, tujuan, konsep prasyarat, contoh, latihan, dan urutan penyajian.
2. Susun ulang materi Nahwu secara bertahap berdasarkan isi kitab. Jangan memindahkan topik seperti zharaf ke urutan awal tanpa prasyarat yang cukup.
3. Hubungkan setiap tema dengan Peta Kuis Nahwu, Istima, dan Qira'ah.
4. Bangun bank Istima per tema: narasi/cerita, audio, dan minimal 10 butir pemahaman per tema.
5. Lengkapi kuis: empat opsi, satu kali pengiriman jawaban per percobaan, pembahasan per opsi yang ditulis dan ditinjau, riwayat percobaan, serta restart yang tercatat.
6. Kembangkan mini-game dengan mekanisme berbeda: card match, tebak kata, ular tangga, board game, sentence builder, dan listening challenge.
7. Perkuat akun dan dashboard: pemisahan role, relasi kelas/guru-murid, penyimpanan cloud, serta RLS yang aman.
8. Uji alur murid dan guru, aksesibilitas, perangkat mobile, dan deployment.

## Ketergantungan sumber
PDF An-Nahwu Al-Wadhih belum tersedia di file proyek yang diterima untuk revisi ini. Karena itu, pemetaan bab final belum dibuat dan enam tema lama tetap ditandai sebagai konten awal. Unggah PDF sebelum tahap 1 dan 2 dikunci.

## Status paket saat ini
Paket ini mempertahankan bank soal, Qira'ah, Istima, Mini Games, autentikasi, dan penyimpanan progres. Revisi V9 menghapus menu dan halaman Kalam, mengganti ilustrasi maskot dengan visual antarmuka pembelajaran, memperbarui palet warna, dan membedakan ikon role Guru dan Murid.
