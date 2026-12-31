# Pro-NITTT V8.9.21 - Support Email, Refund/Contact Pages, Expired Test Link Removed

- Contact email changed everywhere from pro.nittt8@gmail.com to support@pro-nittt.in:
  Privacy Policy, Terms, footer, email footer, email Reply-To and sender fallback.
- Footer now shows Support email (it was missing) plus Refund & Payment Issues and Contact Us links.
  The /refund page starts with a Payment issue section so learners know what to do first,
  while the page heading stays Refund and Cancellation Policy for payment gateway review.
- New pages: /refund (Refund and Cancellation Policy) and /contact (Contact Us).
  Needed for payment gateway approval. Business address and phone are not published yet;
  add them on the Contact page if the gateway asks.
- Legal pages last-updated date changed to 31 December 2026.
- Privacy Payments line now covers UPI apps or payment gateway partners.
- Expired PhonePe test payment box removed from the pack payment popup
  (test link expired 25 December 2026). Manual UPI payment remains until the real gateway is live.
- Google schema now includes Organization with logo, support email and contact point.
- Sitemap adds /refund and /contact. Service worker cache bumped to pro-nittt-v8-9-21.

Upload the changed files to GitHub and wait for the Vercel deployment.
No Supabase SQL and no new Vercel env vars are needed for this update.
Note: outgoing emails still use EMAIL_FROM in Vercel; set it to support@pro-nittt.in
after the domain is verified in Brevo.
