# Al-Lughah Explorer V17 — Level Stability & Mini Games

## Main correction

Educational content is now deterministic per game ID and level. A stable seeded shuffle is used for answer order, matching pairs, card layout, picture rounds, block trays, and word-search placement. Re-entering a level after returning to the home screen therefore restores the same question set and puzzle layout instead of generating a new one.

The existing game progress IDs are preserved (`snakes`, `map`, `match`, `stickman`, `blast`, `world`, `obby`, `memory`, `hunt`, `builder`) so previously saved unlocks and completion records remain compatible. The visible Obby replacement is named **Arabic Escape Room**, while its internal ID remains `obby` to retain progress.

## Game changes

1. **Ular Tangga Arab / Board Adventure** — clearer 8×8 or 10×10 board, visible snake and ladder paths, start/finish labels, legend, animated dice and token movement. Ladder and snake question content is stable for each level; dice outcomes remain random gameplay.
2. **Explorer Map / Treasure Map** — four fixed location maps (house, school, mosque, market), fog-of-war discovery, a target vocabulary/phrase for each mission, click-to-move tiles, keyboard arrows and on-screen directional arrows, nearby-object interaction, and a vocabulary collection list.
3. **Word Match** — fixed pairs and fixed right-column order for each level. Correct matches turn green and score; incorrect matches turn red briefly and the game continues.
4. **Stickman Dash / Party Challenge** — continuous upward flight with no double-jump limit. Move between three answer lanes and repeatedly use the fly-up control (or Space/Up) to reach the answer gates. Incorrect gates cost a life and keep the same question for another attempt; the question changes only after a correct answer.
5. **Block Blast** — sentence blocks and tray decoys use a stable order per level and round; board reset restores the same tray.
6. **Tebak Gambar / Picture Guess** — fixed picture-riddle sequence for each level.
7. **Arabic Escape Room** — replaces the unclear Obby parkour concept. Each level contains five themed rooms; each room presents a vocabulary or basic Nahwu clue and three clickable object/term choices. Correct answers unlock the next room; wrong choices give feedback without changing the room content.
8. **Memory Cards** — fixed Arabic/meaning or grammar pairs and fixed card layout per level, 3D flip, timer, move limit, one-use pair hint, match feedback, and retry with the same deck.
9. **Word Hunt** — deterministic puzzle generator. Easy levels contain exactly five target words; higher difficulty grows to six, eight, and ten. The generator verifies placements and has a guaranteed row-placement fallback so clues are not silently omitted.
10. **Sentence Builder** — Easy has exactly three three-word rounds, all following Fi’il → Fa’il → Maf’ul Bih. Later Easy rounds gradually add one and then two decoy blocks.

## Other interface fixes

- Teacher and student role icons have fixed dimensions and non-overlapping text layout in both login entry points, with a single-column layout on narrow screens.
- Removed the **NEW** label from the Mini Games navigation item.
- Preserved the existing +20 XP first-completion reward and progress structure.

## Verification performed

- TSX transpilation/parsing: passed for `MiniGames.tsx` and `App.tsx`.
- Focused TypeScript check for `MiniGames.tsx` with local React/icon type stubs: passed.
- CSS brace balance: passed.
- Word Hunt generator test across levels 1–20: every level returned the expected number of targets (5 / 6 / 8 / 10) and all target paths matched their grid letters.
- Root source and nested deployment source are synchronized.
- Full Vite production build and interactive browser playtest were not run because project dependencies are not installed in this environment.

## Run locally

```bash
npm install
npm run dev
npm run build
```
