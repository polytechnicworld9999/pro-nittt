// Pro-NITTT transactional emails: welcome, Grand Test result, pack activation.
// Runs only on Vercel serverless. Secrets must stay in Vercel Environment Variables.

export const CONTACT_EMAIL = 'support@pro-nittt.in'
export const SITE_URL = (process.env.SITE_URL || 'https://pro-nittt.in').replace(/\/$/, '')

export function supabaseConfig() {
  return {
    url: (process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL || '').replace(/\/$/, ''),
    anonKey: process.env.SUPABASE_ANON_KEY || process.env.VITE_SUPABASE_ANON_KEY || '',
    serviceKey: process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_SECRET_KEY || ''
  }
}

export function emailConfigReady() {
  const cfg = supabaseConfig()
  return Boolean(process.env.BREVO_API_KEY && cfg.url && cfg.anonKey && cfg.serviceKey)
}

export async function supabaseRest(path, options = {}) {
  const cfg = supabaseConfig()
  const res = await fetch(cfg.url + '/rest/v1/' + path, {
    method: options.method || 'GET',
    headers: {
      apikey: cfg.serviceKey,
      Authorization: 'Bearer ' + cfg.serviceKey,
      'Content-Type': 'application/json',
      ...(options.prefer ? { Prefer: options.prefer } : {}),
      ...(options.headers || {})
    },
    body: options.body === undefined ? undefined : JSON.stringify(options.body)
  })
  const text = await res.text()
  let data = null
  try { data = text ? JSON.parse(text) : null } catch { data = text }
  return { ok: res.ok, status: res.status, data }
}

export function escapeHtml(value) {
  return String(value ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#039;')
}

export function firstName(name, email) {
  const clean = String(name || '').trim()
  if (clean) return clean.split(/\s+/)[0]
  return String(email || 'Teacher').split('@')[0]
}

export function money(n) {
  return '₹' + Number(n || 0).toLocaleString('en-IN')
}

export function formatTime(sec) {
  const t = Math.max(0, Math.floor(Number(sec) || 0))
  const h = Math.floor(t / 3600)
  const m = Math.floor((t % 3600) / 60)
  const ss = String(t % 60).padStart(2, '0')
  return h ? h + ':' + String(m).padStart(2, '0') + ':' + ss : m + ':' + ss
}

function layout({ eyebrow, title, intro, bodyHtml, ctaText, ctaUrl, footerNote }) {
  return `<!doctype html>
<html><body style="margin:0;padding:0;background:#f5f3ff;font-family:Arial,Helvetica,sans-serif;color:#1e293b">
  <div style="max-width:640px;margin:0 auto;padding:24px 14px">
    <div style="background:#ffffff;border-radius:24px;overflow:hidden;box-shadow:0 18px 45px rgba(76,29,149,.16)">
      <div style="background:linear-gradient(135deg,#312e81,#7c3aed 55%,#db2777);color:#ffffff;padding:28px 26px">
        <table role="presentation" cellpadding="0" cellspacing="0" style="border-collapse:collapse"><tr>
          <td style="vertical-align:middle;padding-right:14px"><img src="${SITE_URL}/icon-512.png" width="56" height="56" alt="Pro-NITTT" style="display:block;width:56px;height:56px;border-radius:15px;background:#ffffff"></td>
          <td style="vertical-align:middle">
            <div style="font-size:13px;font-weight:800;letter-spacing:.08em;text-transform:uppercase;color:#fde68a">${escapeHtml(eyebrow)}</div>
            <div style="font-size:30px;line-height:1.2;font-weight:900;margin-top:4px">Pro-NITTT</div>
            <div style="font-size:14px;font-weight:700;color:#ede9fe;margin-top:2px">For Technical Faculty • 8 Modules</div>
          </td>
        </tr></table>
      </div>
      <div style="padding:28px 26px">
        <h1 style="font-size:26px;line-height:1.3;color:#312e81;margin:0 0 12px">${escapeHtml(title)}</h1>
        <p style="font-size:16px;line-height:1.65;color:#475569;margin:0 0 18px">${intro}</p>
        ${bodyHtml || ''}
        <div style="text-align:center;margin:26px 0 8px">
          <a href="${escapeHtml(ctaUrl || SITE_URL)}" style="display:inline-block;background:linear-gradient(90deg,#4f46e5,#db2777);color:#ffffff;text-decoration:none;font-weight:900;font-size:17px;padding:15px 28px;border-radius:999px">${escapeHtml(ctaText || 'Open Pro-NITTT')}</a>
        </div>
        <p style="font-size:13px;line-height:1.6;color:#94a3b8;text-align:center;margin:16px 0 0">${footerNote || `Questions? Reply to this email or write to <a href="mailto:${CONTACT_EMAIL}" style="color:#7c3aed;font-weight:800">${CONTACT_EMAIL}</a>`}</p>
      </div>
      <div style="background:#1e1b4b;color:#cbd5e1;padding:18px 26px;font-size:12px;line-height:1.6;text-align:center">
        Pro-NITTT is an independent study companion for Technical Teachers. It is not affiliated with AICTE, NITTT, NITTTR, NTA or the Ministry of Education.
      </div>
    </div>
  </div>
</body></html>`
}

function statGrid(items) {
  const cells = items.map(item => `
    <td style="width:${Math.floor(100 / items.length)}%;padding:6px;vertical-align:top">
      <div style="background:#f5f3ff;border:1px solid #ddd6fe;border-radius:16px;padding:14px 10px;text-align:center">
        <div style="font-size:12px;font-weight:900;color:#64748b;text-transform:uppercase;letter-spacing:.04em">${escapeHtml(item.label)}</div>
        <div style="font-size:22px;font-weight:900;color:${item.color || '#312e81'};margin-top:5px">${escapeHtml(item.value)}</div>
      </div>
    </td>`).join('')
  return `<table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="margin:8px 0 14px"><tr>${cells}</tr></table>`
}

function bulletList(items) {
  return `<ul style="margin:10px 0 18px;padding-left:22px;color:#475569;font-size:15px;line-height:1.75">${items.map(i => `<li>${i}</li>`).join('')}</ul>`
}

export function buildWelcomeEmail({ name, email }) {
  const hello = firstName(name, email)
  const subject = 'Welcome to Pro-NITTT 🎓 Start your Free Quiz'
  const html = layout({
    eyebrow: 'Welcome aboard',
    title: `Welcome, ${hello}! Your NITTT preparation starts here 🎓`,
    intro: 'Your Pro-NITTT account is ready. Learn module by module with MindMaps, FlashCards, Comics, Podcasts, Practice Quizzes and Grand Tests.',
    bodyHtml: `
      ${statGrid([
        { label: 'Modules', value: '8' },
        { label: 'Free Quiz', value: 'Quiz 1' },
        { label: 'Free Comic', value: 'Part 1' }
      ])}
      <p style="font-size:16px;line-height:1.65;color:#334155;margin:0"><strong>Your first 10-minute plan:</strong></p>
      ${bulletList([
        'Open <strong>Module 1</strong> and see the MindMap.',
        'Attempt <strong>Practice Quiz 1 FREE</strong> with instant explanations.',
        'Read <strong>Comic Part 1 FREE</strong> and revise with FlashCards.',
        '🔥 Launch Offer: Module Pack <s>₹599</s> <strong>₹299</strong> • All 8 Modules <s>₹3,999</s> <strong>₹1,999</strong>.'
      ])}`,
    ctaText: 'Start Free Quiz →',
    ctaUrl: SITE_URL
  })
  const text = `Welcome, ${hello}! Your Pro-NITTT account is ready.\n\nStart with Module 1 MindMap, Practice Quiz 1 FREE and Comic Part 1 FREE.\nLaunch Offer: Module Pack Rs.299 (regular Rs.599), All 8 Modules Rs.1,999 (regular Rs.3,999).\n\nOpen Pro-NITTT: ${SITE_URL}\nQuestions: ${CONTACT_EMAIL}`
  return { subject, html, text }
}

export function buildGrandResultEmail({ name, email, payload }) {
  const hello = firstName(name, email)
  const moduleId = Number(payload.moduleId || 0)
  const setNo = Number(payload.setNo || payload.quizNo || 1)
  const score = Number(payload.score || 0)
  const total = Number(payload.total || 100)
  const percent = total ? Math.round(score / total * 100) : 0
  const extra = Number(payload.extraSeconds || 0)
  const weakTopics = Array.isArray(payload.weakTopics) ? payload.weakTopics.slice(0, 5) : []
  const message = percent >= 80
    ? 'Excellent! You are moving towards exam-ready confidence. 🌟'
    : percent >= 60
      ? 'Good progress! Revise the weak topics and try the next Grand Test. 💪'
      : 'Good attempt! Every Grand Test shows exactly what to revise next. Keep going. 🌱'
  const subject = `🏆 Module ${moduleId} Grand Test ${setNo} Result: ${score}/${total}`
  const html = layout({
    eyebrow: 'Grand Test Result',
    title: `${hello}, you scored ${score}/${total} (${percent}%)`,
    intro: `Module ${moduleId} • Grand Test ${setNo} completed. ${message}`,
    bodyHtml: `
      ${statGrid([
        { label: 'Score', value: `${score}/${total}` },
        { label: 'Time Taken', value: formatTime(payload.durationSeconds) },
        { label: extra > 0 ? 'Extra Time' : 'Time Status', value: extra > 0 ? '+' + formatTime(extra) : 'Within Time', color: extra > 0 ? '#dc2626' : '#15803d' }
      ])}
      ${payload.overallProgress !== undefined ? `<p style="font-size:15px;line-height:1.65;color:#475569">Your overall Pro-NITTT progress is now <strong style="color:#312e81">${Number(payload.overallProgress || 0)}%</strong>.</p>` : ''}
      ${weakTopics.length ? `<p style="font-size:16px;line-height:1.65;color:#334155;margin:14px 0 0"><strong>🎯 Revise these weak topics next:</strong></p>${bulletList(weakTopics.map(t => escapeHtml(t)))}` : '<p style="font-size:15px;line-height:1.65;color:#15803d"><strong>🌟 No major weak topic in this attempt. Great work!</strong></p>'}
      <p style="font-size:15px;line-height:1.65;color:#475569">Next step: practice weak topics, revise the MindMap and attempt the next Grand Test to build 100% pass confidence.</p>`,
    ctaText: 'Continue Practice →',
    ctaUrl: SITE_URL
  })
  const text = `${hello}, Module ${moduleId} Grand Test ${setNo} result: ${score}/${total} (${percent}%).\nTime taken: ${formatTime(payload.durationSeconds)}${extra > 0 ? `, extra time +${formatTime(extra)}` : ''}.\n${weakTopics.length ? 'Weak topics: ' + weakTopics.join(', ') + '\n' : ''}Continue: ${SITE_URL}`
  return { subject, html, text }
}

export function buildPackEmail({ name, email, payload }) {
  const hello = firstName(name, email)
  const title = String(payload.title || 'Pro-NITTT Lifetime Pack')
  const amount = Number(payload.amount || 0)
  const mrp = Number(payload.mrp || 0)
  const saved = Math.max(0, mrp - amount)
  const subject = '👑 Your Pro-NITTT Pack is Active'
  const html = layout({
    eyebrow: 'Pack Activated',
    title: `${hello}, your pack is active! 👑`,
    intro: `<strong>${escapeHtml(title)}</strong> is now open in your Pro-NITTT account.`,
    bodyHtml: `
      ${statGrid([
        { label: 'You Paid', value: money(amount) },
        { label: 'You Saved', value: saved ? money(saved) : '—', color: '#15803d' },
        { label: 'Validity', value: 'Lifetime' }
      ])}
      ${bulletList([
        '<strong>Unlimited attempts</strong> to Practice Quizzes and Grand Tests in your pack.',
        'All current and future Grand Tests in your pack are included.',
        'Comic Parts and full podcasts in your pack are open.',
        'Login with the same Google account to continue on any device.'
      ])}
      <p style="font-size:14px;line-height:1.65;color:#64748b">If anything does not open, reply to this email with your registered email and payment details. We will help you.</p>`,
    ctaText: 'Open My Pack →',
    ctaUrl: SITE_URL
  })
  const text = `${hello}, your pack is active: ${title}.\nPaid: ${money(amount)}${saved ? `, saved ${money(saved)}` : ''}. Lifetime validity, unlimited attempts.\nOpen: ${SITE_URL}\nSupport: ${CONTACT_EMAIL}`
  return { subject, html, text }
}

export function buildProgressEmail({ name, email, progress, unsubscribeUrl }) {
  const hello = firstName(name, email)
  const overall = Number(progress.overall || 0)
  const subject = progress.totalAttempts
    ? `📈 Your Pro-NITTT Progress: ${overall}% • Next step inside`
    : '🎓 Your Free Pro-NITTT Quiz is waiting'
  const weak = Array.isArray(progress.weakTopics) ? progress.weakTopics.slice(0, 4) : []
  const html = layout({
    eyebrow: 'Progress Reminder',
    title: progress.totalAttempts ? `${hello}, your progress is ${overall}% 📈` : `${hello}, start with one free quiz 🎓`,
    intro: progress.totalAttempts
      ? 'Small steps daily. Big confidence in the final exam. Here is your Pro-NITTT progress and the best next step.'
      : 'Your account is ready, but your first quiz is still waiting. It takes only a few minutes and explanations open instantly.',
    bodyHtml: `
      ${statGrid([
        { label: 'Overall', value: overall + '%' },
        { label: 'Attempts', value: String(progress.totalAttempts || 0) },
        { label: 'Best GT', value: progress.bestGrand ? progress.bestGrand + '/100' : '—' }
      ])}
      ${progress.moduleProgressText ? `<p style="font-size:15px;line-height:1.8;color:#475569"><strong style="color:#312e81">Module progress:</strong><br>${escapeHtml(progress.moduleProgressText)}</p>` : ''}
      ${weak.length ? `<p style="font-size:16px;line-height:1.65;color:#334155;margin:14px 0 0"><strong>🎯 Weak topics to revise:</strong></p>${bulletList(weak.map(t => escapeHtml(t)))}` : ''}
      <p style="font-size:16px;line-height:1.65;color:#334155"><strong>Next step:</strong> ${escapeHtml(progress.nextStep || 'Open Pro-NITTT and continue your next Practice Quiz.')}</p>`,
    ctaText: progress.totalAttempts ? 'Continue Learning →' : 'Start Free Quiz →',
    ctaUrl: SITE_URL,
    footerNote: `You are receiving this progress reminder from Pro-NITTT. <a href="${escapeHtml(unsubscribeUrl || SITE_URL)}" style="color:#7c3aed;font-weight:800">Stop progress reminders</a> • Questions: <a href="mailto:${CONTACT_EMAIL}" style="color:#7c3aed;font-weight:800">${CONTACT_EMAIL}</a>`
  })
  const text = `${hello}, your Pro-NITTT progress is ${overall}%. Attempts: ${progress.totalAttempts || 0}. Best Grand Test: ${progress.bestGrand || '-'}.\nNext step: ${progress.nextStep || 'Continue your next Practice Quiz.'}\nOpen: ${SITE_URL}\nStop progress reminders: ${unsubscribeUrl || ''}`
  return { subject, html, text }
}

export function buildAnnouncementEmail({ name, email, subject, message, ctaText, ctaUrl, unsubscribeUrl }) {
  const cleanSubject = String(subject || 'Pro-NITTT Update').trim().slice(0, 180)
  const paragraphs = String(message || '').split(/\n\s*\n/).map(x => x.trim()).filter(Boolean)
  const bodyHtml = paragraphs.map(x =>
    '<p style="font-size:16px;line-height:1.7;color:#334155;margin:0 0 14px">' +
    escapeHtml(x).replace(/\n/g, '<br>') + '</p>'
  ).join('')
  const html = layout({
    eyebrow: '📢 Pro-NITTT Update',
    title: cleanSubject,
    intro: 'Dear ' + escapeHtml(firstName(name, email)) + ',',
    bodyHtml,
    ctaText: ctaText || 'Open Pro-NITTT',
    ctaUrl: ctaUrl || SITE_URL,
    footerNote: unsubscribeUrl
      ? 'You are receiving this because you registered on Pro-NITTT. <a href="' + escapeHtml(unsubscribeUrl) + '" style="color:#7c3aed">Unsubscribe from update emails</a>.'
      : 'You are receiving this because you registered on Pro-NITTT.'
  })
  const text = 'Dear ' + firstName(name, email) + ',\n\n' + paragraphs.join('\n\n') +
    '\n\n' + (ctaText || 'Open Pro-NITTT') + ': ' + (ctaUrl || SITE_URL) +
    (unsubscribeUrl ? '\n\nUnsubscribe: ' + unsubscribeUrl : '')
  return { subject: cleanSubject, html, text }
}

export async function sendBrevoEmail({ toEmail, toName, subject, html, text, tag, unsubscribeUrl }) {
  const res = await fetch('https://api.brevo.com/v3/smtp/email', {
    method: 'POST',
    headers: {
      'api-key': process.env.BREVO_API_KEY,
      'Content-Type': 'application/json',
      Accept: 'application/json'
    },
    body: JSON.stringify({
      sender: {
        name: process.env.EMAIL_FROM_NAME || 'Pro-NITTT',
        email: process.env.EMAIL_FROM || CONTACT_EMAIL
      },
      to: [{ email: toEmail, name: toName || firstName('', toEmail) }],
      replyTo: { email: CONTACT_EMAIL, name: 'Pro-NITTT' },
      subject,
      htmlContent: html,
      textContent: text,
      tags: tag ? [tag] : undefined,
      headers: unsubscribeUrl ? { 'List-Unsubscribe': `<${unsubscribeUrl}>` } : undefined
    })
  })
  const data = await res.json().catch(() => ({}))
  if (!res.ok) throw new Error(data.message || data.code || ('Brevo error ' + res.status))
  return data
}

// Insert a dedupe row first. Returns { duplicate:true } when already sent.
export async function claimEmailEvent({ userId, email, eventType, eventKey, subject, payload }) {
  const insert = await supabaseRest('email_events', {
    method: 'POST',
    prefer: 'return=representation',
    body: { user_id: userId, email, event_type: eventType, event_key: eventKey, subject, status: 'sending', payload: payload || {} }
  })
  if (insert.ok) return { id: insert.data?.[0]?.id }
  if (insert.status !== 409) throw new Error('email_events insert failed: ' + JSON.stringify(insert.data))

  const existing = await supabaseRest(
    'email_events?select=id,status,created_at&user_id=eq.' + encodeURIComponent(userId) +
    '&event_key=eq.' + encodeURIComponent(eventKey) + '&limit=1'
  )
  const row = existing.data?.[0]
  if (!row || row.status === 'sent') return { duplicate: true }
  const ageMs = Date.now() - new Date(row.created_at).getTime()
  if (row.status === 'sending' && ageMs < 10 * 60 * 1000) return { duplicate: true }
  await supabaseRest('email_events?id=eq.' + row.id, {
    method: 'PATCH',
    body: { status: 'sending', error: null, subject, payload: payload || {} }
  })
  return { id: row.id }
}

export async function finishEmailEvent(id, status, providerId, error) {
  if (!id) return
  await supabaseRest('email_events?id=eq.' + id, {
    method: 'PATCH',
    body: {
      status,
      provider_id: providerId || null,
      error: error ? String(error).slice(0, 500) : null
    }
  }).catch(() => {})
}

export async function verifyUser(req) {
  const cfg = supabaseConfig()
  const auth = req.headers.authorization || ''
  const token = auth.startsWith('Bearer ') ? auth.slice(7) : ''
  if (!token) return null
  const res = await fetch(cfg.url + '/auth/v1/user', {
    headers: { apikey: cfg.anonKey, Authorization: 'Bearer ' + token }
  })
  if (!res.ok) return null
  return res.json()
}

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' })
  if (!emailConfigReady()) return res.status(503).json({ error: 'Email is not configured yet' })

  try {
    const user = await verifyUser(req)
    if (!user?.id || !user?.email) return res.status(401).json({ error: 'Login required' })

    const body = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : (req.body || {})
    const type = String(body.type || '')
    const name = user.user_metadata?.full_name || user.user_metadata?.name || body.name || ''

    let built
    let eventKey
    if (type === 'welcome') {
      built = buildWelcomeEmail({ name, email: user.email })
      eventKey = 'welcome'
    } else if (type === 'grand-result') {
      built = buildGrandResultEmail({ name, email: user.email, payload: body })
      eventKey = 'grand:' + Number(body.moduleId || 0) + ':' + Number(body.setNo || body.quizNo || 1) + ':' + String(body.submittedAt || Date.now())
    } else if (type === 'pack-activated') {
      built = buildPackEmail({ name, email: user.email, payload: body })
      eventKey = 'pack:' + String(body.key || body.title || 'pack')
    } else {
      return res.status(400).json({ error: 'Unknown email type' })
    }

    // Simple safety limit: max 25 event emails per user per hour.
    const since = new Date(Date.now() - 60 * 60 * 1000).toISOString()
    const recent = await supabaseRest(
      'email_events?select=id&user_id=eq.' + encodeURIComponent(user.id) +
      '&created_at=gte.' + encodeURIComponent(since) + '&limit=26'
    )
    if (Array.isArray(recent.data) && recent.data.length > 25) {
      return res.status(429).json({ error: 'Too many emails' })
    }

    const claim = await claimEmailEvent({
      userId: user.id,
      email: user.email,
      eventType: type,
      eventKey,
      subject: built.subject,
      payload: body
    })
    if (claim.duplicate) return res.status(200).json({ ok: true, duplicate: true })

    try {
      const sent = await sendBrevoEmail({
        toEmail: user.email,
        toName: name,
        subject: built.subject,
        html: built.html,
        text: built.text,
        tag: type
      })
      await finishEmailEvent(claim.id, 'sent', sent.messageId || sent.messageIds?.[0])
      return res.status(200).json({ ok: true })
    } catch (err) {
      await finishEmailEvent(claim.id, 'failed', null, err.message)
      return res.status(502).json({ error: 'Email send failed' })
    }
  } catch (err) {
    return res.status(500).json({ error: 'Email service error' })
  }
}
