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
