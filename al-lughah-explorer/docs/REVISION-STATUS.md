# Al-Lughah Explorer — Content and Mini Games Revision

## Implemented
- V9 visual direction uses charcoal, cobalt, neutral surfaces, and a lime accent; the mascot illustration has been removed.
- Beranda and Peta Kuis Nahwu retained.
- Learning Atlas contains exactly eight active chapters, each with 20 questions.
- Mini Games rebuilt as ten separate playable game components.
- Each game has its own 20-level progression, difficulty bands, saved completion state, best score and +20 XP reward per newly completed level.
- Mini-game progress is included in the existing student progress object and therefore follows the configured local/Supabase persistence path.
- Istima has eight chapters aligned with Peta Kuis Nahwu, ten Arabic listening questions per chapter (80 total), four options per question, locked first answers, and correct-answer-only analysis.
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

- Kalam speaking practice and its navigation entry were removed in V9.
- Guru and Murid role selection now uses distinct icons rather than near-identical portrait illustrations.
