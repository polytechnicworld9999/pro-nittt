# Pro-NITTT V8.9.3 - Comic Page Reader Fix

- Comics PDF iframe replaced with an in-app PDF.js page reader.
- Previous Page / Next Page buttons added, with Page X of Y.
- Swipe left/right changes page at 100% zoom.
- Zoom - / + now re-renders the page at 50% to 250%; Reset returns to 100%.
- Full Screen still opens on the same Pro-NITTT page.
- Comic and Podcast file-size display removed.
- "Read inside Pro-NITTT only..." help line removed.
- Module resource tabs (MindMap, FlashCards, PPTs, Podcast, Comics, Practice Quizzes, Grand Test) are no longer sticky; they scroll away normally.
- New dependency: pdfjs-dist 4.2.67 (Vercel installs it from package.json).
- No new Supabase SQL.
