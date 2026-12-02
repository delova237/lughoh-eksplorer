# V16 — Final Mini Games specification

This revision replaces the V15 learning-game implementations with the latest user-provided game descriptions. Existing game IDs (`snakes`, `map`, `match`, `stickman`, `blast`, `world`, `obby`, `memory`, `hunt`, `builder`) are intentionally retained so saved progress remains attached to the same games.

## Implemented mechanics

1. **Ular Tangga Arab / Board Adventure** — 8×8 board for levels 1–10 and 10×10 for levels 11–20; animated dice; step-by-step movement; Bot AI or local two-player mode; vocabulary/grammar quiz only when landing on a ladder base or snake head. Correct answers climb or avoid the snake; incorrect answers move backward or slide down.
2. **Explorer Map / Treasure Map** — four 7×7 locations: home, school, mosque, and market. Keyboard/directional movement reveals nearby fogged tiles. Objects can be approached and interacted with; each card teaches an Arabic word or short sentence and its Indonesian meaning.
3. **Word Match / Pair the Words** — two columns of randomized Arabic and Indonesian cards. Correct matches remain green and score points; wrong pairs flash red briefly and the player continues. There is no timer or game-over condition.
4. **Stickman Dash / Party Challenge** — animated stick figure, three answer platforms with varied heights, lane selection, and jump-to-answer control. Correct landings add score/combo; wrong landings reduce lives. Keyboard and touch controls are supported.
5. **Block Blast / Block Puzzle** — interactive 8×8 board with Arabic word blocks and distractors. Players drag/drop or tap-select blocks into cells; the Indonesian translation and word-slot count are shown without revealing the target Arabic sentence. A target sentence arranged contiguously right-to-left in one row clears that row and scores.
6. **Tebak Gambar / Picture Guess** — rebus-like clue sets combine icons for a person, action, object, or place. Players choose the matching fully vowelled Arabic sentence; after a correct answer the game shows translation and a short language explanation.
7. **Obby Quest / Obstacle Course** — five distinct parkour maps per level; gaps, moving platforms, low obstacles, and bounce pads; one Arabic quiz after each map unlocks the next.
8. **Memory Cards / Memory Match** — two-card flip matching of Arabic vocabulary and Indonesian meaning. Correct pairs stay open; incorrect pairs flip closed. No timer.
9. **Word Hunt / Word Search** — randomized Arabic letter grid and clue list with Indonesian meanings plus incomplete Arabic sentences. Players trace words horizontally, vertically, or diagonally; found paths are highlighted. No timer.
10. **Sentence Builder / Build a Sentence** — RTL word-tile construction with drag/tap, undo, clear, instant checking, and role analysis. Easy uses exactly three short rounds: أَذْهَبُ إِلَى الْمَدْرَسَةِ, قَرَأَ الْوَلَدُ الْكِتَابَ, and الْبَيْتُ كَبِيرٌ.

## Progress and XP

- Twenty levels per game remain.
- Easy, Normal, Hard, and Expert ranges remain 1–5, 6–10, 11–15, and 16–20.
- The existing game IDs and stored completion records are preserved.
- The parent level completion handler continues to award +20 XP only on the first completion of each game level.

## Validation status

- TSX syntax transpilation: passed.
- Focused strict TypeScript check for `MiniGames.tsx` and `data.ts` using temporary React/Lucide declarations: passed.
- CSS brace balance: passed.
- Full Vite production build: not verified; `npm install` timed out in this environment.
- Browser interaction test: not performed. Please run `npm install`, `npm run build`, and test all ten games locally before deployment.
