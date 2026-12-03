# V22 — Toy Snakes, Voxel Explorer Map, and Consistent Naskh Arabic

## Ular Tangga Arab
- Replaced the thin, sharp-looking snake strokes with plush/toy-style characters.
- Bodies use thicker rounded outlines, pastel color fills, a soft cream belly stripe, gentle highlights, and rounded tails.
- Faces have larger rounded heads, oversized friendly eyes, eye glints, rosy cheeks, a small smile, and a tiny bow detail.
- Removed the forked tongue so the snakes read as cute toy characters rather than realistic/reptilian creatures.
- Existing 81-cell board, ladders, positions, quiz-before-dice turn rules, players, and XP completion behavior are preserved.

## Explorer Map
- Reworked the map from a flat emoji grid into a connected 13×7 voxel/block world.
- Map 1: Home → neighborhood road → school.
- Map 2: School → library → market.
- Map 3: Home → mosque → market → school.
- Added visible location landmarks, chunky block tile faces with extruded sides, themed terrain, road markings, soft fog, target highlights, and a more legible map route banner.
- Retained Arrow/WASD movement, clickable adjacent tiles, mobile joystick, action button, collectible Arabic vocabulary, level locks, and first-clear XP.
- Updated all three worlds' target coordinates and verified all 6, 7, and 8 targets are reachable from the start tile.

## Arabic typography
- Standardized Arabic text to the same Amiri Naskh family used on the homepage.
- Applied the font consistently to generic Arabic elements, RTL text, Mini Games, and Istima title/options/cards.
- Removed reliance on generic serif fallback for Arabic-specific UI elements.

## Validation
- TypeScript TSX transpilation: zero syntax diagnostics.
- CSS brace balance: passed.
- Explorer map reachability: all targets in all three worlds reachable; landmarks do not overlap target cells.
- Root source and `al-lughah-explorer/` deployment copy synchronized.
- Full Vite build and real browser playtest: not yet verified in this environment.
