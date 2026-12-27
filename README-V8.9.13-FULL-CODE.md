# Pro-NITTT V8.9.13 Full Code

This is the complete project code: frontend, public/PWA files, email API functions, Vercel config and Supabase SQL files.

Includes:
- V8.9.10 Ready screen, Pause/Resume test, contact email, 50% Launch Offer prices
- V8.9.11 Brevo emails: welcome, Grand Test result, pack activation, progress reminders
- V8.9.12 50% Launch Offer visibility on Home, Dashboard, pricing, module, payment popup
- V8.9.13 email triggers restored with offer update; recent-profile welcome retry on login

## Deploy
1. Extract this zip.
2. Upload/replace ALL files in the GitHub repo root. Keep folder structure: src, api, public.
3. In Vercel, confirm Production Environment Variables exist (see .env.example for names only). Real secret values stay only in Vercel, never in GitHub.
4. Redeploy on Vercel.
5. If email SQL was not run yet, run supabase-email-v8-9-11.sql once in Supabase SQL Editor.
6. Test: logout and login with the recently registered account, wait 1-2 minutes, check Inbox/Promotions/Spam for pro.nittt8@gmail.com.

Build settings: Framework Vite, Build Command: npm run build, Output Directory: dist.
