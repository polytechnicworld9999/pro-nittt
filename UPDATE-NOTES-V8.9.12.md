# Pro-NITTT V8.9.12 - 50% Launch Offer Visibility Update

Replace only:
- src/App.jsx
- src/styles.css

Then redeploy on Vercel. No SQL or environment variable changes.

## What was wrong
Prices were already offer prices (Quiz Rs.10, Grand Test Rs.49, Module Pack Rs.299, All 8 Modules Rs.1,999), but the 50% Launch Offer was not visible clearly:
- Launch banner was 8th in rotation.
- Pricing cards showed only offer price, no regular price strike or 50% OFF.
- Dashboard had no offer section.
- Payment popup showed only payable amount.

## Fixed now
- Launch Offer banner is first on home page.
- Permanent 50% Launch Offer strip on Home and Dashboard.
- Pricing section shows Quiz, Grand Test, Module Pack and All 8 Modules with regular price strike, offer price, 50% OFF and savings.
- Module page, podcast lock and comic lock show regular vs offer price.
- Locked Practice Quiz shows Rs.20 -> Rs.10, Grand Test shows Rs.99 -> Rs.49.
- Payment popup shows regular price strike, offer price, 50% OFF and amount saved.

After redeploy, if the old page still shows, close and reopen the installed app / hard refresh once. PWA cache can show the previous version for a short time.
