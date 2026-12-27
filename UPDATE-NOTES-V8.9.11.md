# Pro-NITTT V8.9.11 Email Update

This update includes V8.9.10 also. If V8.9.10 is not deployed yet, deploy this one directly.

## Emails added

1. **Welcome email** after new registration/profile creation.
2. **Grand Test result email** after every Grand Test submit: score, time, extra time, weak topics, overall progress.
3. **Pack activation email** after Module Pack / All 8 Modules Pack unlock: amount paid, amount saved, lifetime validity.
4. **Progress reminder email** by daily cron at 7:00 PM IST:
   - New learner with no attempt: after 2 days.
   - Learner inactive for 3+ days.
   - Maximum one progress reminder in 7 days per learner.
   - Includes overall progress, attempts, best Grand Test, module-wise progress, weak topics, next step and unsubscribe link.

Sender shown to learners:

```text
Pro-NITTT <pro.nittt8@gmail.com>
Reply-To: pro.nittt8@gmail.com
```

Emails are sent through Brevo API. Do not put Gmail password or App Password in the website code.

## Files to add/replace

- `src/App.jsx` replace
- `src/styles.css` replace
- `api/email-event.js` add
- `api/progress-reminders.js` add
- `api/email-unsubscribe.js` add
- `vercel.json` replace

## Setup Step 1: Brevo free account

1. Create a free Brevo account using `pro.nittt8@gmail.com`.
2. Go to **Settings > Senders & IPs > Senders**.
3. Add sender:
   - Name: `Pro-NITTT`
   - Email: `pro.nittt8@gmail.com`
4. Open the verification email in Gmail and click verify.
5. Go to **Settings > SMTP & API > API Keys**.
6. Generate a new API key named `Pro-NITTT Vercel`.
7. Copy the API key. Do not share it in chat or GitHub.

Brevo free plan is suitable for starting. If daily emails grow beyond the free limit, upgrade later or move to a custom domain sender.

## Setup Step 2: Supabase SQL

Run `supabase-email-v8-9-11.sql` once in Supabase SQL Editor.

It creates:

- `email_events` for duplicate prevention and send status tracking.
- `email_preferences` for progress reminder unsubscribe and last reminder date.

## Setup Step 3: Vercel Environment Variables

In Vercel project > **Settings > Environment Variables**, add these for Production:

```text
BREVO_API_KEY=your Brevo API key
EMAIL_FROM=pro.nittt8@gmail.com
EMAIL_FROM_NAME=Pro-NITTT
SITE_URL=https://pro-nittt.vercel.app
SUPABASE_URL=same value as VITE_SUPABASE_URL
SUPABASE_ANON_KEY=same value as VITE_SUPABASE_ANON_KEY
SUPABASE_SERVICE_ROLE_KEY=Supabase service_role / secret key
CRON_SECRET=any long random text, minimum 16 characters
```

Important:

- `SUPABASE_SERVICE_ROLE_KEY` is secret. Add it only in Vercel Environment Variables.
- Never add service role key to GitHub, frontend code, or `VITE_` variables.
- Existing `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` should remain as they are.

## Deploy and test

1. Add/replace the files above.
2. Redeploy on Vercel.
3. Test with a new Google account: welcome email should arrive.
4. Complete one Grand Test: result email should arrive.
5. Unlock a test pack: pack activation email should arrive.
6. Check Supabase table `email_events`: status should be `sent`.
7. Progress reminders run daily at 7:00 PM IST for eligible inactive learners.

If Brevo/env setup is pending, the website still works normally; emails simply will not send until setup is completed.

## Deliverability note

Sending from a Gmail address through Brevo works for starting, but some emails may land in Promotions/Spam initially. Ask early learners to mark **Not Spam** and add `pro.nittt8@gmail.com` to contacts.

Long-term best setup is a custom domain email like `hello@pro-nittt.in` with SPF/DKIM authentication. Until then, Gmail sender + Brevo is the practical start.
