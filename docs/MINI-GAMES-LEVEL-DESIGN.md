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

1. **Ular Tangga Arab:** 8×8 board for levels 1–10 and 10×10 for levels 11–20; rotating dice and animated step-by-step tokens; solo versus Bot AI or local two-player mode. Ladders automatically move tokens upward and snakes animate a slide downward. Turbo, Swap and Magnet tiles show a 5-second quick Arabic token challenge only when landed on; a correct token activates the tile effect. A snake tile offers a quick shield token. A wrong or skipped token never ends the game; the normal tile effect is applied.
2. **Explorer Map:** top-down node route through forest/ruins; treasure checkpoints; three hearts; correct answer opens a node and rewards coins; incorrect answer costs one heart and shows a Nahwu hint.
3. **Word Match:** Arabic-to-Indonesian or grammar pairs; randomized right-side cards; 4–10 pairs; combo multiplier; countdown; Arabic pronunciation is played with browser speech synthesis when supported.
4. **Stickman Dash:** continuous automatic three-lane runner; keyboard and touch controls for lane changes, double jump, slide and dash; low/high/wall obstacles require the matching move; Arabic word gates are passed by choosing the lane with the correct meaning. Collision removes a life and resets combo, but does not stop the run until lives are exhausted. Action sound effects are generated with Web Audio.
5. **Block Blast:** 8×8 grid with drag-and-drop and tap-to-place controls; snap animation, row/column clear effects, consecutive-clear combo and Arabic-labelled blocks. Clearing a line containing repeated Arabic labels grants bonus score and Bomb/Rainbow charges. Bomb clears a 3×3 area; Rainbow clears the selected row and column. No mandatory quiz interrupts placement.
6. **Block World:** small voxel-style island; adjacent movement; collect Ism/Fi'il/Harf/mufradat crystals; wrong answers cost hearts; collect all resources and reach the portal for a final question.
7. **Obby Quest:** continuous platform route with gaps, moving platforms, bounce pads and checkpoint flags. At Arabic word bridges, two floating platforms display meaning/category choices directly in the course. The incorrect platform collapses and returns the player to the nearest checkpoint; no static quiz overlay pauses the course.
8. **Memory Cards:** 4–10 pairs; 3D flip animation; streak multiplier; one-use 1-second Peek power-up; timer; vocabulary and grammar pairings. Mismatches briefly flip back without a long explanation.
9. **Word Hunt:** Arabic-letter grid; target words placed horizontally, vertically or diagonally; clues identify each target; timer and found-word tracker.
10. **Sentence Builder:** one to three rounds per level; sentence tiles are shuffled on every level/session; RTL answer area; click, drag and reorder; role labels and analysis appear after a correct sentence.

All five play-first revisions retain the shared level completion flow. The first successful completion of each level awards +20 XP through the existing `finishLevel` handler; repeat clears do not duplicate the reward.

Question content for the other games continues to use the existing eight-chapter question bank.
