# Pro-NITTT - Deploy Guide

Latest version includes:
- 7 Home banners before registration/login (AICTE NITTT, NTA exams, exam format, admit card/browser, exam schedule, Crack 8 Modules, Learn Quickly and Easily Freely and On the Go)
- Register and Login buttons - clicking opens registration/login right there (modal)
- Registration: Mobile (required) + Email (optional), then set 4-digit PIN
- Login: Mobile + 4-digit PIN
- No Admin button on learner side. Admin only at /admin
- Per module: first 20Qs Practice Quiz free, next 20Qs quizzes and 100Qs Grand Test show payment only when clicked (no prices on Home/Dashboard)
- 8 modules: MindMap, FlashCards, CheatSheets, Summary, PPTs, 5 x 20Qs Practice Quizzes, 100Qs Grand Test
- Member progress trackers: overall, module-wise, FlashCards, quizzes, resources, recent activity
- Admin: members, activities, CSV question upload (100Qs per module auto-creates quizzes + grand test), resource update

## Deploy on Vercel (GitHub method)
1. Unzip this file.
2. Open GitHub repo: polytechnicworld9999/pro-nittt
3. Upload ALL unzipped files to the repo root (package.json must be at root, not inside a folder). Replace old files if asked.
4. Vercel project > Settings > Environment Variables. Add:
   - VITE_SUPABASE_URL = https://zekndqlbvzdrogssbgnm.supabase.co
   - VITE_SUPABASE_ANON_KEY = your Supabase publishable/anon key
   - VITE_ADMIN_EMAIL = your admin email (choose your own)
   - VITE_ADMIN_PASSWORD = your strong admin password (choose your own)
5. Vercel > Deployments > latest > Redeploy.
6. Open https://pro-nittt.vercel.app/ and admin at https://pro-nittt.vercel.app/admin

## Supabase (optional, for cross-device member list)
Supabase Dashboard > SQL Editor > paste supabase-schema.sql > Run.
Without this, the site still works; members/progress are stored in each user's browser.

## Question CSV format (Admin > Upload Questions)
question,optionA,optionB,optionC,optionD,answer,explanation
Answer column: A / B / C / D
Upload 100 questions per module.

## Important notes
- Do not share your admin email/password publicly.
- PIN login in this version is stored in the browser. For full production security, move to Supabase Auth later.
- UPI ID in code: pronittt@okicici (change in src/App.jsx, const UPI_ID, if needed).
