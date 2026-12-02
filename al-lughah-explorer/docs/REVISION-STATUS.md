# Al-Lughah Explorer — Content and Mini Games Revision

## Implemented
- Sky-blue visual direction and Nouri mascot retained.
- Beranda and Learning Atlas retained.
- Learning Atlas contains exactly eight active chapters, each with 20 questions.
- Mini Games rebuilt as ten separate playable game components.
- Each game has its own 20-level progression, difficulty bands, saved completion state, best score and +20 XP reward per newly completed level.
- Mini-game progress is included in the existing student progress object and therefore follows the configured local/Supabase persistence path.
- Istima has eight chapters aligned with Learning Atlas, ten Arabic listening questions per chapter (80 total), four options per question, locked first answers, and correct-answer-only analysis.
- Istima answers and completion are saved in the existing student progress object; the teacher panel displays separate Nahwu and Istima chapter progress.
- Arabic audio playback uses the browser Web Speech API with an `ar-SA` language hint; no external MP3 files are required.
- Word Match, Memory Cards and Sentence Builder have independent level scaling; Sentence Builder shuffles sentence tiles each time.

## Validation status
- Static source checks confirm eight Istima chapters, ten questions per chapter, four options per question, and valid answer indices.
- Full `npm run build` and browser playtesting have not been verified here because dependency installation timed out in this environment.
- Full `npm run build` and browser playtesting have not been verified here because dependencies could not be installed.
- Before deployment, run `npm install` and `npm run build` in the user's local project environment.

## Deployment
- One Vite project at the archive root.
- Vercel Root Directory: repository root.
- Build command: `npm run build`.
- Output directory: `dist`.

- Istima V5 removes the visible locked-answer notice, resumes the first unanswered item after progress hydration, and shows a completion summary for fully answered chapters.
- Istima audio now attempts online Arabic MP3 playback first, with device speech synthesis as fallback.

## V12 — Play-first Mini Games
- Replaced the per-turn quiz flow in Ular Tangga Arab with dice/token animation, Turbo/Swap/Magnet tiles, quick shield tokens on snake tiles, and solo-vs-Bot mode.
- Rebuilt Stickman Dash as a continuous three-lane runner with jump, double jump, slide, dash, Arabic meaning gates, collision lives, and combo.
- Rebuilt Block Blast interactions around an 8×8 grid, drag-and-drop/tap placement, immediate line clears, Arabic label bonuses, and Bomb/Rainbow power-ups.
- Rebuilt Obby Quest as a platform course with gap jumps, moving platforms, bounce pads, checkpoints, and language choices embedded in the bridge.
- Rebuilt Memory Cards around quick flips, streaks, a one-use Peek power-up, and a countdown timer.
- The existing first-clear +20 XP flow remains unchanged.
- Focused TSX syntax and TypeScript checks passed. Full Vite build and browser interaction test could not be run because `npm install` timed out in this environment.


## V13 — Additional five Mini Games
- Explorer Map now uses an explorable branching map, fog reveal, compass, coins, quick Arabic gate choice, detour path, and treasure finish.
- Word Match adds click/drag matching, chain scoring, Freeze, Shuffle, and quick match feedback.
- Block World removes the mandatory quiz loop and uses resource collection, Arabic category labels, optional Bridge crafting, jump movement, and a block-building objective.
- Word Hunt adds drag/swipe selection, hint glow, bonus time, score, and quick found-word feedback.
- Sentence Builder adds RTL block interaction, drag reorder, undo/clear, automatic validation, role badges, and auto-next.
- XP progression remains handled by the existing first-clear +20 XP logic.
- Static TSX syntax and CSS brace checks passed. Full Vite build/browser test could not be run because dependency installation timed out.


## V14 — Action Runner, Board Chaos, and Block Survival
- Stickman Dash is now an action runner: three lanes, double jump, slide, slash enemies, dash through Arabic-labeled gates, moving projectile hazards, collision knockback, three lives, fire streak/combo, per-level local high score, and finish-line reward. It has no quiz or multiple-choice screen.
- Ular Tangga Arab now includes trap tiles that randomly throw a token backward or steal its next turn, visible mines, player mine placement, swap/magnet power-ups, a more aggressive bot that can plant mines, snake/ladder animations, and a five-second three-choice Arabic quick action for traps and boosts.
- Block Blast is now a timed survival mode on an 8×8 grid. Pressure rows rise from the bottom at level-scaled intervals; mine and locked blocks appear in pressure rows; cleared mine/bomb modifiers trigger 3×3 chain reactions; Arabic row/column modifiers clear horizontal or vertical lines; players lose when the board overflows or no piece can fit, and win by reaching the score target or surviving 60 seconds.
- Existing first-clear +20 XP and 20-level progression are unchanged.
- Validation: TSX transpilation syntax check passed; focused TypeScript check with temporary React/Lucide declarations passed; CSS brace-balance check passed. Full Vite build and browser interaction testing remain unverified because `npm install` timed out in this environment.
