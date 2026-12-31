# Pro-NITTT V8.9.20 Domain Update

New official domain: https://pro-nittt.in

Changed from https://pro-nittt.vercel.app to https://pro-nittt.in in:
- index.html canonical, hreflang, Open Graph, Twitter card and schema URLs
- public/robots.txt sitemap URL
- public/sitemap.xml page and image URLs
- api/email-event.js default SITE_URL for email buttons and logo

Deploy this version only after https://pro-nittt.in opens the site on Vercel.

Also update:
- Vercel Environment Variable: SITE_URL=https://pro-nittt.in, then redeploy
- Supabase Authentication URL Configuration: Site URL https://pro-nittt.in
- Supabase Redirect URLs: https://pro-nittt.in/**, https://www.pro-nittt.in/** and keep https://pro-nittt.vercel.app/** for some days
- Google Search Console: add pro-nittt.in property and submit https://pro-nittt.in/sitemap.xml
