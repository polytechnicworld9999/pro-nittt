# Pro-NITTT V8.9.14 Full Code

Changes:
- Home banner: Previous/Next text buttons removed. Transparent < > arrows on left/right.
- Home banner swipe: swipe left for next banner, swipe right for previous banner. Mouse drag also works. Auto banner timer resets after manual swipe/arrow.
- Exam Schedule tentative dates: Fri 5 Feb 2027, Sat 6 Feb 2027, Fri 12 Feb 2027, Sat 13 Feb 2027. Final dates to be confirmed by NTA / NITTT.
- New banner after Launch Offer: Material & Tests Prepared from Original NITTT Syllabus + PYQs.
- Email header now shows Pro-NITTT logo image inside every email.
- Sender icon in Gmail inbox is controlled by Google, not email code. Set the Google Account profile photo of pro.nittt8@gmail.com to public/icon-512.png for the small sender logo. A custom domain with BIMI is the permanent branded sender-logo setup later.

Deploy: upload/replace all files in GitHub repo root, keep src/api/public folders, redeploy on Vercel. Environment Variables stay in Vercel.
