# Pro-NITTT V8.7.3 - Uneven Grand Test Numbers Fix

Baby, Module 5 lo GT2, GT3, GT4, GT5, GT6, GT8 unna issue ki ee update. GT1 mariyu GT7 missing ga kanipistunnayi, GT8 lo `M5_Set1_Questions.csv` undi.

## Em fix ayindi
- Admin > Upload Content > Module 5 Grand Test Sets card lo **GT numbers uneven** warning vastundi.
- **🔢 Fix Module 5 GT Numbers** button click cheste `GT8 → GT1` move avutundi. Final sequence **GT1, GT2, GT3, GT4, GT5, GT6**.
- Practice Quiz numbers kuda correct avutayi: GT8 Practice Quiz 36-40 → GT1 Practice Quiz 1-5. Final Practice Quiz 1-30.
- Next new upload **Grand Test 7** avutundi. GT9 create avvadu.
- Questions change avvavu. Learner attempts, Grand Test / Practice Quiz unlocks, payments mariyu Upload History kuda correct numbers ki move avutayi.
- Vere modules lo kuda uneven numbers unte **Fix All Uneven Modules** button kanipistundi.
- Root cause kuda fix ayindi: `M5_Set1_Questions.csv` lanti file lo Set number free ga unte ade GT number vastundi. Set1 file malli GT8 avvadu.
- File name lo Set number lekapothe generic CSV missing gap ni fill chestundi. Deleted GT placeholder next number ni munduki push cheyyadu.
- Bulk New Preview mariyu Publish rendu planned GT numbers ni same rule tho calculate chestayi.

## Deploy tarvatha ela cheyyali
1. V8.7.3 changed files GitHub lo replace chesi Vercel deploy cheyyi. **No new Supabase SQL.**
2. Admin > Upload Content ki velli Module 5 select cheyyi.
3. Kindha **Module 5 Grand Test Sets** card lo warning chudu.
4. **🔢 Fix Module 5 GT Numbers** click chesi confirmation lo OK cheyyi.
5. GT1-GT6 sequence vachinda, GT1 lo `M5_Set1_Questions.csv` unda check cheyyi.
6. Tarvatha kotta Set7 CSV upload cheste Grand Test 7 create avutundi.

## Changed files
- `package.json`
- `README-DEPLOY.md`
- `UPDATE-NOTES-V8.7.3.md`
- `src/App.jsx`
- `src/styles.css`
