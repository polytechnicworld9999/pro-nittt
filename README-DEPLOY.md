# Pro-NITTT V8.5 - Question CSV Column Fix

## Baby, problem enti?
Screenshot lo question place lo `M2-Q-001` kanipistundi. Options lo `2`, `1`, `Unit 1`, `Characteristics of Professionals` vastunnayi.

Reason: CSV lo `Question_ID, Module, Unit_No, Unit, Topic` ane extra columns unnayi. Old parser first column ne question ani, next 4 columns ne options ani fixed ga teesukundi. Andhuke actual question, options, answer shift ayyayi. All modules lo same CSV format unte anni tests ilane kanipistayi.

## V8.5 lo fix chesindi
- CSV header names batti columns detect chestundi. Fixed column positions meeda depend avvadu.
- Ee format correct ga read chestundi: `Question_ID, Module, Unit_No, Unit, Topic, Question, Option_A, Option_B, Option_C, Option_D, Answer, Explanation`
- Simple format kuda work avuthundi: `question, optionA, optionB, optionC, optionD, answer, explanation, topic`
- `module_code, unit, question_en, option_a, option_b, option_c, option_d, correct_option, explanation_en` format kuda support chestundi.
- Answer `A/B/C/D`, `Option A`, `1/2/3/4`, leda full correct option text unna kuda detect chestundi.
- Question ID ni question ga accept cheyyadu. Actual question, 4 different options, correct answer lekapothe publish avvadu.
- Upload Preview lo first 3 questions, options, correct answer clear ga chupistundi. Publish mundu check cheyyochu.
- Already wrong ga save ayina Grand Test sets Admin lo red warning tho kanipistayi.
- Wrong questions unna test learner side open avvadu. Card lo `Update Pending` ani kanipistundi. Payment kuda teesukodu.
- V8.4 timer mariyu Submit kinda chinna Report Issue kuda ee version lo unnayi.

## Important: deploy tarvatha cheyyalsindi
Already database lo save ayina wrong data lo actual question, Option C/D, correct answer save avvaledu. Andhuke code deploy chesina matrame old tests automatic ga correct avvavu. Same CSV files ni malli upload cheyyali.

1. V8.5 changed files GitHub lo replace chesi Vercel deploy cheyyi.
2. Timer SQL inka run cheyyakapothe `supabase-update-v9-test-timer.sql` Supabase lo run cheyyi.
3. Admin > Upload Content ki vellu.
4. Module select cheyyi. Red warning unna Grand Test card lo **Replace This Set** click cheyyi.
5. Ade Grand Test ki sambandhinchina same original CSV select cheyyi. **New Grand Test ga upload cheyyaku.**
6. Preview lo first 3 actual questions, 4 options, correct answer check cheyyi.
7. Correct ga unte **Replace Grand Test** publish cheyyi.
8. All modules lo red warning unna prathi Grand Test set ki ide process repeat cheyyi.
9. Learner side Practice Quiz open chesi question + options correct ga unnaya check cheyyi.

---

# Pro-NITTT V8.4 - Test Timer + Small Report Issue

## Baby, ee update lo em chesanu
- Test page top lo unna pedda **Report Test Issue** row remove chesanu.
- Test last lo **Submit Test button kinda** chinna ga **Report Issue** link matrame unchanu.
- Result tarvatha kuda action buttons kinda ade chinna **Report Issue** link untundi.
- **Practice Quiz ki 15 mins timer** add chesanu.
- **Weak Topic Practice ki kuda 15 mins timer** untundi.
- **Grand Test ki 100 mins timer** add chesanu.
- Timer test page lo sticky ga kanipistundi, scroll chesina time kanipistundi. Answered count kuda chupistundi.
- Last 1 minute lo timer amber colour ki maruthundi.
- Time complete ayyaka test auto-submit avvadu. Timer **red colour** lo **Extra Time +0:01, +0:02...** ani count avuthundi.
- Submit chesaka result lo **Allowed Time, Time Taken, Extra Time Taken** clear ga display avuthayi.
- Extra time unte **Extra Time Taken red colour** lo kanipistundi. Time lopala complete cheste **Completed within time** ani vastundi.
- Dashboard Recent Attempts lo kuda time mariyu extra time kanipistayi.

## Deployment
1. Mundu Supabase SQL Editor lo `supabase-update-v9-test-timer.sql` run cheyyi. Idi attempt time history save cheyyadaniki.
2. SQL run cheyyakapoyina test submit fail avvadu; app basic attempt save chestundi. Kani time history database lo save avvadaniki SQL run cheyyadam better.
3. Changed-files zip lo unna files GitHub lo replace cheyyi: `package.json`, `README-DEPLOY.md`, `supabase-schema.sql`, `supabase-update-v9-test-timer.sql`, `src/App.jsx`, `src/styles.css`.
4. Vercel deploy ayyaka Practice Quiz open chesi **15:00** timer, Grand Test open chesi **1:40:00** timer check cheyyi.
5. Test last ki scroll chesi Submit kinda chinna **Report Issue** unda leda check cheyyi.

---

# Pro-NITTT V8.3 - Mobile PWA App Install

## Avunu baby, mobile lo direct app laga vastundi
Ee update tho Pro-NITTT proper **PWA (Progressive Web App)** ga ready ayyindi.
- Mobile home screen meeda **Pro-NITTT icon** vastundi.
- Icon tap cheste browser address bar lekunda **standalone app laga** open avuthundi.
- Android Chrome lo browser support unte **Install App** button direct install prompt open chestundi.
- iPhone Safari lo **Share > Add to Home Screen > Add** cheyyali.
- Home page lo **Install App** button, page kinda footer lo **Install Pro-NITTT App** button add chesamu. Dashboard middle lo extra card pettaledu.
- Already app nunchi open cheste footer lo **Pro-NITTT App Installed** ani kanipistundi.
- Service worker add chesamu. Kani Supabase login, tests, payments, admin data cache cheyyadu; latest content kosam network-first ga work chestundi.
- Internet matram kavali: Google login, tests, payments and latest module content online lone work avuthayi.

## Deployment
1. Ee V8.3 ki **kottha SQL ledu**.
2. Changed-files zip lo unna files GitHub lo replace cheyyi: `index.html`, `package.json`, `vercel.json`, `README-DEPLOY.md`, `public/manifest.json`, `public/sw.js`, `src/App.jsx`, `src/main.jsx`, `src/styles.css`.
3. Vercel deploy complete ayyaka mobile Chrome lo site open chesi okkasari refresh cheyyi.
4. **Install App** button tap cheyyi. Direct prompt rakunte Chrome **⋮ menu > Install app / Add to Home screen** use cheyyi.
5. iPhone ayithe Safari lo open chesi **Share > Add to Home Screen** cheyyi.
6. Home screen icon nunchi open cheste address bar lekunda app laga ravali.

---

# Pro-NITTT V8.2 - English-Only UI + Clean Dashboard

## Ee update lo em changes?
- Learner pages motham **English-only wording**: Dashboard, Module page, Practice Quizzes, Grand Tests, Feedback form, Login, Profile and messages.
- Admin pages lo kuda mixed Telugu wording ni English ki marchamu, so full site professional ga untundi.
- Dashboard middle lo unna pedda **Feedback / Issue** card remove chesamu.
- Feedback ippudu **top header button** and **bottom floating button** nunchi matrame open avuthundi. Module/test/payment daggara unna chinna contextual **Report Issue** options matrame unchamu, endukante avi module/test details automatic ga fill chestayi.
- Learner submit chesina feedback status **My Profile > My Feedback** lo kanipistundi.
- Recent Attempts empty unte clear English guidance kanipistundi.
- Dashboard/Profile/Module page open ayinappudu page top nunchi start avuthundi.
- Mobile header buttons and Today's 10-Minute Plan buttons clean ga arrange avuthayi.

## Deployment
1. Ee V8.2 ki **kottha SQL run cheyyalsina avasaram ledu**. V8 SQL already run chesi unte chalu.
2. GitHub repo lo files replace cheyyi. Main ga `src/App.jsx`, `src/styles.css`, `package.json`, `README-DEPLOY.md`.
3. Full zip upload chesthe anni files root lo undela chudu. `package.json` root lo undali.
4. Vercel deploy complete ayyaka learner login tho Dashboard open chesi check cheyyi: middle Feedback card undakudadu, top and bottom Feedback buttons matrame undali.
5. My Profile open chesi **My Feedback** section kanipistunda check cheyyi.

---

# Pro-NITTT V8 - Feedback + Admin Unlock Access + SEO

## V8 kottha features
- Login ayyaka learner ki Header, Dashboard, Module page, Test result and floating **💬 Feedback** button kanipistundi.
- Feedback types: **Content, Tests / Grand Tests, Payment Error, Technical Issue, Suggestion, Other**.
- Learner module, rating, subject, mobile/WhatsApp and full issue details submit cheyyochu.
- Payment modal lo **💳 Payment Issue? Give Feedback** shortcut undi. Plan and amount automatic ga feedback lo fill avuthayi.
- Admin Dashboard lo kottha **Feedback** tab: total/new/payment errors, category/status/module filters, search, admin note, status change, email reply, CSV export and delete.
- Admin Dashboard lo kottha **Unlock Access** tab: learner ni select chesi Practice Quiz, Grand Test, Module Pack or All 8 Modules Pack direct ga unlock/remove cheyyochu.
- Payment Error feedback card lo **🔓 Unlock Access** click cheste aa learner, module and possible Grand Test/Quiz/Pack automatic ga select avuthayi.
- Members table lo prathi learner ki **Manage Access** button undi.
- Admin unlock/remove history reason and note tho save avuthundi.
- SEO: title, description, keywords, Open Graph, Twitter card, structured data, FAQ schema, robots.txt, sitemap.xml, manifest and social preview image update chesamu.
- Home page lo visible SEO section: **NITTT Previous Papers Practice, Old Papers Pattern & Mock Tests for All 8 Modules**.

## V8 deployment order (important)
1. Supabase > SQL Editor > New query.
2. `supabase-update-v8-feedback-unlock.sql` full copy chesi **Run** cheyyi.
3. Result lo `feedback`, `unlocks`, `unlock_grants` counts kanipinchali.
4. GitHub repo lo V8 files upload/replace cheyyi. Especially `src/App.jsx`, `src/styles.css`, `index.html`, `package.json`, `public/robots.txt`, `public/sitemap.xml`, `public/manifest.json`, `public/og-image.png`, `public/icon-192.png`, `public/icon-512.png`.
5. Vercel deploy complete ayyaka learner login tho Feedback submit chesi test cheyyi.
6. https://pro-nittt.vercel.app/admin > Feedback tab lo message kanipinchali.
7. Admin > Unlock Access lo nee test learner ki oka Grand Test unlock chesi, learner refresh chesi access open ayinda check cheyyi.

## Google Search lo list avvalante
Meta tags matrame first rank guarantee cheyyavu. Deploy tarvatha ee steps compulsory:
1. Google Search Console open chesi `https://pro-nittt.vercel.app/` property add/verify cheyyi.
2. Sitemaps section lo `sitemap.xml` submit cheyyi.
3. URL Inspection lo home page URL petti **Request Indexing** click cheyyi.
4. Search Console lo Coverage/Pages report lo indexing status check cheyyi.
5. Site link ni college groups, Telegram/WhatsApp, YouTube description, blog/article and teacher communities lo share cheyyi. Quality backlinks ranking ki help avuthayi.
6. Module-wise useful content and previous papers pattern practice regular ga update chesthu undu.

> Keywords added: NITTT previous papers, NITTT old papers, NITTT previous year papers, NITTT PYQs, NITTT 8 modules, NITTT mock tests, NITTT online mock test, NITTT practice tests, NITTT Grand Tests, NITTT MCQs, NITTT question bank, Module 1-8 mock tests and previous papers.

---

# Pro-NITTT V7 - 5+ Grand Tests per Module

## V7 main rule
- Prathi **100Qs CSV = 1 separate Grand Test set**.
- Patha CSV already unte adi **Grand Test 1**.
- Kottha CSV upload cheste **Grand Test 2**, tarvatha **3, 4, 5, 6...** create avuthayi.
- Kottha set upload chesina **patha Grand Tests replace avvavu**.
- Each module ki **5+ Grand Tests** add cheyyochu, limit ledu.
- Each set lo module topics anni cover ayyela 100Qs undali.

## Practice Quiz numbering
- Grand Test 1 CSV -> Practice Quiz **1-5**
- Grand Test 2 CSV -> Practice Quiz **6-10**
- Grand Test 3 CSV -> Practice Quiz **11-15**
- Grand Test 4 CSV -> Practice Quiz **16-20**
- Grand Test 5 CSV -> Practice Quiz **21-25**
- Grand Test 6 CSV -> Practice Quiz **26-30**, ila continue.

## First deployment steps (important order)
1. Supabase > SQL Editor > New query.
2. `supabase-update-v7-multi-grand-tests.sql` full copy chesi **Run** cheyyi.
3. Result lo module-wise active Grand Tests count kanipistundi. Existing questions unna modules lo Grand Test 1 create avuthundi.
4. GitHub repo lo V7 files upload/replace cheyyi. Especially `src/App.jsx`, `src/styles.css`, `index.html`, `package.json`.
5. Vercel deploy complete ayyaka https://pro-nittt.vercel.app/admin open cheyyi.
6. Admin > Upload Content > Module select cheyyi.
7. Card lo current Grand Tests count and next Grand Test number kanipistundi.
8. Kottha 100Qs CSV select cheyyi. Preview lo **New Grand Test 2/3/4...** ani confirm chesi Publish cheyyi.


> **SQL error fix:** `column "type" does not exist` or `column p.dept does not exist` ani vaste, ee updated V7 SQL ni malli full ga run cheyyi. Patha attempts/profiles tables ki missing columns automatic ga add avuthayi. Safe to run again.

## CSV rules
- Exactly **100 valid questions** undali. 99 or 101 unte publish avvadu.
- Columns: `question, optionA, optionB, optionC, optionD, answer, explanation, topic`
- `topic` optional, kani weak-topic tracking kosam ivvadam best.
- Same CSV lo duplicate question unte error vasthundi.
- Already unna Grand Test tho 90+ questions same unte duplicate set ani publish block avuthundi.
- File name example: `M2_Set2_Questions.csv`, `M2_Set3_Questions.csv`.

## Replace / Delete / Restore
- Normal upload = **new Grand Test add**.
- Upload Content lo unna set card lo **Replace This Set** click chesthene aa set replace avuthundi.
- **Delete This Set** aa Grand Test matrame remove chestundi. Migatha sets safe.
- Upload History lo Grand Test 1, 2, 3 separate rows ga kanipisthayi.
- Deleted/replaced set ni History nunchi Restore cheyyochu.

## Pricing / unlocks
- Practice Quiz 1 free.
- Other Practice Quizzes: ₹10 each.
- Each Grand Test: ₹50 each.
- Module Pack ₹299: aa module lo current + future anni Practice Quizzes and Grand Tests unlock.
- All 8 Modules Pack ₹1,999: anni modules lo current + future anni Grand Tests unlock.
- Patha Grand Test 1 unlock chesina learner ki Grand Test 1 open ga ne untundi.

---

# Pro-NITTT - Google Login + Per Module Upload Version

## Kottha features
- Registration/Login: Continue with Google (first time automatic registration)
- Backup: Email login link
- Mobile number login ki kadu, profile lo optional WhatsApp number matrame
- Admin login kuda Google mail thone, only admin Gmail ki /admin access
- Per module upload: Quiz Questions CSV separate, Resources Excel separate
- Resources Excel sheets: Flashcards, Slides_PPT, Summary, CheatSheet, MindMap
- Upload preview, error row numbers, Publish button. Only selected module update avuthundi
- Progress, attempts, unlocks Supabase lo save, vere device lo login ayina kanipisthayi
- 7 banners, first 20Qs free, prices Home/Dashboard lo kanipinchavu

## Step 1: Google Cloud setup (okkasari)
1. https://console.cloud.google.com/ open cheyyi, kottha project create cheyyi (Pro-NITTT)
2. APIs & Services > OAuth consent screen: External select chesi, App name Pro-NITTT, nee email petti save cheyyi. Publish cheyyi (Testing lo unte only test users login avutharu)
3. APIs & Services > Credentials > Create Credentials > OAuth client ID > Web application
4. Authorized redirect URIs lo idi add cheyyi:
   https://zekndqlbvzdrogssbgnm.supabase.co/auth/v1/callback
5. Create chesaka Client ID, Client Secret vasthayi. Secret evariki share cheyyaku

## Step 2: Supabase setup
1. Supabase project > Authentication > Providers > Google: Enable chesi Client ID, Client Secret paste chesi Save
2. Authentication > URL Configuration:
   - Site URL: https://pro-nittt.vercel.app
   - Redirect URLs: https://pro-nittt.vercel.app/**  and  http://localhost:5173/**
3. SQL Editor lo supabase-schema.sql motham paste cheyyi
4. Last line lo CHANGE_THIS_TO_YOUR_ADMIN_GMAIL badulu nee admin Gmail petti Run cheyyi

## Step 3: Vercel Environment Variables
- VITE_SUPABASE_URL = https://zekndqlbvzdrogssbgnm.supabase.co
- VITE_SUPABASE_ANON_KEY = nee Supabase publishable/anon key
- VITE_ADMIN_EMAIL = nee admin Gmail (Supabase admins table lo pettina ade email)
Admin password inka avasaram ledu.

## Step 4: Deploy
1. Zip unzip chesi files anni GitHub repo root lo upload cheyyi (package.json root lo undali)
2. Vercel > Deployments > Redeploy
3. Site: https://pro-nittt.vercel.app
4. Admin: https://pro-nittt.vercel.app/admin (nee admin Gmail tho login avvu)

## Content upload
Admin > Upload Content > Module select cheyyi
- M1_Questions.csv upload > Preview > Publish
- M1_Resources.xlsx upload > Preview > Publish
Alage M2 to M8. Templates separate ga ichanu.

## Notes
- UPI ID code lo: pronittt@okicici (src/App.jsx lo UPI_ID). Wrong ayithe change cheyyali.
- Payment ippatiki manual confirm (I Have Paid button). Tarvatha payment gateway add cheyyachu.


## V4 updates: Leaderboard, Admin Statistics, Packs, SEO, Weak Topics
1. Supabase > SQL Editor lo `supabase-update-v4.sql` full copy chesi Run cheyyi.
2. GitHub lo `index.html`, `src/App.jsx`, `src/styles.css` replace cheyyi.
3. `public/robots.txt` and `public/sitemap.xml` upload cheyyi.
4. Vercel deploy ayyaka Google Search Console lo `https://pro-nittt.vercel.app/sitemap.xml` submit cheyyi.
5. Leaderboard points: best quiz/grand scores + attempts bonus. Email/mobile public ga kanipinchavu.
6. Weak topics kosam future Questions CSV lo optional 8th column `topic` add cheyyochu.


## V5 Podcast update
1. Supabase > SQL Editor lo `supabase-update-v5-podcast.sql` run cheyyi.
2. GitHub lo `src/App.jsx` and `src/styles.css` replace cheyyi.
3. Admin Portal > Upload Content > module select chesi 3rd card **Podcast Audio** lo MP3 upload chesi **Upload & Publish Podcast** click cheyyi.
4. Learner ki module page lo **Podcast** tab kanipistundi. Module 1 full free, other modules first 10 minutes free preview, full podcast pack lo open avuthundi.

## V6 Upload History Admin update
1. Supabase > SQL Editor lo `supabase-update-v6-upload-history.sql` full copy chesi Run cheyyi.
2. GitHub lo `src/App.jsx` and `src/styles.css` replace cheyyi.
3. Vercel deploy ayyaka Admin Portal open cheyyi: https://pro-nittt.vercel.app/admin
4. Kottha tab: **Upload History**.
5. **Current Active Uploads** lo Module 1 to 8, Questions CSV / Resources Excel / Podcast Audio active files kanipisthayi.
6. Wrong file unte **Delete** click cheyyi. Learner side content immediate ga remove avuthundi, history lo Deleted ani untundi.
7. Correct file pettalante **Replace / Update** click chesi file select cheyyi. Preview lo pedda ga MODULE number kanipistundi.
8. File name lo vere module number unte warning vasthundi. Example: Module 1 select chesi M2_Resources.xlsx upload chesthe publish avvadu, confirmation tick chesthene publish avuthundi.
9. Old version kavalanate Full Upload History lo **Restore** click cheyyi.
10. V6 ki mundu upload chesina files "Existing upload (before tracker)" ani kanipisthayi. Avi kuda delete/replace cheyyochu.

### Wrong Module 2 file Module 1 lo unte
Admin > Upload History > Module filter: Module 1 > wrong Resources Excel / Podcast row lo Delete > Yes, Delete from Learner Side.
Tarvatha Module 1 correct file ni Replace / Update tho upload cheyyi.
