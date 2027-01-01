# Pro-NITTT V8.9.26 - Admin Tools Update

## Kottha features
1. **Announcements tab (Admin)**: banner message admin nundi marchachu. Title, message, points, button link, colour, expiry date. Save cheste learner home first banner + scrolling strip lo kanipistundi.
2. **Offer / Coupon tab (Admin)**: offer label, Quiz/Grand/Module/All prices (MRP + offer), offer ON/OFF. Coupon code + extra discount % + applies-to (packs/module/all/everything). Coupon pricing page lo kanipistundi, payment modal lo code enter cheste UPI amount taggutundi, payment record lo coupon save avutundi.
3. **Bulk Email tab (Admin)**: All / Free only / Paid only users ki Brevo email. Mundu "Send Test to Me" chusko. Oka send max 150 (Brevo free daily ~300). Unsubscribe chesina vallaki velladu.
4. **Activities search**: email/action/details search + action filter. Latest 500 activities load avutayi.

## Deploy steps
1. Supabase SQL Editor lo `supabase-update-v8-9-26-admin-tools.sql` run cheyyi (okkasari). Admin email pronittt_admins lo unda leda chusko, SQL last lo comment lo undi.
2. Ee code GitHub/Vercel ki deploy cheyyi (usual ga).
3. Admin open chesi Announcements tab lo test announcement save chesi learner home lo chudu.
4. Bulk Email: mundu test email neeku pampu, tarvate bulk.

## Notes
- Announcement/Offer settings `pronittt_site_settings` table lo save avutayi, andaru chadavachu, admin matrame marchagalaru (RLS).
- Bulk email ki kotta env vars avasaram ledu, unna Brevo + Supabase vars ye vadutundi.
- Offer OFF cheste MRP price ye charge avutundi, launch banner/strip hide avutayi.
