# Mini Games — 20-Level Progression

Each of the ten games has its own independent progression record:
- `unlockedLevel` (1–20)
- `completedLevels`
- `bestScore`

A level unlocks only after the currently unlocked level is completed. Replaying an unlocked level is allowed. Each newly completed level awards +20 XP once. Replaying an already completed level does not award duplicate XP.

## Difficulty bands

| Levels | Band | Design direction |
|---|---|---|
| 1–5 | Easy | Core rules, shorter paths, fewer pairs, simpler words |
| 6–10 | Normal | Mixed concepts, longer routes, more pieces and checkpoints |
| 11–15 | Hard | Advanced Nahwu terminology, more distractors, larger boards and tighter time |
| 16–20 | Expert | Multi-part sentences, more targets, more complex board states and longer rounds |

## Game mechanics

1. **Ular Tangga Arab:** 8×8 board for levels 1–10 and 10×10 for levels 11–20; dice animation; step movement; ladder/snake cells; 12-second easy-level question that tightens at higher levels; correct answers climb ladders or bypass snakes; wrong answers move back two squares; solo-versus-Bot-AI or local two-player mode.
2. **Explorer Map:** top-down node route through forest/ruins; treasure checkpoints; three hearts; correct answer opens a node and rewards coins; incorrect answer costs one heart and shows a Nahwu hint.
3. **Word Match:** Arabic-to-Indonesian or grammar pairs; randomized right-side cards; 4–10 pairs; combo multiplier; countdown; Arabic pronunciation is played with browser speech synthesis when supported.
4. **Stickman Dash:** automatic runner; Space, Arrow Up, W, Shift, or tap to jump; obstacle collision costs a life; checkpoint questions pause the run; time limit tightens with level.
5. **Block Blast:** 8×8 placement grid; draggable/click-selectable polyominoes; row/column clearing; special Arabic-labeled mission blocks; question gates activate mission blocks; board ends when no available shape fits.
6. **Block World:** small voxel-style island; adjacent movement; collect Ism/Fi'il/Harf/mufradat crystals; wrong answers cost hearts; collect all resources and reach the portal for a final question.
7. **Obby Quest:** side-scrolling platform route; gaps, moving platforms, jump pads, checkpoint flags and answer gates; wrong gate answers collapse the route back to the last checkpoint.
8. **Memory Cards:** 4–12 pairs; 3D flip animation; move limit and timer; vocabulary and grammar pairings; mismatch hint; matched pairs are retained.
9. **Word Hunt:** Arabic-letter grid; target words placed horizontally, vertically or diagonally; clues identify each target; timer and found-word tracker.
10. **Sentence Builder:** one to three rounds per level; sentence tiles are shuffled on every level/session; RTL answer area; click, drag and reorder; role labels and analysis appear after a correct sentence.

Question content is selected from the existing eight-chapter question bank so mini-game challenges remain connected to the Learning Atlas.
