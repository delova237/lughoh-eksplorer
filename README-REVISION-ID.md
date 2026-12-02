# Al-Lughah Explorer — Eight Chapters & Mini Games Level System

- Learning Atlas is fixed at exactly eight chapters with 20 questions per chapter.
- Ten mini-games each have 20 independent progressive levels (200 levels total).
- Difficulty bands: Easy 1–5, Normal 6–10, Hard 11–15, Expert 16–20.
- Each newly completed level awards +20 XP once; replaying a completed level does not duplicate XP.
- Per-game unlock progress, completed levels and best score are stored in the student's progress object and follow the configured local/Supabase persistence path.

## Run locally

```bash
npm install
npm run dev
```

## Build

```bash
npm run build
```


## Revisi terarah setelah V9

- Tampilan dan tata letak dikembalikan ke basis proyek asli; tidak memakai perombakan visual V9.
- Menu, halaman, dan fungsi perekaman Kalam dihapus.
- Ikon Murid memakai `BookOpenCheck`, sedangkan ikon Guru memakai `Presentation` pada layar masuk dan modal autentikasi.
- Fitur pembelajaran lain dan struktur progres dipertahankan.
- Pemeriksaan sintaks TypeScript/TSX dan keseimbangan kurung CSS berhasil. Build Vite penuh belum diverifikasi karena instalasi dependensi mengalami timeout pada lingkungan kerja.


## V11 – Login mascot and quiz feedback
- Login-only Nouri illustration refined with larger eyes, rosy cheeks, softer proportions, and subtle wing animation.
- Teacher and student role selectors now use distinct person-role emojis (🧑‍🏫 / 🧑‍🎓), including the authentication modal.
- Incorrect selected quiz answers display red; the correct answer remains green for comparison.

## V12 – Play-first Mini Games
- Ular Tangga Arab: animated dice and token movement, automatic ladder/snake effects, Turbo/Swap/Magnet action tiles, and a 5-second Arabic shield token on snake tiles. No per-turn quiz.
- Stickman Dash: continuous three-lane runner with lane switching, double jump, slide, dash, Arabic meaning gates, collision lives, combo reset, and action sound effects.
- Block Blast: 8×8 drag-and-drop/tap placement, snap and clear animations, line combo, Arabic label matching, Bomb and Rainbow power-ups. No mandatory quiz interruptions.
- Obby Quest: parkour track with moving platforms, gaps, bounce pads, checkpoint flags, and Arabic choices embedded as two floating bridge platforms.
- Memory Cards: fast 3D flip, match streak multiplier, one-use 1-second Peek, and timer without a move-limit interruption.
- Existing level completion and first-clear +20 XP logic is retained.
- TSX syntax and focused strict TypeScript checks passed using temporary React type stubs. Full Vite build/browser playtest remains unverified because npm dependency installation timed out.
