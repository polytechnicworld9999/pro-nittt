# Pro-NITTT V8.9.0 - Comics + Instant Review

## Comics
- New learner **💬 Comics** tab in every module.
- Admin > Upload Content > **4. Comic PDF Parts**.
- Upload one PDF or many PDFs together.
- File names like `Module1-Part1-Comic.pdf`, `Module1-Part2-Comic.pdf` auto-detect Module and Part.
- Every Part is separate. Replace/delete/restore one Part without affecting other Parts.
- Wrong-module warning, duplicate Part check, 50 MB PDF limit.
- Learner PDF reader with Part tabs, zoom, Previous/Next Part, Open Full Screen and resume Part.
- Access: Part 1 free in every module, including Module 1. Part 2 onwards with Module Pack / All 8 Modules Pack. Any module can have 4, 5, 6, 7, 8, 9 or more comic parts, up to Part 99.
- Upload History supports Comic PDF Parts.

## Instant Review
- Practice Quizzes and Weak Topic Practice: Instant Review is ON by default.
- Selecting an answer instantly shows Correct/Wrong, correct answer and explanation.
- Revealed questions lock so the first answer stays final.
- Learner can turn Instant Review ON/OFF. Turning ON reveals already answered questions.
- Live Correct / Wrong / Answered counts.
- Grand Tests stay in Exam Mode; answers open only after submit.
- After submit, review filters: All, Wrong, Correct, Unattempted.

## Supabase
Run once before first comic upload:

`supabase-update-v8-9-comics.sql`

It creates the `comics` Storage bucket, `module_comics` table, admin-only write policies and Upload History support for comics. Safe to run again.

## Changed files from V8.7.3
- `package.json`
- `index.html`
- `public/manifest.json`
- `public/sw.js`
- `src/App.jsx`
- `src/styles.css`
- `supabase-schema.sql`
- `supabase-update-v8-9-comics.sql`
- `README-DEPLOY.md`
- `UPDATE-NOTES-V8.9.md`
