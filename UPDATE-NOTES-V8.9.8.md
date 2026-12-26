# Pro-NITTT V8.9.8 - Auto Comic Title & Description

- Comic Title and Comic Description are now automatic for all 8 modules, 36 comic parts (Module 1: 4, Module 2: 5, Module 3: 4, Module 4: 5, Module 5: 4, Module 6: 4, Module 7: 6, Module 8: 4).
- Admin only uploads the Comic PDF. Title and description are filled from the comic coverage map and saved with the part.
- Manual Comic Title / Description inputs are removed. Admin shows an auto preview for the selected module and part, and selected PDFs show their auto titles.
- Already uploaded comic parts also display the new auto title and description on the learner side.
- Extra parts beyond the map get a clean automatic fallback title and description.
- Optional SQL: supabase-update-v8-9-8-comic-titles.sql updates existing database rows too. Not required for display.
