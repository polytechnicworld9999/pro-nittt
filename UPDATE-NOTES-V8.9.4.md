# Pro-NITTT V8.9.4 - Vercel Build Fix

- Fixes Vercel build error: "Top-level await is not available in the configured target environment".
- Cause: pdfjs-dist (comic page reader) uses top-level await; Vite default target was es2020.
- Fix: vite.config.js build.target set to es2022.
- No app feature changes from V8.9.3. No new Supabase SQL.
