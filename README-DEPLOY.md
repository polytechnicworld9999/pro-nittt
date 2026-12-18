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
- Privacy Policy page: /privacy, Terms page: /terms (Google Branding kosam)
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
