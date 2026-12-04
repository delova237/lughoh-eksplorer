# V30 — Bedah Materi Nahwu Komprehensif

## Perubahan konten
- Mempertahankan nama menu **Bedah Materi** dan struktur navigasi yang sudah digunakan.
- Memperluas 8 bab Nahwu: Jumlah Ismiyyah, Jumlah Fi'liyyah, Kana wa Akhawatuha, Inna wa Akhawatuha, Zharaf Zaman dan Makan, Na't dan Man'ut, Mudhaf dan Mudhaf Ilaih, serta Tawaabi.
- Setiap bab memiliki definisi, lima bagian teori/kaidah, tabel ringkasan i'rab, lima contoh kalimat berharakat lengkap, terjemahan, analisis fungsi kata, tabel rincian i'rab, dan empat catatan Fawaid.
- Total contoh: 40 kalimat Arab (5 contoh × 8 bab).
- Setiap bab tetap terhubung ke Peta Kuis melalui tombol Mulai Kuis Bab terkait.

## Perubahan antarmuka
- Materi dibagi menjadi: Bacaan Pemantik, Teori, At-Tafsil (contoh dan analisis), Fawaid, dan Khulasah.
- Teori memakai panel biru, contoh memakai panel hijau, dan Fawaid memakai panel amber agar fungsi setiap bagian mudah dibedakan.
- Memperbesar tipografi Arab, penjelasan, terjemahan, tabel, dan tombol; tabel dapat digulir secara horizontal pada layar kecil.
- Menjaga tombol audio bacaan dan navigasi kembali ke menu sebelumnya.

## Berkas utama
- `src/qiraahDeepData.ts` — konten materi terperinci untuk 8 bab.
- `src/App.tsx` — halaman hub Bedah Materi dan tampilan detail tiap bab.
- `src/styles.css` — tipografi, layout, panel teori/contoh/Fawaid, tabel, dan responsivitas.

## Catatan validasi
- Validasi sintaks TypeScript/JSX dilakukan melalui transpiler TypeScript.
- Jumlah bab dan contoh diperiksa: 8 bab, 40 contoh (5 per bab).
- Full `npm run build` belum dapat dijalankan pada lingkungan penyuntingan ini karena instalasi dependensi npm tidak berhasil diselesaikan.
