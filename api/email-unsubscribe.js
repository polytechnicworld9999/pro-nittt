import { SITE_URL, emailConfigReady, supabaseRest } from './email-event.js'

export default async function handler(req, res) {
  const token = String(req.query?.token || '')
  const page = (title, message) => `<!doctype html>
<html><head><meta name="viewport" content="width=device-width,initial-scale=1"><title>${title} - Pro-NITTT</title></head>
<body style="margin:0;background:#f5f3ff;font-family:Arial,Helvetica,sans-serif;color:#1e293b">
  <main style="max-width:560px;margin:60px auto;padding:20px">
    <section style="background:#fff;border-radius:24px;padding:32px 26px;text-align:center;box-shadow:0 18px 45px rgba(76,29,149,.16)">
      <div style="font-size:42px">🎓</div>
      <h1 style="color:#312e81;margin:12px 0">${title}</h1>
      <p style="color:#475569;line-height:1.65">${message}</p>
      <p><a href="${SITE_URL}" style="display:inline-block;background:linear-gradient(90deg,#4f46e5,#db2777);color:#fff;text-decoration:none;font-weight:900;padding:14px 26px;border-radius:999px">Open Pro-NITTT</a></p>
    </section>
  </main>
</body></html>`

  res.setHeader('Content-Type', 'text/html; charset=utf-8')
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(token) || !emailConfigReady()) {
    return res.status(400).send(page('Link not valid', 'This unsubscribe link is not valid. Progress reminder settings were not changed.'))
  }

  const updated = await supabaseRest(
    'email_preferences?unsubscribe_token=eq.' + encodeURIComponent(token),
    {
      method: 'PATCH',
      prefer: 'return=representation',
      body: { progress_reminders: false, updated_at: new Date().toISOString() }
    }
  )

  if (!updated.ok || !updated.data?.length) {
    return res.status(404).send(page('Link not found', 'We could not find this unsubscribe link. Progress reminder settings were not changed.'))
  }

  return res.status(200).send(page(
    'Progress reminders stopped',
    'You will no longer receive Pro-NITTT progress reminder emails. Important account, Grand Test result and pack activation emails may still be sent.'
  ))
}
