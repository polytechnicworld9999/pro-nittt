# Pro-NITTT V8.9.7 - PhonePe Business Test Payment

- Module Pack / All 8 Modules payment modal now shows a PhonePe Business Test Payment box.
- QR code (public/phonepe-test-qr.png) encodes the exact UAT test link given by admin.
- "Open PhonePe Test Payment" button opens the test link in a new tab / PhonePe app.
- "Copy Test Payment Link" button copies the link.
- Test link expires 25 Dec 2026, 11:54 PM IST and is a single test order link.
- Existing UPI payment and "I Have Paid" activation flow are unchanged. No auto-unlock from the test link.
- Production note: generate a separate PhonePe order/link per learner and verify payment status on the server before unlocking. Do not use one static link for all learners.
- No new Supabase SQL.
