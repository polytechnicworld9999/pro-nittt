# Pro-NITTT V8.7.1 Update Notes

- Added **Bulk Replace Error GTs** in Admin > Upload Content.
- Existing Error Grand Tests are replaced with the same Module + same GT number. No new GT is created.
- Admin shows total Error GT count, module-wise Error count, and Error/Active status on each GT card.
- File name Module/Set and CSV ModuleNo/SetNo are cross-checked.
- Already-correct Active GTs, missing GTs, duplicate files, wrong-set files, and files without exactly 100 valid questions are blocked before Replace All.
- **Bulk New Grand Tests** remains for new sets only and blocks Error-set files.
- No new Supabase SQL is required.
