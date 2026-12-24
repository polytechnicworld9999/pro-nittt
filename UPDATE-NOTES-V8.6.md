# Pro-NITTT V8.6 Update Notes

## What changed
1. Practice Quizzes, Grand Tests and Weak Topic Practice now show a clear question number on every question card: Q1, Q2, Q3 and "Question 1 of 20" / "Question 1 of 100". The number remains visible in the submitted answer review also.
2. "Issue in this module?" is removed from the top of the module page. It now appears as a small compact strip at the very end of the module page, with small Give Feedback and Payment Error buttons. The feedback functions are unchanged.
3. Attempts tracking is already saved in Supabase when a learner submits a test. This update makes the count more visible:
   - Learner dashboard: total Quiz Attempts with Practice / Grand / Weak breakdown.
   - Each Practice Quiz card: that learner's Attempts count for that quiz and best score.
   - Each Grand Test card: that learner's Attempts count for that Grand Test and best score.
   - Admin > Members: each user's total Attempts with Practice / Grand / Weak breakdown.
   - Existing tracking remains: Recent Attempts, module-wise Admin attempts, total Admin attempts and leaderboard attempts count.

## Important attempts note
An attempt is counted when the learner clicks Submit Test. If a learner only opens/starts a test and leaves without submitting, it is not counted as an attempt. Each submitted re-attempt creates a new attempt record, so unlimited re-attempts are counted separately. Question-wise correct/wrong data is also saved for weak-topic tracking.

## How to update GitHub / Vercel
Changed-files ZIP lo unna ee 2 files matrame replace cheyyandi:
- src/App.jsx
- src/styles.css

GitHub repo lo same paths lo old files replace chesi Commit cheyyandi. Vercel automatic ga redeploy chestundi.
No new Supabase SQL is required for V8.6.

Full ZIP is the complete V8.6 project code based on V8.5.
