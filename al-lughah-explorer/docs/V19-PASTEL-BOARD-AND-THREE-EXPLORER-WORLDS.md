# V19 — Pastel Board Adventure and Three Explorer Worlds

## Ular Tangga Arab — single 81-tile board
- The game no longer presents a level picker or 20-level progression. The Mini Games hub labels it as one main board and opens the player setup directly.
- The board is a 9×9 serpentine grid numbered 1–81.
- The board visual direction is refreshed to a light, clean pastel palette with rounded tiles, soft shadows, clean ladder rails/rungs, and smooth curved snakes with friendly rounded heads and eyes.
- Setup supports 1–4 named human players. Solo mode adds a Bot AI opponent; 2–4 players use local pass-and-play.
- Each turn requires one Arabic quiz before the die is enabled. A correct answer unlocks the roll; a wrong answer skips the player's roll and passes the turn.
- Tokens animate tile-by-tile. Landing on a ladder base climbs; landing on a snake head slides down. Reaching or exceeding the final boundary lands on tile 81 and wins.
- A centered trophy celebration appears for a human winner. The first board win awards +20 XP through the existing progress callback. The single board is represented internally as completion record 1 to preserve compatibility with existing progress storage.

## Explorer Map — three locked/unlocked voxel worlds
- Explorer Map now has a dedicated three-map picker rather than the generic 20-level picker.
- Map 1 (Easy): Home → neighborhood road → school. Six vocabulary targets.
- Map 2 (Medium): School → library → market. Seven vocabulary targets.
- Map 3 (Hard): City complex connecting home, road, mosque, market, and school. Eight vocabulary targets.
- Maps 2 and 3 are visibly locked until the previous map is completed. Completing a map unlocks the next and awards +20 XP on its first clear.
- Each map uses a connected 15×9 block-grid world, collectible objects, fog reveal, directional mission guidance, and an Indonesian objective. Arabic vocabulary is revealed after interacting with the target rather than displayed as an answer before discovery.
- Desktop movement: Arrow keys and WASD. Touch movement: draggable round joystick plus circular action button. Adjacent map tiles can also be clicked.
- Explorer Map starts in fullscreen through the existing level-start action. Ular Tangga requests fullscreen when the player confirms the setup/start action.

## Progress compatibility
- Existing game IDs are retained (`snakes` and `map`) so saved student progress remains attached to the same games.
- Ular Tangga is capped to one completion record; Explorer Map is capped to three map records. Other Mini Games keep their existing 20-level progression.
- The first-clear +20 XP logic remains in the parent progress handler.

## Validation performed
- TypeScript TSX transpilation: zero syntax diagnostics.
- Focused TypeScript check for `MiniGames.tsx` and `data.ts` with temporary React/Lucide declarations: passed with strict null checks enabled; `noImplicitAny` disabled only because the temporary JSX declarations do not model React's event contextual typing.
- Snake board model: 81 unique cells, numbered 1–81.
- Explorer map reachability: all 6, 7, and 8 targets are on connected walkable cells for Maps 1, 2, and 3 respectively.
- CSS brace balance: passed.
- Full Vite production build and browser interaction test: not verified because dependency installation timed out in this environment.
