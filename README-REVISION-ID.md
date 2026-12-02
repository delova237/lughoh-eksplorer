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


## V13 – Five additional Mini Games
- Explorer Map: free movement on a branching 7×7 map, fog-of-war reveal, compass/checkpoint, coin pickups, a timed Arabic category gate, a safe detour, and a treasure finish.
- Word Match: direct Arabic-to-meaning pairing by click or drag, chain scoring, a 5-second Freeze power-up, and one Shuffle power-up.
- Block World: traversable voxel island, Arabic-labeled resource mining, two-step jumping, category collection, optional Bridge Block crafting, and a build-site stacking objective.
- Word Hunt: Arabic word search with drag/swipe selection, bright path highlighting, one light-hint reveal, one +10-second bonus, and score pop feedback.
- Sentence Builder: RTL draggable/tappable word blocks, undo/clear, automatic checking, role badges, snap feedback, and automatic progression to the next sentence.
- Existing +20 XP first-clear logic remains unchanged; the other five V12 games were not modified in this revision.
- TSX transpilation/syntax check, a focused strict TypeScript check with temporary React declarations, and CSS brace-balance check passed. Full Vite build and browser interaction testing remain unverified because `npm install` timed out.
