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


## V14 – Action and Survival Mechanics
- Stickman Dash: slash/dash action timing, Arabic-labeled enemies and gates, lane hazards/projectiles, knockback, lives, fire streak, and level high score.
- Ular Tangga Arab: trap setbacks/turn theft, mines, player and bot power-ups, aggressive bot mine placement, and five-second Arabic quick-tap actions.
- Block Blast: 8×8 survival grid, countdown, rising pressure rows, mine/locked blocks, chained Bomb 3×3, Arabic horizontal/vertical line modifiers, and overflow/game-lock loss conditions.
- +20 XP first-clear logic and all other seven games retained.
- Focused TSX transpilation and TypeScript checks passed; CSS brace check passed. Full Vite build and browser playtest remain unverified because npm installation timed out.

## V15 – Learning-first Mini Games based on user feedback
- Stickman Dash changed to question-led jumping: three answer platforms, lane movement, jump-to-select, score/combo, red wrong landing, and lives.
- Explorer Map changed to home/school exploration maps with fog reveal and collectible Arabic vocabulary plus sentence cards.
- Word Match wrong pairs now flash red; only correct pairs award points and maintain combo.
- Block Blast changed to an Arabic sentence block puzzle with RTL ordering, distractor blocks, undo/reset, and role reveal.
- Block World renamed to Tebak Gambar while retaining the `world` progress ID; picture-based Arabic vocabulary choices award points.
- Obby Quest now contains five parkour maps per level, with a short quiz after each map.
- Word Hunt now shows Arabic fill-in-the-blank sentences as clues and asks players to trace the matching mufradat in the random-letter grid.
- Sentence Builder Easy difficulty increased to 3–4-word sentences, two rounds, and distractor blocks; higher difficulties scale to more rounds.
- Existing 20-level progression and first-clear +20 XP logic remain unchanged.
- TSX syntax transpilation, focused TypeScript check with temporary React/Lucide declarations, and CSS brace-balance check passed. Full Vite build and browser playtest remain unverified because `npm install` timed out.


## V16 – Mini Games final specification
- Rebuilt the active Mini Games routes to match the latest 10-game descriptions, while keeping the existing game IDs and progress records.
- Ular Tangga Arab: classic 8×8/10×10 board, animated die, step-by-step token movement, Bot AI/2-player mode, and short vocabulary/grammar quizzes only on ladder bases and snake heads.
- Explorer Map: four explorable 7×7 scenes (home, school, mosque, market), fog reveal, directional movement, object interaction, vocabulary cards, and short Arabic sentence discoveries.
- Word Match: two-column Arabic/Indonesian matching; correct pairs turn green and score, wrong pairs flash red; no timer or game-over state.
- Stickman Dash: animated stick figure, three answer platforms at varied heights, lane movement, jump-to-answer control, lives, score, and combo.
- Block Blast: 8×8 grid with draggable/tappable Arabic word blocks; arrange the target sentence right-to-left in a row to clear it and score.
- Tebak Gambar: rebus-style combinations of picture/emoji clues leading to a fully vowelled Arabic sentence, with meaning and explanation after a correct answer.
- Obby Quest: retained five distinct parkour maps and one Arabic quiz after each map.
- Memory Cards: flip-and-match Arabic/Indonesian pairs with matched cards remaining open; no timer.
- Word Hunt: random Arabic letter grid, sentence/meaning clues, drag selection horizontally/vertically/diagonally, and found-word highlighting; no timer.
- Sentence Builder Easy: exactly three beginner rounds using أَذْهَبُ إِلَى الْمَدْرَسَةِ, قَرَأَ الْوَلَدُ الْكِتَابَ, and الْبَيْتُ كَبِيرٌ.
- First-clear +20 XP logic, 20 levels per game, level unlocks, and existing progress IDs remain unchanged.
- Validation: TSX syntax transpilation passed; focused strict TypeScript check with temporary React/Lucide declarations passed; CSS brace balance passed. Full Vite production build and browser interaction testing remain unverified because npm dependency installation timed out in this environment.

## V17 — Level stability and mini-game refinements

The V17 implementation uses deterministic per-game/per-level content so question sets and puzzle layouts remain unchanged when a learner exits to the home screen and re-enters the same level. It also refines Explorer Map, unlimited-flight Stickman Dash, Memory Cards, Word Hunt, Sentence Builder Easy, Board Adventure, and replaces Obby with Arabic Escape Room. See `docs/V17-LEVEL-STABILITY-AND-GAME-REVISIONS.md`.

## V18 — Fullscreen and focused game mechanics
- All mini-games request fullscreen when a learner starts a level, include a fullscreen/exit control, and use a viewport-sized fallback where the browser Fullscreen API is unavailable.
- Ular Tangga Arab now uses 99 tiles, 1–4 named players (one-player mode versus Bot AI), a mandatory quiz before every die roll, automatic ladder/snake movement, and a large trophy celebration at tile 99.
- Explorer Map is a connected voxel-style house → alley/road → school map with collectible vocabulary, fog-of-war, desktop Arrow/WASD controls, and mobile joystick/action controls.
- Stickman Dash is a free-flight answer arena with four answer buttons; the character submits an answer by physically reaching/touching its button. Keyboard and mobile directional/jump controls are included.
- Memory Cards retains stable per-level pairs, 3D flips, timer, move limit, streak, and hint; fullscreen font sizes are enlarged.
- Word Hunt shows exactly five clues; every answer is guaranteed to be placed, validated against its stored path, and the hint reveals an answer's first letter.
- Existing progress IDs, 20 levels, unlocks, and first-clear +20 XP behavior remain unchanged.
- TSX transpilation passed; focused strict TypeScript check with temporary React/Lucide declarations passed; Word Hunt placement simulation passed for levels 1–20; CSS brace balance and ZIP integrity checked. Full Vite build and browser playtest remain unverified because npm install timed out.


# V19 revision note
Ular Tangga Arab is one pastel 81-tile board, no game levels; Explorer Map has three progressively unlocked voxel worlds. See `docs/V19-PASTEL-BOARD-AND-THREE-EXPLORER-WORLDS.md`.

## V20 — Ikon, Nouri, autentikasi guru, dan dashboard pemantauan
- Ikon guru dan murid menggunakan ilustrasi SVG yang berbeda secara bentuk, atribut, dan warna.
- Logo header/sidebar/login/modal dan favicon diselaraskan dengan simbol maskot Nouri.
- Login guru menggunakan email dan password saja, tanpa PIN. Password akun guru yang diminta adalah `lovacantik`; Supabase Auth memvalidasi kredensial dan role `teacher` pada profil.
- Pendaftaran guru mandiri tidak dibuka. Akun guru yang sudah dibuat bisa login kembali dengan email/password.
- Demo account bersifat sesi sementara, tidak menulis user/progres ke localStorage atau database; data contoh dashboard diberi label simulasi dan bukan daftar resmi.
- Dashboard Guru hanya berisi pemantauan daftar murid, aktivitas, progres Nahwu/Istima, XP, dan riwayat materi/game. Menu kuis dan Mini Games tidak ditampilkan untuk guru.
- Tambahan migrasi `supabase/migrations/20261203_teacher_dashboard.sql` untuk kolom email, backfill akun lama, trigger profil, dan Realtime.
- Validasi V20: TSX transpilation passed; focused strict TypeScript check passed with temporary declarations; CSS brace balance passed. Full Vite build/browser playtest not verified because `npm install` timed out.
- Catatan: password bersama `lovacantik` tetap perlu diatur pada Supabase Auth. Untuk produksi yang lebih aman, gunakan password unik per guru dan jangan jadikan pemeriksaan password di browser sebagai otorisasi; role tetap diverifikasi oleh Supabase.
