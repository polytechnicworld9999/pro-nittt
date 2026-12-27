// Daily Vercel Cron: progress reminder email.
// Schedule is in vercel.json: 30 13 * * * UTC = 7:00 PM IST.
// A learner gets at most one progress reminder in 7 days, only after inactivity.

import {
  SITE_URL,
  buildProgressEmail,
  claimEmailEvent,
  emailConfigReady,
  finishEmailEvent,
  sendBrevoEmail,
  supabaseRest
} from './email-event.js'

const DAY = 24 * 60 * 60 * 1000
const MODULE_NAMES = [
  'Orientation Towards Technical Education',
  'Student Psychology',
  'Communication Skills',
  'Instructional Planning',
  'Technology Enabled Learning',
  'Student Assessment and Evaluation',
  'Creative Problem Solving',
  'Institutional Management'
]

function moduleProgress(attempts, progressRow, moduleId) {
  const quizzes = Math.min(5, new Set(
    attempts.filter(a => a.module_id === moduleId && a.type === 'quiz').map(a => a.quiz_no)
  ).size)
  const grand = Math.min(5, new Set(
    attempts.filter(a => a.module_id === moduleId && a.type === 'grand').map(a => a.quiz_no || 1)
  ).size) * 4
  const flash = Math.min(10, Number((progressRow?.flash_viewed || {})[moduleId] || 0))
  const resources = Math.min(6, (progressRow?.resources_viewed || [])
    .filter(r => String(r).startsWith(moduleId + ':')).length) * 2
  return Math.min(100, Math.round(quizzes * 12 + grand + flash + resources))
}

export default async function handler(req, res) {
  if (req.method !== 'GET') return res.status(405).json({ error: 'Method not allowed' })
  const secret = process.env.CRON_SECRET || ''
  if (!secret || req.headers.authorization !== 'Bearer ' + secret) {
    return res.status(401).json({ error: 'Unauthorized' })
  }
  if (!emailConfigReady()) return res.status(503).json({ error: 'Email is not configured yet' })

  try {
    const [profilesRes, prefsRes, attemptsRes, progressRes] = await Promise.all([
      supabaseRest('profiles?select=id,email,name,created_at&order=created_at.asc&limit=1000'),
      supabaseRest('email_preferences?select=user_id,progress_reminders,unsubscribe_token,last_progress_email_at&limit=1000'),
      supabaseRest('attempts?select=user_id,module_id,type,quiz_no,score,total,created_at&order=created_at.desc&limit=5000', {
        headers: { Range: '0-4999' }
      }),
      supabaseRest('user_progress?select=user_id,flash_viewed,resources_viewed&limit=1000')
    ])

    const profiles = Array.isArray(profilesRes.data) ? profilesRes.data.filter(p => p.id && p.email) : []
    const prefs = new Map((Array.isArray(prefsRes.data) ? prefsRes.data : []).map(p => [p.user_id, p]))
    const attemptsByUser = new Map()
    for (const a of (Array.isArray(attemptsRes.data) ? attemptsRes.data : [])) {
      if (!attemptsByUser.has(a.user_id)) attemptsByUser.set(a.user_id, [])
      attemptsByUser.get(a.user_id).push(a)
    }
    const progressByUser = new Map(
      (Array.isArray(progressRes.data) ? progressRes.data : []).map(p => [p.user_id, p])
    )

    const now = Date.now()
    const candidates = profiles
      .map(profile => {
        const attempts = attemptsByUser.get(profile.id) || []
        const lastAttemptAt = attempts.length
          ? Math.max(...attempts.map(a => new Date(a.created_at).getTime()))
          : 0
        const createdAt = new Date(profile.created_at || now).getTime()
        const inactiveDays = (now - (lastAttemptAt || createdAt)) / DAY
        const pref = prefs.get(profile.id)
        const lastEmailAt = pref?.last_progress_email_at
          ? new Date(pref.last_progress_email_at).getTime()
          : 0
        return { profile, attempts, lastAttemptAt, inactiveDays, pref, lastEmailAt }
      })
      .filter(x => x.pref?.progress_reminders !== false)
      .filter(x => !x.lastEmailAt || now - x.lastEmailAt >= 7 * DAY)
      .filter(x => x.attempts.length ? x.inactiveDays >= 3 : x.inactiveDays >= 2)
      .sort((a, b) => (a.lastEmailAt || 0) - (b.lastEmailAt || 0) || b.inactiveDays - a.inactiveDays)
      .slice(0, 80)

    if (!candidates.length) return res.status(200).json({ ok: true, sent: 0, candidates: 0 })

    // Weak topics for selected learners only.
    const ids = candidates.map(x => x.profile.id).join(',')
    const weakRes = await supabaseRest(
      'question_attempts?select=user_id,module_id,topic,correct,created_at&correct=eq.false&user_id=in.(' + ids + ')&order=created_at.desc&limit=2000',
      { headers: { Range: '0-1999' } }
    )
    const weakByUser = new Map()
    for (const row of (Array.isArray(weakRes.data) ? weakRes.data : [])) {
      if (!row.topic) continue
      if (!weakByUser.has(row.user_id)) weakByUser.set(row.user_id, new Map())
      const counts = weakByUser.get(row.user_id)
      counts.set(row.topic, (counts.get(row.topic) || 0) + 1)
    }

    const istDate = new Intl.DateTimeFormat('en-CA', {
      timeZone: 'Asia/Kolkata', year: 'numeric', month: '2-digit', day: '2-digit'
    }).format(new Date())

    let sent = 0
    let failed = 0
    let skipped = 0

    for (const item of candidates) {
      const { profile, attempts } = item
      const progressRow = progressByUser.get(profile.id)
      const perModule = MODULE_NAMES.map((_, i) => moduleProgress(attempts, progressRow, i + 1))
      const overall = Math.round(perModule.reduce((s, n) => s + n, 0) / 8)
      const bestGrand = attempts
        .filter(a => a.type === 'grand')
        .reduce((best, a) => Math.max(best, Number(a.score || 0)), 0)
      const weakTopics = [...(weakByUser.get(profile.id) || new Map()).entries()]
        .sort((a, b) => b[1] - a[1])
        .slice(0, 4)
        .map(([topic]) => topic)

      let nextStep
      if (!attempts.length) {
        nextStep = 'Open Module 1 and attempt Practice Quiz 1 FREE. Instant explanations will guide you.'
      } else {
        const focusIndex = perModule
          .map((value, i) => ({ value, moduleId: i + 1 }))
          .filter(x => x.value < 100)
          .sort((a, b) => a.value - b.value)[0]
        const focusModule = focusIndex?.moduleId || 1
        nextStep = weakTopics.length
          ? `Revise “${weakTopics[0]}”, then practice weak topics in Module ${focusModule}.`
          : `Continue Module ${focusModule} (${MODULE_NAMES[focusModule - 1]}) with the next Practice Quiz or Grand Test.`
      }

      const progress = {
        overall,
        totalAttempts: attempts.length,
        bestGrand,
        weakTopics,
        nextStep,
        moduleProgressText: perModule.map((v, i) => `Module ${i + 1}: ${v}%`).join(' • ')
      }

      // Ensure a preference row exists so the unsubscribe token is stable.
      const prefUpsert = await supabaseRest('email_preferences?on_conflict=user_id', {
        method: 'POST',
        prefer: 'resolution=merge-duplicates,return=representation',
        body: { user_id: profile.id, email: profile.email }
      })
      const token = prefUpsert.data?.[0]?.unsubscribe_token || item.pref?.unsubscribe_token
      const unsubscribeUrl = token
        ? SITE_URL + '/api/email-unsubscribe?token=' + encodeURIComponent(token)
        : SITE_URL

      const built = buildProgressEmail({
        name: profile.name,
        email: profile.email,
        progress,
        unsubscribeUrl
      })

      let claim
      try {
        claim = await claimEmailEvent({
          userId: profile.id,
          email: profile.email,
          eventType: 'progress-reminder',
          eventKey: 'progress:' + istDate,
          subject: built.subject,
          payload: progress
        })
      } catch {
        failed++
        continue
      }
      if (claim.duplicate) { skipped++; continue }

      try {
        const result = await sendBrevoEmail({
          toEmail: profile.email,
          toName: profile.name,
          subject: built.subject,
          html: built.html,
          text: built.text,
          tag: 'progress-reminder',
          unsubscribeUrl
        })
        await finishEmailEvent(claim.id, 'sent', result.messageId || result.messageIds?.[0])
        await supabaseRest('email_preferences?user_id=eq.' + encodeURIComponent(profile.id), {
          method: 'PATCH',
          body: { last_progress_email_at: new Date().toISOString(), updated_at: new Date().toISOString() }
        })
        sent++
      } catch (err) {
        await finishEmailEvent(claim.id, 'failed', null, err.message)
        failed++
      }
    }

    return res.status(200).json({ ok: true, candidates: candidates.length, sent, failed, skipped })
  } catch (err) {
    return res.status(500).json({ error: 'Progress reminder failed' })
  }
}
