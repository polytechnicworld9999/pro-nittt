# Pro-NITTT V8.7 - Bulk Grand Test CSV Upload

Baby, ippudu Admin lo Grand Test CSVs okkokkati ga upload cheyyalsina pani ledu.

## Ee update lo emi vachindi
- Admin > Upload Content > **Add Grand Test CSV Sets (100Qs Each) - Bulk Upload** lo okesari enni CSV files aina select cheyyochu.
- 48 GT files aina okesari select cheyyochu. File picker lo Ctrl+A tho folder lo unna anni CSVs select cheyyochu.
- Okka module files aina, leda anni 8 modules files kalipi aina select cheyyochu.
- Module ni CSV `Module` column leda file name `M1`, `M2` ... `M8` batti auto-detect chestundi.
- Module detect avvakapothe Admin lo select chesina module use chestundi.
- Files module wise, tarvatha file name natural order lo sort avutayi. Example Set2 tarvatha Set10 vastundi, Set1, Set10, Set2 order lo kadu.
- Bulk Preview lo prathi file ki Module, Planned Grand Test number, Practice Quiz range, questions count, topics, Ready/Error status kanipistundi.
- Error unna file ni Remove cheyyochu. Duplicate file, already publish ayina GT, 99 questions unna file, wrong module column unna file Publish All mundu block avutundi.
- Anni files Ready ayyaka **Publish All** okka click tho anni separate Grand Tests create avutayi.
- Publish chese mundu Supabase lo latest GT numbers malli check chestundi. Andhuke already unna GT overwrite avvadu, next numbers nundi start avutundi.
- 48 files publish chesetappudu progress bar kanipistundi. Safety kosam 4 GTs choppuna chunks lo publish chestundi.
- Madhyalo error vaste already publish ayina files remove ayyi, migilina files Bulk Preview lone untayi. Error fix chesi migilina files matrame publish cheyyochu.
- Prathi file ki Upload History kuda separate ga save avutundi.
- Okka file matrame select cheste old single-file Preview with first 3 questions kuda same ga work avutundi.
- Replace This Set kuda old lage okka file tho work avutundi.

## Ela use cheyyali
1. Admin > Upload Content ki vellu.
2. **Select Grand Test CSV File(s)** click cheyyi.
3. 48 CSV files anni select cheyyi.
4. Bulk Preview lo Module, file name, Planned Grand Test numbers check cheyyi.
5. Vere modules files kuda unte warning checkbox tick cheyyi.
6. Anni Ready unte **Publish All 48 Grand Tests** click cheyyi.
7. Progress complete ayye varaku page close cheyyaku.

## Important
- Prathi CSV lo exactly 100 valid questions undali.
- File names `M1_Set1_Questions.csv`, `M1_Set2_Questions.csv` laga unte order correct ga vastundi.
- CSV Module column mariyu file name module rendu veru ga unte file Error ga chupistundi. Mundu correct cheyyali.
- No new Supabase SQL is required for V8.7. Existing multi Grand Test table ne use chestundi.
