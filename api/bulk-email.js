// Admin bulk email: announcement/update email to all, free-only or paid-only users.
// POST with admin Supabase access token. Audience 'test' sends only to the admin.

import {
  SITE_URL,
  buildAnnouncementEmail,
  claimEmailEvent,
  emailConfigReady,
  finishEmailEvent,
  sendBrevoEmail,
  supabaseRest,
  verifyUser
} from './email-event.js'

const MAX_PER_SEND = 150

async function isAdminEmail(email) {
  const clean = String(email || '').trim().toLowerCase()
  const envAdmins = [process.env.ADMIN_EMAIL, process.env.VITE_ADMIN_EMAIL]
    .filter(Boolean).join(',').split(',').map(x => x.trim().toLowerCase())
  if (envAdmins.includes(clean)) return true
  const res = await supabaseRest(
    'pronittt_admins?select=email&email=eq.' + encodeURIComponent(clean) + '&limit=1'
  )
  return Array.isArray(res.data) && res.data.length > 0
}

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' })
  if (!emailConfigReady()) return res.status(503).json({ error: 'Email is not configured yet (Brevo / Supabase env vars)' })

  try {
    const user = await verifyUser(req)
    if (!user?.id || !user?.email) return res.status(401).json({ error: 'Login required' })
    if (!(await isAdminEmail(user.email))) return res.status(403).json({ error: 'Admin only' })

    const body = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : (req.body || {})
    const subject = String(body.subject || '').trim()
    const message = String(body.message || '').trim()
    const audience = ['all', 'free', 'paid', 'test'].includes(body.audience) ? body.audience : 'all'
    const ctaText = String(body.ctaText || 'Open Pro-NITTT').trim().slice(0, 60)
    let ctaUrl = String(body.ctaUrl || '').trim()
    if (ctaUrl && !/^https?:\/\//i.test(ctaUrl)) ctaUrl = 'https://' + ctaUrl
    if (!subject || !message) return res.status(400).json({ error: 'Subject and message are required' })
    const campaignId = String(body.campaignId || Date.now())

    let recipients = []
    let skipped = 0
    if (audience === 'test') {
      recipients = [{ id: user.id, email: user.email, name: user.user_metadata?.full_name || '' }]
    } else {
      const [profilesRes, prefsRes, unlocksRes] = await Promise.all([
        supabaseRest('profiles?select=id,email,name&order=created_at.asc&limit=1000'),
        supabaseRest('email_preferences?select=user_id,progress_reminders,unsubscribe_token&limit=1000'),
        supabaseRest('unlocks?select=user_id&limit=5000', { headers: { Range: '0-4999' } })
      ])
      const profiles = Array.isArray(profilesRes.data) ? profilesRes.data.filter(p => p.id && p.email) : []
      const prefs = new Map((Array.isArray(prefsRes.data) ? prefsRes.data : []).map(p => [p.user_id, p]))
      const paidIds = new Set((Array.isArray(unlocksRes.data) ? unlocksRes.data : []).map(u => u.user_id))
      const selected = profiles.filter(p =>
        audience === 'all' ? true : audience === 'paid' ? paidIds.has(p.id) : !paidIds.has(p.id)
      )
      recipients = selected.filter(p => {
        if (prefs.get(p.id)?.progress_reminders === false) { skipped += 1; return false }
        return true
      }).map(p => ({ ...p, unsubscribeToken: prefs.get(p.id)?.unsubscribe_token || '' }))
    }

    const total = recipients.length + skipped
    const capped = recipients.length > MAX_PER_SEND ? MAX_PER_SEND : 0
    recipients = recipients.slice(0, MAX_PER_SEND)

    let sent = 0
    let failed = 0
    const errors = []
    for (let i = 0; i < recipients.length; i += 5) {
      const batch = recipients.slice(i, i + 5)
      await Promise.all(batch.map(async profile => {
        const unsubscribeUrl = profile.unsubscribeToken
          ? SITE_URL + '/api/email-unsubscribe?token=' + encodeURIComponent(profile.unsubscribeToken)
          : ''
        const built = buildAnnouncementEmail({
          name: profile.name, email: profile.email, subject, message, ctaText, ctaUrl, unsubscribeUrl
        })
        let claim = null
        try {
          claim = await claimEmailEvent({
            userId: profile.id,
            email: profile.email,
            eventType: 'bulk-announcement',
            eventKey: 'bulk:' + campaignId,
            subject: built.subject,
            payload: { audience }
          })
          if (claim.duplicate) { skipped += 1; return }
          const sentMail = await sendBrevoEmail({
            toEmail: profile.email,
            toName: profile.name,
            subject: built.subject,
            html: built.html,
            text: built.text,
            tag: 'bulk-announcement',
            unsubscribeUrl
          })
          await finishEmailEvent(claim.id, 'sent', sentMail.messageId, null)
          sent += 1
        } catch (err) {
          failed += 1
          if (errors.length < 3) errors.push(String(err.message || err).slice(0, 200))
          if (claim?.id) await finishEmailEvent(claim.id, 'failed', null, err.message)
        }
      }))
    }

    return res.status(200).json({ ok: true, sent, failed, skipped, total, capped, errors })
  } catch (err) {
    return res.status(500).json({ error: String(err.message || err).slice(0, 300) })
  }
}
