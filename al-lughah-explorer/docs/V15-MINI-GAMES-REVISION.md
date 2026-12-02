# V15 — Mini Games aligned to learner feedback

This revision updates the requested game mechanics while preserving the existing game IDs, 20-level progression, stored completion records, and first-clear +20 XP handling.

## Changes

1. **Stickman Dash — Jump to Answer**
   - Replaces slash/dash combat with question-led running.
   - Three answer platforms represent the three answer choices.
   - Players move left/right and press jump to land on an answer; mouse selection is not the main mechanic.
   - Correct landings add points and combo; wrong landings turn red, reduce a life, and break combo.

2. **Explorer Map — Home and School**
   - Alternates between a home map and a school map by level.
   - Players explore a fog-revealed 6×6 map with keyboard or adjacent-cell controls.
   - Collectible tiles teach Arabic vocabulary and short Arabic sentences.
   - A vocabulary list tracks the collected words/phrases.

3. **Word Match — Red Wrong Answers and Points**
   - Incorrect pairs visibly turn red; correct pairs remain green.
   - Wrong pairs do not earn points and reset the chain; correct pairs earn points.
   - Matching continues without a modal interruption.

4. **Block Blast — Arabic Sentence Blocks**
   - Replaces the 8×8 survival board with a block-based Arabic sentence arrangement puzzle.
   - Players tap Arabic word blocks and assemble them right-to-left using an Indonesian meaning prompt.
   - Each round includes distractor blocks, undo/reset, and a sentence-role reveal after a correct solution.

5. **Block World renamed to Tebak Gambar**
   - Keeps the existing `world` progress ID to preserve saved progress.
   - Shows an illustrated emoji object/place and asks the player to choose its Arabic name.
   - Wrong options turn red; correct answers add points and progress to the next picture.

6. **Obby Quest — Five Maps per Level**
   - Every level now contains five distinct parkour maps.
   - Each map has gaps, low obstacles, moving platforms, or bounce pads.
   - A short quiz appears after each map; a correct answer unlocks the next map.

7. **Word Hunt — Sentence Completion Word Search**
   - Retains the random Arabic letter grid and drag/swipe word selection.
   - Each clue now shows an Arabic sentence with a blank plus an Indonesian meaning clue.
   - Players trace the Arabic vocabulary item that completes the sentence.

8. **Sentence Builder — Harder Easy Levels**
   - Easy levels now use 3–4-word sentences rather than two-word phrases.
   - Easy has two rounds and includes distractor blocks.
   - Higher bands scale to three, four, and five rounds, with more complex sentence structures.

## Preserved
- Ten Mini Games and their existing IDs.
- Twenty levels per game and Easy/Normal/Hard/Expert bands.
- Existing first-completion +20 XP reward logic.
- Login, Nouri, dashboards, learning content, and other Mini Games.

## Validation
- TypeScript TSX transpilation syntax check: passed.
- Focused TypeScript check for MiniGames and data with temporary React/Lucide declarations: passed.
- CSS brace-balance check: passed.
- Full Vite production build and browser interaction testing: not completed because `npm install` timed out in the working environment.

## Run locally

```bash
npm install
npm run dev
```

Before deploying to Vercel, run:

```bash
npm run build
```
