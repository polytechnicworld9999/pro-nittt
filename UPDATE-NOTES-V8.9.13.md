# Pro-NITTT V8.9.13 - Email + 50% Offer Combined Fix

Replace/add these files, then redeploy on Vercel:
- src/App.jsx
- src/styles.css
- api/email-event.js
- api/progress-reminders.js
- api/email-unsubscribe.js
- vercel.json

Run supabase-email-v8-9-11.sql once in Supabase SQL Editor if not already run.

## What was wrong
V8.9.12 offer update was built from the pre-email App.jsx, so welcome / Grand Test result / pack activation email triggers were missing in the frontend. The api email files were still present, but the app never called them.

## Fixed now
- 50% Launch Offer visibility from V8.9.12 retained.
- Welcome email trigger restored.
- Welcome also retries on login for profiles created in the last 7 days. Server dedupes by event_key, so duplicate welcome emails are prevented. This lets a recently registered test account receive the welcome email after logout/login, without creating another Google account.
- Grand Test result email trigger restored.
- Pack activation email trigger restored.

## Test after redeploy
1. Logout from the newly registered test account.
2. Login again with the same account.
3. Wait 1-2 minutes. Check Inbox, Promotions and Spam. Search: pro.nittt8@gmail.com
4. In Supabase > Table Editor > email_events, check the welcome row status:
   - sent = Brevo accepted the email. Check Spam/Promotions and Brevo Transactional Logs.
   - failed = read the error column. Usually Brevo sender not verified or wrong BREVO_API_KEY / EMAIL_FROM.
   - no row = check Vercel env vars and whether email SQL table exists.

Required Vercel Production env vars:
BREVO_API_KEY, EMAIL_FROM=pro.nittt8@gmail.com, EMAIL_FROM_NAME=Pro-NITTT,
SITE_URL=https://pro-nittt.vercel.app, SUPABASE_URL, SUPABASE_ANON_KEY,
SUPABASE_SERVICE_ROLE_KEY, CRON_SECRET.
Redeploy after adding/changing env vars.
