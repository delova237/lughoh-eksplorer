# V18 — Fullscreen mini-games, 99-tile board, Explorer Map, Stickman flight, Memory and Word Hunt

## Global mini-game presentation
- Selecting a level requests browser fullscreen immediately from the level-selection click.
- A persistent fullscreen toggle is available in the game footer; Escape exits native fullscreen. If the browser/device does not support the Fullscreen API, the game modal uses a viewport-sized fallback and can be exited with the same control or Escape.
- Fullscreen layouts enlarge headings, Arabic text, stats, answer buttons, clues, and touch targets while keeping the content responsive.

## Ular Tangga Arab — Board Adventure
- The board is exactly 99 numbered tiles, laid out as 9 columns × 11 rows in a serpentine path.
- Before play, choose 1–4 human players and enter player names. One-player mode adds an AI opponent; 2–4-player mode is local pass-and-play.
- Every turn begins with one Arabic quiz. A correct answer unlocks the die; a wrong answer blocks the roll and passes the turn.
- Tokens move one tile at a time. Landing on a ladder base automatically climbs; landing on a snake head automatically slides down.
- Reaching or passing the final boundary at tile 99 triggers a large trophy celebration and the first-clear +20 XP flow.

## Explorer Map — Treasure Map
- Replaced the single-room scene with one connected voxel-style map: house → alley/road → school.
- Six collectible objects are distributed across the map, each revealing its Arabic vocabulary, Indonesian meaning, location, and a short note.
- Desktop movement supports Arrow keys and WASD. Touch devices receive a draggable virtual joystick and a large circular action button.
- Fog-of-war reveals nearby map cells as the player explores. A directional arrow and route labels guide the next target.

## Stickman Dash — Flying Answer Arena
- The stickman is freely steerable in a floating arena rather than limited to three lanes.
- Four answer buttons (A–D) are positioned in the arena. The player moves into a button to submit that answer.
- Desktop controls use Arrow keys/WASD and Space for upward thrust. Mobile controls use large directional and jump buttons.
- Correct hits advance to the next question and add score/combo; wrong hits flash red and reduce lives.

## Memory Cards
- Retains stable per-level Arabic/Indonesian and grammar-pair card sets, 3D flip animation, timer, move limit, streak scoring, and one hint.
- Retry and re-entry keep the same card set and arrangement for that level.

## Word Hunt
- Every level displays exactly five clues and five guaranteed placed answer paths in a deterministic Arabic-letter grid.
- Answer selection is validated against the hidden placed path, preventing accidental matches from unrelated letters.
- The hint highlights the first letter of one undiscovered answer. Found paths remain highlighted and the clue list shows progress.

## Progress and compatibility
- Existing game IDs, 20-level progression, unlock rules, completed-level records, and first-clear +20 XP logic are preserved.
- Root and nested Vercel project copies of `MiniGames.tsx` and `styles.css` are synchronized.

## Validation
- TSX transpilation diagnostics: 0.
- Focused strict TypeScript check with temporary React/Lucide declarations: passed (dependency modules are not installed in this environment).
- Word Hunt placement simulation: all 20 levels produced exactly five valid answer paths.
- CSS brace balance and ZIP integrity: checked.
- Full Vite production build and browser interaction test: not verified because `npm install` timed out in the environment.
