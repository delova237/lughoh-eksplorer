# Al-Lughah Explorer — Sky Blue UI Revision

## Implemented in this package
- Updated the visual palette toward sky blue, cyan, ice blue, and deep blue.
- Added an original inline SVG mascot concept: Nouri, the Little Firefly, carrying a small star lantern.
- Added small illustrated teacher and student characters to the role selector (not oversized emoji/icons).
- Renamed the learner navigation label from Kurikulum to Learning Atlas.
- Hardened all three Supabase useEffect sections by narrowing the nullable client into a local variable before asynchronous callbacks.
- Kept the existing learning content and application architecture intact to avoid inventing source-based Nahwu content.

## Not yet implemented
The following requested features are not claimed as complete:
- Full Nahwu restructuring based on An-Nahwu Al-Wadhih. The source PDF must be supplied and inspected first.
- Ten or more Istima questions per learning unit, listening stories, and question sets.
- Thematic Kalam dialogues and reliable pronunciation/accent assessment.
- Full per-option answer analysis and complete attempt-history/restart workflow.
- Complete teacher-wide student analytics, teacher onboarding/approval workflow, and class relationships/RLS.
- Multiple mini-games beyond the current word-scramble activity.

## Deployment
This archive contains one Vite project at its top level. In Vercel, set Root Directory to empty (repository root) after uploading these files at the root of the GitHub repository. Build command: `npm run build`. Output directory: `dist`.

Supabase remains optional for local demo mode. For cloud accounts, configure `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` and apply `supabase/schema.sql` in Supabase SQL Editor.
