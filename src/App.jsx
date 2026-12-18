import { useEffect, useMemo, useState } from 'react'
import * as XLSX from 'xlsx'
import { supabase } from './supabaseClient.js'

const UPI_ID = 'pronittt@okicici'

const MODULES = [
  { id: 1, name: 'Orientation towards Technical Education & Curriculum Aspects', topics: ['Technical education system', 'Curriculum design', 'Outcome based education', 'NBA accreditation', 'Curriculum aspects', 'Industry relevance'] },
  { id: 2, name: 'Professional Ethics & Sustainability', topics: ['Professional ethics', 'Code of conduct', 'Sustainability', 'Environmental responsibility', 'Ethical decision making', 'Social responsibility'] },
  { id: 3, name: 'Communication Skills, Modes and Knowledge Dissemination', topics: ['Communication process', 'Listening skills', 'Presentation skills', 'Knowledge dissemination', 'Academic writing', 'Digital communication'] },
  { id: 4, name: 'Instructional Planning and Delivery', topics: ['Lesson planning', 'Learning outcomes', 'Teaching methods', 'Instructional delivery', 'Classroom management', 'Bloom taxonomy'] },
  { id: 5, name: 'Technology Enabled Learning and Life-long Self-learning', topics: ['ICT in education', 'E-learning tools', 'MOOCs', 'Self-learning', 'Learning management systems', 'Digital resources'] },
  { id: 6, name: 'Student Assessment and Evaluation', topics: ['Assessment types', 'Question paper design', 'Rubrics', 'Evaluation methods', 'Feedback', 'Outcome attainment'] },
  { id: 7, name: 'Creative Problem Solving, Innovation and Meaningful Research and Development', topics: ['Creative thinking', 'Problem solving', 'Innovation', 'Research methods', 'R and D', 'Patents and publications'] },
  { id: 8, name: 'Institutional Management & Administrative Procedures', topics: ['Institutional management', 'Leadership', 'Administrative procedures', 'Quality assurance', 'Governance', 'Accreditation processes'] }
]

const SCHEDULE = [
  ['Friday', 'Shift 1 (10:00 AM - 12:00 NOON)', 'Module 1', 'Orientation towards Technical Education & Curriculum Aspects'],
  ['Friday', 'Shift 2 (2:00 PM - 4:00 PM)', 'Module 2', 'Professional Ethics & Sustainability'],
  ['Saturday', 'Shift 1 (10:00 AM - 12:00 NOON)', 'Module 3', 'Communication Skills, Modes and Knowledge Dissemination'],
  ['Saturday', 'Shift 2 (2:00 PM - 4:00 PM)', 'Module 4', 'Instructional Planning and Delivery'],
  ['Next Friday', 'Shift 1 (10:00 AM - 12:00 NOON)', 'Module 5', 'Technology Enabled Learning and Life-long Self-learning'],
  ['Next Friday', 'Shift 2 (2:00 PM - 4:00 PM)', 'Module 6', 'Student Assessment and Evaluation'],
  ['Next Saturday', 'Shift 1 (10:00 AM - 12:00 NOON)', 'Module 7', 'Creative Problem Solving, Innovation and Meaningful Research and Development'],
  ['Next Saturday', 'Shift 2 (2:00 PM - 4:00 PM)', 'Module 8', 'Institutional Management & Administrative Procedures']
]

const BANNERS = [
  { tag: 'AICTE NITTT', title: 'AICTE NITTT Scheme', color: 'linear-gradient(135deg,#312e81,#6d28d9)', points: ['The AICTE has framed a Scheme National Initiative for Technical Teachers Training (NITTT).', 'The objective of the Scheme is to build a better educational ecosystem.', 'It focuses on the capacity building of technical teachers, leading them to important facets of new teaching methodology and innovative means of knowledge transfer.'] },
  { tag: 'FINAL EXAMS BY NTA', title: 'Modules Final Exams by NTA', color: 'linear-gradient(135deg,#065f46,#059669)', points: ['The Modules Final Exams will be conducted by NTA.', 'Exam Registrations will be done in JAN 2027 on the NITTT portal.', 'Exams and Results will be in Feb 2027.', 'The mode of exam is online proctored.', 'Candidates will be required to appear in the Exam on Laptop / Desktops / PCs only from their Office / Home.', 'They are not required to visit any exam centre for taking the exam.'], link: { href: 'https://nittt.ac.in/', label: 'nittt.ac.in' } },
  { tag: 'EXAM FORMAT', title: 'Exam Format of NITTT Exam', color: 'linear-gradient(135deg,#9a3412,#ea580c)', points: ['Duration of the exam is 120 minutes.', 'The paper comprises 100 MCQs. Each question will have 4 options.', 'Candidates will be required to mark any one of the options, which is the most appropriate answer, as their response. Total Marks are 100.', 'The test is delivered in English Only.', 'There is no negative marking.', 'A candidate is required to login at least 30 minutes before his/her exam starts.'] },
  { tag: 'ADMIT CARD', title: 'Admit Card & Secured Exam Browser', color: 'linear-gradient(135deg,#155e75,#0891b2)', points: ['Candidates can download their admit cards from the NTA NITTT site using their Registration Number and Date of Birth.', 'Candidates are required to download the Secured Exam Browser from the same site, which will be made available.'], link: { href: 'https://nittt.nta.ac.in/', label: 'nittt.nta.ac.in' } },
  { tag: 'EXAM SCHEDULE', title: 'Exam Schedule - Oct-Dec 2026 Semester Candidates', color: 'linear-gradient(135deg,#713f12,#ca8a04)', points: ['Exams will be on Fridays and Saturdays of 2 weeks.'], schedule: true },
  { tag: 'PRO-NITTT', title: 'Crack All 8 Modules with Pro-NITTT', color: 'linear-gradient(135deg,#831843,#db2777)', points: ['Best and easy way to crack all 8 modules is by using Pro-NITTT.', 'MindMaps, FlashCards, CheatSheets, Summaries and PPTs for every module.', '20Qs Practice Quizzes and 100Qs Grand Tests for Technical Teachers.'], cta: true },
  { tag: 'LEARN ON THE GO', title: 'Learn Quickly and Easily, Freely and On the Go with Pro-NITTT', color: 'linear-gradient(135deg,#14532d,#16a34a)', points: ['Learn anytime, anywhere on your mobile.', 'Quick revision with FlashCards, MindMaps, CheatSheets and Summaries.', 'Practice on the go with 20Qs quizzes.', 'Perfect for busy Technical Teachers.'], cta: true }
]

function load(key, fallback) { try { const v = localStorage.getItem(key); return v ? JSON.parse(v) : fallback } catch { return fallback } }
function save(key, value) { try { localStorage.setItem(key, JSON.stringify(value)) } catch {} }
function txt(v) { return String(v ?? '').trim() }
function parseCSV(text) {
  const rows = []; let row = [], cell = '', quoted = false
  for (let i = 0; i < text.length; i++) {
    const c = text[i], n = text[i + 1]
    if (quoted) { if (c === '"' && n === '"') { cell += '"'; i++ } else if (c === '"') quoted = false; else cell += c }
    else if (c === '"') quoted = true
    else if (c === ',') { row.push(cell.trim()); cell = '' }
    else if (c === '\n') { row.push(cell.trim()); rows.push(row); row = []; cell = '' }
    else if (c !== '\r') cell += c
  }
  if (cell || row.length) { row.push(cell.trim()); rows.push(row) }
  return rows.filter(r => r.some(Boolean))
}
function sampleQuestions(mod) {
  return Array.from({ length: 100 }, (_, i) => {
    const topic = mod.topics[i % mod.topics.length]
    const correct = topic + ' should be understood and applied systematically to improve teaching-learning outcomes.'
    const options = [topic + ' is not relevant to technical teachers.', topic + ' should be avoided in classroom practice.', topic + ' has no connection with student learning.']
    const answer = i % 4; options.splice(answer, 0, correct)
    return { q: 'Q' + (i + 1) + '. Which statement is most appropriate about ' + topic + '?', options, answer, explanation: 'The correct option reflects the purpose of ' + topic + ' in Module ' + mod.id + '.' }
  })
}
function moduleProgress(data, moduleId) {
  if (!data) return 0
  const attempts = data.attempts || []
  const quizzes = new Set(attempts.filter(a => a.moduleId === moduleId && a.type === 'quiz').map(a => a.quizNo)).size
  const grand = attempts.some(a => a.moduleId === moduleId && a.type === 'grand') ? 20 : 0
  const flash = Math.min(10, (data.flashViewed || {})[moduleId] || 0)
  const resources = Math.min(5, (data.resourcesViewed || []).filter(r => r.startsWith(moduleId + ':')).length) * 2
  return Math.min(100, Math.round(quizzes * 12 + grand + flash + resources))
}

function LegalPage({ type }) {
  const privacy = type === 'privacy'
  return (<div><header className="header"><button className="logo" onClick={() => { window.location.href = '/' }}><strong>Pro-NITTT</strong><span>FOR TECHNICAL FACULTY - 8 MODULES</span></button></header>
    <main className="wrap"><div className="card" style={{ maxWidth: 820, margin: '30px auto' }}>
      <h1>{privacy ? 'Privacy Policy' : 'Terms of Service'}</h1>
      <p className="muted">Pro-NITTT - Last updated: 18 December 2026</p>
      {privacy ? (<>
        <h3>Information we collect</h3><p>When you sign in with Google, we receive your name and email address. You may optionally add your mobile or WhatsApp number, department, college, city, state and teaching experience. We also save your learning progress, quiz attempts and unlocked tests.</p>
        <h3>How we use information</h3><p>We use this information to provide your Pro-NITTT account, save your progress across devices, unlock purchased quizzes and tests, improve learning content and contact you about the service.</p>
        <h3>Payments</h3><p>Payments are made through UPI apps. Pro-NITTT does not collect or store your UPI PIN, bank password or card details.</p>
        <h3>Sharing</h3><p>We do not sell your personal information. Data is stored using Supabase and the website is hosted on Vercel.</p>
        <h3>Your choices</h3><p>You can update your profile in the app. For account or data deletion requests, contact us by email.</p>
      </>) : (<>
        <h3>Service</h3><p>Pro-NITTT provides learning resources, practice quizzes and grand tests to help Technical Teachers prepare for the 8 AICTE NITTT modules.</p>
        <h3>Not an official service</h3><p>Pro-NITTT is an independent learning support service. It is not affiliated with AICTE or NTA. Always confirm official notifications, dates and rules on the official NITTT and NTA websites.</p>
        <h3>Account</h3><p>You are responsible for keeping your Google account secure and for activity under your Pro-NITTT account.</p>
        <h3>Paid tests</h3><p>Some practice quizzes and grand tests are unlocked after payment. If a paid test does not unlock, contact us with your registered email and payment details.</p>
        <h3>Content use</h3><p>Learning content is for your personal exam preparation. Please do not copy, resell or publicly redistribute Pro-NITTT content without permission.</p>
      </>)}
      <h3>Contact</h3><p>polytechnicworld99@gmail.com</p>
      <p><a href="/">Back to Pro-NITTT Home</a></p>
    </div></main></div>)
}

export default function App() {
  if (window.location.pathname === '/privacy') return <LegalPage type="privacy" />
  if (window.location.pathname === '/terms') return <LegalPage type="terms" />
  const [isAdminRoute] = useState(() => window.location.pathname.replace(/\/$/, '') === '/admin' || window.location.hash === '#/admin')
  const [user, setUser] = useState(null)
  const [authLoading, setAuthLoading] = useState(true)
  const [profile, setProfile] = useState(null)
  const [attempts, setAttempts] = useState([])
  const [unlocks, setUnlocks] = useState({})
  const [flashViewed, setFlashViewed] = useState({})
  const [resourcesViewed, setResourcesViewed] = useState([])
  const [bank, setBank] = useState(() => load('pronittt_questions_v2', {}))
  const [resourcesData, setResourcesData] = useState(() => load('pronittt_resources_v2', {}))
  const [contentMeta, setContentMeta] = useState({ questions: {}, resources: {} })
  const [view, setView] = useState('home')
  const [bannerIdx, setBannerIdx] = useState(0)
  const [authOpen, setAuthOpen] = useState(false)
  const [authEmail, setAuthEmail] = useState('')
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  const [selectedModule, setSelectedModule] = useState(MODULES[0])
  const [activeTab, setActiveTab] = useState('MindMap')
  const [flashIdx, setFlashIdx] = useState(0)
  const [flipped, setFlipped] = useState(false)
  const [quiz, setQuiz] = useState(null)
  const [payment, setPayment] = useState(null)
  const [profileForm, setProfileForm] = useState({})
  const [isAdmin, setIsAdmin] = useState(false)
  const [adminChecked, setAdminChecked] = useState(false)
  const [adminTab, setAdminTab] = useState('Upload Content')
  const [adminModule, setAdminModule] = useState(1)
  const [pending, setPending] = useState(null)
  const [adminProfiles, setAdminProfiles] = useState([])
  const [adminAttempts, setAdminAttempts] = useState([])
  const [adminProgress, setAdminProgress] = useState([])
  const [adminActivities, setAdminActivities] = useState([])

  const member = useMemo(() => user ? {
    id: user.id, email: user.email,
    name: profile?.name || user.user_metadata?.full_name || user.user_metadata?.name || '',
    mobile: profile?.mobile || '', dept: profile?.dept || '', college: profile?.college || '',
    city: profile?.city || '', state: profile?.state || '', exp: profile?.exp || '',
    attempts, unlocked: unlocks, flashViewed, resourcesViewed
  } : null, [user, profile, attempts, unlocks, flashViewed, resourcesViewed])

  useEffect(() => save('pronittt_questions_v2', bank), [bank])
  useEffect(() => save('pronittt_resources_v2', resourcesData), [resourcesData])
  useEffect(() => { const t = setInterval(() => setBannerIdx(i => (i + 1) % BANNERS.length), 7000); return () => clearInterval(t) }, [])

  useEffect(() => { loadContent() }, [])
  async function loadContent() {
    if (!supabase) return
    try {
      const q = await supabase.from('module_questions').select('*')
      if (q.data?.length) {
        const next = {}; const meta = {}
        q.data.forEach(r => { next[r.module_id] = r.questions; meta[r.module_id] = r.updated_at })
        setBank(prev => ({ ...prev, ...next })); setContentMeta(prev => ({ ...prev, questions: meta }))
      }
      const r = await supabase.from('module_resources').select('*')
      if (r.data?.length) {
        const next = {}; const meta = {}
        r.data.forEach(row => { next[row.module_id] = row.resources; meta[row.module_id] = row.updated_at })
        setResourcesData(prev => ({ ...prev, ...next })); setContentMeta(prev => ({ ...prev, resources: meta }))
      }
    } catch {}
  }

  useEffect(() => {
    if (!supabase) { setAuthLoading(false); return }
    supabase.auth.getSession().then(({ data }) => { setUser(data.session?.user || null); setAuthLoading(false) })
    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user || null); setAuthLoading(false)
      if (session?.user) setAuthOpen(false)
    })
    return () => listener.subscription.unsubscribe()
  }, [])

  useEffect(() => { if (user) { loadUserData(user); checkAdmin(user) } else { setProfile(null); setAttempts([]); setUnlocks({}); setIsAdmin(false); setAdminChecked(false) } }, [user?.id])

  async function loadUserData(u) {
    const cache = load('pronittt_user_' + u.id, {})
    setAttempts(cache.attempts || []); setUnlocks(cache.unlocks || {})
    setFlashViewed(cache.flashViewed || {}); setResourcesViewed(cache.resourcesViewed || [])
    if (!supabase) return
    try {
      let p = await supabase.from('profiles').select('*').eq('id', u.id).maybeSingle()
      if (!p.data && !p.error) {
        const inserted = await supabase.from('profiles').upsert({ id: u.id, email: u.email, name: u.user_metadata?.full_name || u.user_metadata?.name || '' }).select().maybeSingle()
        p = inserted
      }
      if (p.data) setProfile(p.data)
      const a = await supabase.from('attempts').select('*').eq('user_id', u.id).order('created_at', { ascending: false })
      if (a.data) setAttempts(a.data.map(x => ({ moduleId: x.module_id, type: x.type, quizNo: x.quiz_no, score: x.score, total: x.total, date: x.created_at })))
      const un = await supabase.from('unlocks').select('*').eq('user_id', u.id)
      if (un.data) { const obj = {}; un.data.forEach(x => { obj[x.unlock_key] = true }); setUnlocks(obj) }
      const pr = await supabase.from('user_progress').select('*').eq('user_id', u.id).maybeSingle()
      if (pr.data) { setFlashViewed(pr.data.flash_viewed || {}); setResourcesViewed(pr.data.resources_viewed || []) }
    } catch {}
    if (!isAdminRoute) setView(v => v === 'home' ? 'dashboard' : v)
  }
  function cacheUser(next) {
    if (!user) return
    const current = load('pronittt_user_' + user.id, {})
    save('pronittt_user_' + user.id, { ...current, ...next })
  }
  async function checkAdmin(u) {
    const envAdmin = txt(import.meta.env.VITE_ADMIN_EMAIL).toLowerCase()
    if (envAdmin && u.email?.toLowerCase() === envAdmin) { setIsAdmin(true); setAdminChecked(true); return }
    try {
      const { data } = await supabase.from('pronittt_admins').select('email').eq('email', u.email).maybeSingle()
      setIsAdmin(Boolean(data))
    } catch { setIsAdmin(false) }
    setAdminChecked(true)
  }
  useEffect(() => { if (isAdmin) loadAdminData() }, [isAdmin])
  async function loadAdminData() {
    if (!supabase) return
    try {
      const p = await supabase.from('profiles').select('*').order('created_at', { ascending: false }); if (p.data) setAdminProfiles(p.data)
      const a = await supabase.from('attempts').select('*').order('created_at', { ascending: false }); if (a.data) setAdminAttempts(a.data)
      const pr = await supabase.from('user_progress').select('*'); if (pr.data) setAdminProgress(pr.data)
      const ac = await supabase.from('activities').select('*').order('created_at', { ascending: false }).limit(200); if (ac.data) setAdminActivities(ac.data)
    } catch {}
  }

  async function signInGoogle() {
    setError('')
    if (!supabase) { setError('Supabase is not configured. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in Vercel.'); return }
    const redirectTo = window.location.origin + (isAdminRoute ? '/admin' : '/')
    const { error: err } = await supabase.auth.signInWithOAuth({ provider: 'google', options: { redirectTo } })
    if (err) setError(err.message)
  }
  async function signInEmailLink() {
    setError(''); setMessage('')
    if (!/^\S+@\S+\.\S+$/.test(authEmail.trim())) { setError('Please enter a valid email.'); return }
    const { error: err } = await supabase.auth.signInWithOtp({ email: authEmail.trim(), options: { emailRedirectTo: window.location.origin + '/' } })
    if (err) setError(err.message); else setMessage('Login link sent to your email. Please check inbox and click the link.')
  }
  async function logout() { if (supabase) await supabase.auth.signOut(); setUser(null); setView('home'); setQuiz(null) }
  function logActivity(action, details) {
    try { if (supabase && user) supabase.from('activities').insert({ user_id: user.id, email: user.email, action, details }).then(() => {}, () => {}) } catch {}
  }
  function saveProgress(nextFlash, nextResources) {
    cacheUser({ flashViewed: nextFlash, resourcesViewed: nextResources })
    try { if (supabase && user) supabase.from('user_progress').upsert({ user_id: user.id, flash_viewed: nextFlash, resources_viewed: nextResources, updated_at: new Date().toISOString() }).then(() => {}, () => {}) } catch {}
  }

  function openModule(mod) {
    if (!member) { setAuthOpen(true); return }
    setSelectedModule(mod); setActiveTab('MindMap'); setFlashIdx(0); setFlipped(false); setView('module'); logActivity('Opened module', 'Module ' + mod.id)
  }
  function chooseTab(tab) {
    setActiveTab(tab); setFlashIdx(0); setFlipped(false)
    if (member && ['MindMap', 'FlashCards', 'CheatSheets', 'Summary', 'PPTs'].includes(tab)) {
      const key = selectedModule.id + ':' + tab
      const next = Array.from(new Set([...resourcesViewed, key])); setResourcesViewed(next); saveProgress(flashViewed, next)
    }
  }
  function getQuestions(moduleId) {
    const imported = bank[moduleId]
    return imported && imported.length >= 20 ? imported : sampleQuestions(MODULES.find(m => m.id === moduleId))
  }
  function startQuiz(moduleId, type, quizNo) {
    const all = getQuestions(moduleId)
    const questions = type === 'grand' ? all.slice(0, 100) : all.slice((quizNo - 1) * 20, quizNo * 20)
    setQuiz({ moduleId, type, quizNo: quizNo || 0, questions, answers: {}, submitted: false, score: 0 }); setView('quiz'); window.scrollTo(0, 0)
  }
  function requestQuiz(mod, quizNo) {
    const key = mod.id + '-quiz' + quizNo
    if (quizNo === 1 || unlocks[key]) startQuiz(mod.id, 'quiz', quizNo)
    else setPayment({ moduleId: mod.id, type: 'quiz', quizNo, amount: 10, key, title: 'Module ' + mod.id + ' - Practice Quiz ' + quizNo + ' (20Qs)' })
  }
  function requestGrand(mod) {
    const key = mod.id + '-grand'
    if (unlocks[key]) startQuiz(mod.id, 'grand', 0)
    else setPayment({ moduleId: mod.id, type: 'grand', quizNo: 0, amount: 50, key, title: 'Module ' + mod.id + ' - Grand Test (100Qs)' })
  }
  function unlockPayment() {
    if (!payment || !user) return
    const next = { ...unlocks, [payment.key]: true }; setUnlocks(next); cacheUser({ unlocks: next })
    try { supabase.from('unlocks').upsert({ user_id: user.id, unlock_key: payment.key }).then(() => {}, () => {}) } catch {}
    logActivity('Unlocked', payment.title)
    const p = payment; setPayment(null); startQuiz(p.moduleId, p.type, p.quizNo)
  }
  function submitQuiz() {
    if (!quiz || !user) return
    const score = quiz.questions.reduce((s, q, i) => s + (quiz.answers[i] === q.answer ? 1 : 0), 0)
    setQuiz({ ...quiz, submitted: true, score })
    const attempt = { moduleId: quiz.moduleId, type: quiz.type, quizNo: quiz.quizNo, score, total: quiz.questions.length, date: new Date().toISOString() }
    const next = [attempt, ...attempts]; setAttempts(next); cacheUser({ attempts: next })
    try { supabase.from('attempts').insert({ user_id: user.id, module_id: quiz.moduleId, type: quiz.type, quiz_no: quiz.quizNo, score, total: quiz.questions.length }).then(() => {}, () => {}) } catch {}
    logActivity('Quiz submitted', 'Module ' + quiz.moduleId + ' ' + quiz.type + ' ' + quiz.quizNo + ' score ' + score + '/' + quiz.questions.length)
    window.scrollTo(0, 0)
  }
  useEffect(() => {
    if (view === 'profile' && member) setProfileForm({ name: member.name, mobile: member.mobile, dept: member.dept, college: member.college, city: member.city, state: member.state, exp: member.exp })
  }, [view, user?.id])
  async function saveProfile() {
    if (!user) return
    const data = { id: user.id, email: user.email, ...profileForm, updated_at: new Date().toISOString() }
    const { data: saved, error: err } = await supabase.from('profiles').upsert(data).select().maybeSingle()
    if (err) { setError(err.message); return }
    if (saved) setProfile(saved); setError(''); setMessage('Profile updated successfully.')
  }

  async function parseQuestionsFile(file) {
    setError(''); setMessage('')
    const rows = parseCSV(await file.text())
    const start = rows[0] && /question/i.test(rows[0][0]) ? 1 : 0
    const errors = []; const questions = []
    rows.slice(start).forEach((r, idx) => {
      const rowNo = idx + start + 1
      let ans = txt(r[5]).toUpperCase(); let answer = ['A', 'B', 'C', 'D'].indexOf(ans)
      if (answer < 0) answer = parseInt(ans, 10) - 1
      const q = { q: txt(r[0]), options: [txt(r[1]), txt(r[2]), txt(r[3]), txt(r[4])], answer, explanation: txt(r[6]) }
      if (!q.q || q.options.some(o => !o) || answer < 0 || answer > 3) errors.push('Row ' + rowNo + ': question, 4 options and answer A-D are required')
      else questions.push(q)
    })
    if (questions.length < 20) errors.push('Minimum 20 valid questions required. Found ' + questions.length)
    setPending({ type: 'questions', moduleId: adminModule, fileName: file.name, data: questions, counts: { Questions: questions.length }, errors: errors.slice(0, 20) })
  }
  async function parseResourcesFile(file) {
    setError(''); setMessage('')
    const wb = XLSX.read(await file.arrayBuffer(), { type: 'array' })
    const sheetRows = name => wb.Sheets[name] ? XLSX.utils.sheet_to_json(wb.Sheets[name], { defval: '' }) : null
    const errors = []
    const need = ['Flashcards', 'Slides_PPT', 'Summary', 'CheatSheet', 'MindMap']
    need.forEach(n => { if (!wb.Sheets[n]) errors.push('Missing sheet: ' + n) })
    const mapRows = (name, fn, required) => (sheetRows(name) || []).map((r, i) => {
      const obj = fn(r)
      required.forEach(k => { if (!txt(obj[k])) errors.push(name + ' row ' + (i + 2) + ': ' + k + ' is empty') })
      return obj
    }).filter(o => Object.values(o).some(v => txt(v)))
    const data = {
      flashcards: mapRows('Flashcards', r => ({ topic: txt(r.Topic), front: txt(r.Front), back: txt(r.Back), example: txt(r.Example), order: Number(r.Order) || 0 }), ['front', 'back']),
      slides: mapRows('Slides_PPT', r => ({ deck: txt(r.Deck_Title), slideNo: Number(r.Slide_No) || 0, title: txt(r.Slide_Title), bullets: txt(r.Bullet_Points).split(/[;\n]/).map(s => s.trim()).filter(Boolean), examPoint: txt(r.Exam_Point) }), ['title']),
      summary: mapRows('Summary', r => ({ sectionNo: Number(r.Section_No) || 0, heading: txt(r.Heading), text: txt(r.Summary_Text), keyPoints: txt(r.Key_Points) }), ['heading', 'text']),
      cheatsheet: mapRows('CheatSheet', r => ({ topic: txt(r.Topic), keyword: txt(r.Keyword), point: txt(r.One_Line_Point), tip: txt(r.Exam_Tip) }), ['keyword', 'point']),
      mindmap: mapRows('MindMap', r => ({ branch: txt(r.Main_Branch), sub: txt(r.Sub_Branch), point: txt(r.Key_Point) }), ['branch', 'sub'])
    }
    const counts = { FlashCards: data.flashcards.length, Slides: data.slides.length, Summary: data.summary.length, CheatSheet: data.cheatsheet.length, MindMap: data.mindmap.length }
    setPending({ type: 'resources', moduleId: adminModule, fileName: file.name, data, counts, errors: errors.slice(0, 20) })
  }
  async function publishPending() {
    if (!pending || pending.errors.length) return
    const now = new Date().toISOString()
    if (pending.type === 'questions') {
      setBank(prev => ({ ...prev, [pending.moduleId]: pending.data }))
      const { error: err } = await supabase.from('module_questions').upsert({ module_id: pending.moduleId, questions: pending.data, updated_at: now, updated_by: user.email })
      if (err) { setError('Saved in this browser, but Supabase publish failed: ' + err.message + ' Please run supabase-schema.sql and check admin email.'); return }
      setContentMeta(prev => ({ ...prev, questions: { ...prev.questions, [pending.moduleId]: now } }))
      setMessage('Module ' + pending.moduleId + ' questions published: ' + pending.data.length + ' questions.')
    } else {
      setResourcesData(prev => ({ ...prev, [pending.moduleId]: pending.data }))
      const { error: err } = await supabase.from('module_resources').upsert({ module_id: pending.moduleId, resources: pending.data, updated_at: now, updated_by: user.email })
      if (err) { setError('Saved in this browser, but Supabase publish failed: ' + err.message + ' Please run supabase-schema.sql and check admin email.'); return }
      setContentMeta(prev => ({ ...prev, resources: { ...prev.resources, [pending.moduleId]: now } }))
      setMessage('Module ' + pending.moduleId + ' resources published successfully.')
    }
    setPending(null); setError('')
  }

  const banner = BANNERS[bannerIdx]
  const overall = member ? Math.round(MODULES.reduce((s, m) => s + moduleProgress(member, m.id), 0) / 8) : 0
  const modResources = resourcesData[selectedModule.id] || {}
  const flashcards = modResources.flashcards?.length ? modResources.flashcards : selectedModule.topics.map(t => ({ topic: t, front: t, back: 'Understand, apply and reflect on ' + t + ' in technical teaching. Important concept for Module ' + selectedModule.id + ' final exam.', example: '' }))
  const card = flashcards[Math.min(flashIdx, flashcards.length - 1)]

  const authModal = authOpen && !user && (
    <div className="modal-bg"><div className="modal">
      <button className="close" onClick={() => setAuthOpen(false)}>x</button>
      <h2>Welcome to Pro-NITTT</h2>
      <p className="muted">Login with your Google mail. First time ayithe automatic ga registration avuthundi.</p>
      <button className="btn indigo" style={{ width: '100%', marginTop: 16, fontSize: 17, padding: 15 }} onClick={signInGoogle}>Continue with Google</button>
      <p className="muted" style={{ textAlign: 'center' }}>or</p>
      <label>Email login link</label>
      <input type="email" value={authEmail} onChange={e => setAuthEmail(e.target.value)} placeholder="you@gmail.com" />
      <button className="btn" style={{ width: '100%', marginTop: 14 }} onClick={signInEmailLink}>Send Login Link to Email</button>
      {error && <div className="error">{error}</div>}
      {message && <div className="success">{message}</div>}
    </div></div>
  )
  const paymentModal = payment && (
    <div className="modal-bg"><div className="modal">
      <button className="close" onClick={() => setPayment(null)}>x</button>
      <h2>Unlock {payment.type === 'grand' ? 'Grand Test' : 'Practice Quiz'}</h2>
      <p className="muted">{payment.title}</p>
      <p style={{ fontSize: 34, fontWeight: 900, margin: '14px 0' }}>Rs.{payment.amount}/-</p>
      <p className="muted">Pay using any UPI app to:</p><p style={{ fontWeight: 900, fontSize: 18 }}>{UPI_ID}</p>
      <a className="btn indigo" style={{ display: 'block', textAlign: 'center', textDecoration: 'none', marginTop: 16 }} href={'upi://pay?pa=' + UPI_ID + '&pn=Pro-NITTT&am=' + payment.amount + '&cu=INR'}>Pay with UPI App</a>
      <button className="btn primary" style={{ width: '100%', marginTop: 12 }} onClick={unlockPayment}>I Have Paid - Unlock & Start</button>
      <button className="btn" style={{ width: '100%', marginTop: 10 }} onClick={() => setPayment(null)}>Cancel</button>
    </div></div>
  )

  if (isAdminRoute) {
    const resCounts = m => { const r = resourcesData[m] || {}; return 'FlashCards ' + (r.flashcards?.length || 0) + ', Slides ' + (r.slides?.length || 0) + ', Summary ' + (r.summary?.length || 0) + ', CheatSheet ' + (r.cheatsheet?.length || 0) + ', MindMap ' + (r.mindmap?.length || 0) }
    function exportMembers() {
      const rows = [['Email', 'Name', 'Mobile', 'Department', 'College', 'City', 'State', 'Experience'], ...adminProfiles.map(m => [m.email || '', m.name || '', m.mobile || '', m.dept || '', m.college || '', m.city || '', m.state || '', m.exp || ''])]
      const csv = rows.map(r => r.map(c => '"' + String(c).replace(/"/g, '""') + '"').join(',')).join('\n')
      const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv' })); a.download = 'pronittt-members.csv'; a.click()
    }
    return (<div>
      <header className="header"><button className="logo" onClick={() => { window.location.href = '/' }}><strong>Pro-NITTT</strong><span>ADMIN PANEL</span></button>
        {user && <div className="header-actions"><span>{user.email}</span><button className="btn ghost" onClick={logout}>Logout</button></div>}
      </header>
      <main className="wrap">
        {authLoading ? <p>Loading...</p> : !user ? (
          <div className="card" style={{ maxWidth: 460, margin: '40px auto' }}>
            <h2>Admin Login</h2><p className="muted">Login with your admin Google mail.</p>
            <button className="btn indigo" style={{ width: '100%', marginTop: 16, padding: 15 }} onClick={signInGoogle}>Continue with Google</button>
            {error && <div className="error">{error}</div>}
            <p className="muted"><a href="/">Back to Home</a></p>
          </div>
        ) : !adminChecked ? <p>Checking admin access...</p> : !isAdmin ? (
          <div className="card" style={{ maxWidth: 520, margin: '40px auto' }}>
            <h2>Access Denied</h2><p className="muted">{user.email} is not an admin email. Set VITE_ADMIN_EMAIL in Vercel and add this email in Supabase pronittt_admins table.</p>
            <p><a href="/">Back to Home</a></p>
          </div>
        ) : (<>
          <h1>Admin Panel</h1>
          {message && <div className="success">{message}</div>}
          {error && <div className="error">{error}</div>}
          <div className="tabs">{['Upload Content', 'Members', 'Activities'].map(t => <button key={t} className={'tab' + (adminTab === t ? ' active' : '')} onClick={() => setAdminTab(t)}>{t}</button>)}</div>

          {adminTab === 'Upload Content' && (<>
            <div className="card">
              <label>Select Module</label>
              <select value={adminModule} onChange={e => { setAdminModule(Number(e.target.value)); setPending(null) }}>
                {MODULES.map(m => <option key={m.id} value={m.id}>Module {m.id} - {m.name}</option>)}
              </select>
            </div>
            <div className="grid" style={{ marginTop: 16 }}>
              <div className="card">
                <h3>1. Quiz Questions CSV</h3>
                <p className="muted">File name example: M{adminModule}_Questions.csv<br />Current: {(bank[adminModule] || []).length} questions{contentMeta.questions[adminModule] ? ' - Updated ' + new Date(contentMeta.questions[adminModule]).toLocaleString() : ''}</p>
                <p className="muted">Columns: question, optionA, optionB, optionC, optionD, answer, explanation</p>
                <input type="file" accept=".csv" onChange={e => e.target.files[0] && parseQuestionsFile(e.target.files[0])} />
              </div>
              <div className="card">
                <h3>2. Resources Excel</h3>
                <p className="muted">File name example: M{adminModule}_Resources.xlsx<br />Current: {resCounts(adminModule)}{contentMeta.resources[adminModule] ? ' - Updated ' + new Date(contentMeta.resources[adminModule]).toLocaleString() : ''}</p>
                <p className="muted">Sheets: Flashcards, Slides_PPT, Summary, CheatSheet, MindMap</p>
                <input type="file" accept=".xlsx,.xls" onChange={e => e.target.files[0] && parseResourcesFile(e.target.files[0])} />
              </div>
            </div>
            {pending && <div className="card" style={{ marginTop: 16 }}>
              <h3>Preview - Module {pending.moduleId} {pending.type === 'questions' ? 'Questions CSV' : 'Resources Excel'}</h3>
              <p className="muted">File: {pending.fileName}</p>
              {Object.entries(pending.counts).map(([k, v]) => <p key={k}><strong>{k}:</strong> {v}</p>)}
              {pending.errors.length > 0 ? <div className="error">{pending.errors.map((e, i) => <div key={i}>{e}</div>)}</div>
                : <div className="success">No errors. Ready to publish. Only Module {pending.moduleId} will update.</div>}
              <div className="row" style={{ marginTop: 16 }}>
                <button className="btn primary" disabled={pending.errors.length > 0} onClick={publishPending}>Publish Module {pending.moduleId}</button>
                <button className="btn" onClick={() => setPending(null)}>Cancel</button>
              </div>
            </div>}
          </>)}

          {adminTab === 'Members' && <div className="card">
            <div className="row spread"><h3>Registered Members ({adminProfiles.length})</h3><button className="btn indigo" onClick={exportMembers}>Export CSV</button></div>
            <div className="table-scroll"><table><thead><tr><th>Email</th><th>Name</th><th>Mobile</th><th>Department</th><th>College</th><th>Progress</th><th>Attempts</th></tr></thead>
            <tbody>{adminProfiles.map(m => {
              const at = adminAttempts.filter(a => a.user_id === m.id).map(a => ({ moduleId: a.module_id, type: a.type, quizNo: a.quiz_no }))
              const pr = adminProgress.find(p => p.user_id === m.id) || {}
              const data = { attempts: at, flashViewed: pr.flash_viewed || {}, resourcesViewed: pr.resources_viewed || [] }
              const prog = Math.round(MODULES.reduce((s, mod) => s + moduleProgress(data, mod.id), 0) / 8)
              return <tr key={m.id}><td>{m.email}</td><td>{m.name || '-'}</td><td>{m.mobile || '-'}</td><td>{m.dept || '-'}</td><td>{m.college || '-'}</td><td>{prog}%</td><td>{at.length}</td></tr>
            })}</tbody></table></div>
          </div>}

          {adminTab === 'Activities' && <div className="card"><h3>Member Activities</h3>
            {adminActivities.map((a, i) => <p key={i}><strong>{a.action}</strong> - {a.email} - {a.details} <span className="muted">{a.created_at ? new Date(a.created_at).toLocaleString() : ''}</span></p>)}
          </div>}
        </>)}
      </main>
    </div>)
  }

  return (<div>
    <header className="header">
      <button className="logo" onClick={() => setView(member ? 'dashboard' : 'home')}><strong>Pro-NITTT</strong><span>FOR TECHNICAL FACULTY - 8 MODULES</span></button>
      <div className="header-actions">
        {authLoading ? <span>Loading...</span> : member ? (<>
          <button className="btn ghost" onClick={() => setView('dashboard')}>Dashboard</button>
          <button className="btn ghost" onClick={() => setView('profile')}>My Profile</button>
          <button className="btn primary" onClick={logout}>Logout</button>
        </>) : <button className="btn primary" onClick={() => setAuthOpen(true)}>Continue with Google</button>}
      </div>
    </header>

    <main className="wrap">
      {message && view !== 'home' && <div className="success" style={{ marginBottom: 16 }}>{message}</div>}

      {(view === 'home' || !member) && view !== 'quiz' && (<>
        <section className="banner" style={{ background: banner.color }}>
          <span className="banner-tag">{banner.tag}</span><h1>{banner.title}</h1>
          <ul>{banner.points.map((p, i) => <li key={i}>{p}</li>)}</ul>
          {banner.schedule && <div className="table-scroll"><table><thead><tr><th>Day</th><th>Shift</th><th>Module</th><th>Module Name</th></tr></thead><tbody>{SCHEDULE.map((r, i) => <tr key={i}><td>{r[0]}</td><td>{r[1]}</td><td>{r[2]}</td><td>{r[3]}</td></tr>)}</tbody></table></div>}
          {banner.link && <p><a href={banner.link.href} target="_blank" rel="noreferrer">{banner.link.label}</a></p>}
          {banner.cta && !member && <button className="btn primary" onClick={() => setAuthOpen(true)}>Continue with Google</button>}
          <div className="banner-nav">
            <button onClick={() => setBannerIdx((bannerIdx + BANNERS.length - 1) % BANNERS.length)}>Previous</button>
            {BANNERS.map((_, i) => <button key={i} className={'dot' + (i === bannerIdx ? ' active' : '')} onClick={() => setBannerIdx(i)} aria-label={'Banner ' + (i + 1)} />)}
            <button onClick={() => setBannerIdx((bannerIdx + 1) % BANNERS.length)}>Next</button><span>{bannerIdx + 1} / {BANNERS.length}</span>
          </div>
        </section>
        {!member && <button className="btn primary" style={{ marginTop: 20, fontSize: 18, padding: '14px 30px' }} onClick={() => setAuthOpen(true)}>Continue with Google</button>}
        <h2 className="section-title">All 8 NITTT Modules</h2>
        <p className="muted">MindMaps, FlashCards, CheatSheets, Summaries, PPTs, Practice Quizzes and Grand Tests for every module.</p>
        <div className="grid">{MODULES.map(mod => <div className="card" key={mod.id}><span className="module-no">Module {mod.id}</span><h3>{mod.name}</h3><p className="muted">{mod.topics.slice(0, 3).join(' - ')}</p><button className="btn indigo" onClick={() => openModule(mod)}>Open Module</button></div>)}</div>
      </>)}

      {member && view === 'dashboard' && (<>
        <h1>Welcome{member.name ? ', ' + member.name : ''}!</h1>
        <p className="muted">{member.email} - My Learning Status</p>
        {(!member.dept || !member.college) && <div className="card" style={{ marginBottom: 16 }}><h3>Complete your profile</h3><p className="muted">Department, college and mobile (optional) add cheyyi.</p><button className="btn indigo" onClick={() => setView('profile')}>Complete Profile</button></div>}
        <div className="grid">
          <div className="card"><h3>Overall Learning</h3><p style={{ fontSize: 36, fontWeight: 900 }}>{overall}%</p><div className="progress"><div style={{ width: overall + '%' }} /></div></div>
          <div className="card"><h3>Quiz Attempts</h3><p style={{ fontSize: 36, fontWeight: 900 }}>{attempts.length}</p><p className="muted">Practice Quizzes + Grand Tests</p></div>
          <div className="card"><h3>FlashCards Viewed</h3><p style={{ fontSize: 36, fontWeight: 900 }}>{Object.values(flashViewed).reduce((s, v) => s + v, 0)}</p></div>
          <div className="card"><h3>Resources Viewed</h3><p style={{ fontSize: 36, fontWeight: 900 }}>{resourcesViewed.length}</p></div>
        </div>
        <h2 className="section-title">My Modules</h2>
        <div className="grid">{MODULES.map(mod => <div className="card" key={mod.id}><span className="module-no">Module {mod.id}</span><h3>{mod.name}</h3><div className="progress"><div style={{ width: moduleProgress(member, mod.id) + '%' }} /></div><p className="muted">{moduleProgress(member, mod.id)}% completed</p><button className="btn indigo" onClick={() => openModule(mod)}>Continue Learning</button></div>)}</div>
        <h2 className="section-title">Recent Attempts</h2>
        <div className="card">{attempts.slice(0, 10).map((a, i) => <p key={i}><strong>Module {a.moduleId}</strong> - {a.type === 'grand' ? 'Grand Test' : 'Practice Quiz ' + a.quizNo} - {a.score}/{a.total}</p>)}</div>
      </>)}

      {member && view === 'module' && (<>
        <button className="btn" onClick={() => setView('dashboard')}>Back to Dashboard</button>
        <h1>Module {selectedModule.id}: {selectedModule.name}</h1>
        <div className="progress"><div style={{ width: moduleProgress(member, selectedModule.id) + '%' }} /></div>
        <p className="muted">{moduleProgress(member, selectedModule.id)}% completed</p>
        <div className="tabs">{['MindMap', 'FlashCards', 'CheatSheets', 'Summary', 'PPTs', 'Practice Quizzes', 'Grand Test'].map(t => <button key={t} className={'tab' + (activeTab === t ? ' active' : '')} onClick={() => chooseTab(t)}>{t}</button>)}</div>

        {activeTab === 'MindMap' && <div className="card mindmap"><div className="mind-center">Module {selectedModule.id}<br />{selectedModule.name}</div>
          {modResources.mindmap?.length ? <div className="grid">{Object.entries(modResources.mindmap.reduce((acc, r) => { (acc[r.branch] = acc[r.branch] || []).push(r); return acc }, {})).map(([branch, rows]) => <div className="branch" key={branch} style={{ textAlign: 'left' }}><strong>{branch}</strong>{rows.map((r, i) => <p key={i} className="muted"><strong>{r.sub}:</strong> {r.point}</p>)}</div>)}</div>
          : <div className="grid">{selectedModule.topics.map(t => <div className="branch" key={t}>{t}</div>)}</div>}
        </div>}

        {activeTab === 'FlashCards' && card && (<div>
          <div className="flash" onClick={() => {
            if (!flipped) { const next = { ...flashViewed, [selectedModule.id]: Math.max(flashViewed[selectedModule.id] || 0, flashIdx + 1) }; setFlashViewed(next); saveProgress(next, resourcesViewed) }
            setFlipped(!flipped)
          }}>
            <span className="module-no">FlashCard {flashIdx + 1} / {flashcards.length}{card.topic ? ' - ' + card.topic : ''}</span>
            <h2>{flipped ? 'Answer' : card.front}</h2>
            <p className="muted">{flipped ? card.back + (card.example ? ' Example: ' + card.example : '') : 'Tap card to flip.'}</p>
          </div>
          <div className="row" style={{ marginTop: 14 }}>
            <button className="btn" onClick={() => { setFlashIdx((flashIdx + flashcards.length - 1) % flashcards.length); setFlipped(false) }}>Previous</button>
            <button className="btn indigo" onClick={() => { setFlashIdx((flashIdx + 1) % flashcards.length); setFlipped(false) }}>Next FlashCard</button>
          </div>
        </div>)}

        {activeTab === 'CheatSheets' && <div className="card"><h3>CheatSheet - Module {selectedModule.id}</h3>
          {modResources.cheatsheet?.length ? modResources.cheatsheet.map((r, i) => <p key={i}><strong>{r.keyword}:</strong> {r.point}{r.tip ? <span className="muted"> ({r.tip})</span> : ''}</p>)
          : selectedModule.topics.map(t => <p key={t}>- {t}: remember definition, purpose, application and one example.</p>)}
        </div>}
        {activeTab === 'Summary' && <div className="card"><h3>Summary - Module {selectedModule.id}</h3>
          {modResources.summary?.length ? modResources.summary.map((r, i) => <div key={i}><h4>{r.heading}</h4><p>{r.text}</p>{r.keyPoints && <p className="muted">Key points: {r.keyPoints}</p>}</div>)
          : <p>This module covers {selectedModule.topics.join(', ')}. Focus on concepts, applications and exam-style MCQs.</p>}
        </div>}
        {activeTab === 'PPTs' && <div className="grid">
          {modResources.slides?.length ? modResources.slides.map((s, i) => <div className="card" key={i}><span className="module-no">Slide {s.slideNo || i + 1}</span><h3>{s.title}</h3><ul>{(s.bullets || []).map((b, j) => <li key={j}>{b}</li>)}</ul>{s.examPoint && <p className="muted"><strong>Exam point:</strong> {s.examPoint}</p>}</div>)
          : selectedModule.topics.map((t, i) => <div className="card" key={t}><span className="module-no">Slide {i + 1}</span><h3>{t}</h3><p className="muted">Key points, examples and exam-focused notes on {t}.</p></div>)}
        </div>}

        {activeTab === 'Practice Quizzes' && <div className="grid">{[1, 2, 3, 4, 5].map(n => {
          const key = selectedModule.id + '-quiz' + n; const unlocked = n === 1 || unlocks[key]
          const best = Math.max(0, ...attempts.filter(a => a.moduleId === selectedModule.id && a.type === 'quiz' && a.quizNo === n).map(a => a.score))
          return <div className="card" key={n}><span className="module-no">20Qs</span><h3>Practice Quiz {n}</h3><p className="muted">{n === 1 ? 'Free' : unlocked ? 'Unlocked' : 'Locked'}{best ? ' - Best score: ' + best + '/20' : ''}</p><button className="btn indigo" onClick={() => requestQuiz(selectedModule, n)}>{unlocked ? 'Start Quiz' : 'Unlock Quiz'}</button></div>
        })}</div>}
        {activeTab === 'Grand Test' && <div className="card"><span className="module-no">100Qs</span><h3>Grand Test - Module {selectedModule.id}</h3><p className="muted">Full module test like the final exam pattern. {unlocks[selectedModule.id + '-grand'] ? 'Unlocked' : 'Locked'}</p><button className="btn primary" onClick={() => requestGrand(selectedModule)}>{unlocks[selectedModule.id + '-grand'] ? 'Start Grand Test' : 'Unlock Grand Test'}</button></div>}
      </>)}

      {member && view === 'quiz' && quiz && (<>
        <button className="btn" onClick={() => setView('module')}>Back to Module</button>
        <h1>Module {quiz.moduleId} - {quiz.type === 'grand' ? 'Grand Test (100Qs)' : 'Practice Quiz ' + quiz.quizNo + ' (20Qs)'}</h1>
        {quiz.submitted && <div className="success" style={{ fontSize: 20 }}>Your Score: {quiz.score} / {quiz.questions.length}</div>}
        {quiz.questions.map((q, i) => <div className="card" key={i} style={{ marginTop: 16 }}><h3>{q.q}</h3>
          {q.options.map((opt, oi) => {
            let cls = 'quiz-option'; if (quiz.answers[i] === oi) cls += ' selected'
            if (quiz.submitted && oi === q.answer) cls += ' correct'
            if (quiz.submitted && quiz.answers[i] === oi && oi !== q.answer) cls += ' wrong'
            return <button key={oi} className={cls} onClick={() => { if (!quiz.submitted) setQuiz({ ...quiz, answers: { ...quiz.answers, [i]: oi } }) }}>{['A', 'B', 'C', 'D'][oi]}. {opt}</button>
          })}
          {quiz.submitted && q.explanation && <p className="muted">{q.explanation}</p>}
        </div>)}
        {!quiz.submitted ? <button className="btn primary" style={{ marginTop: 22, fontSize: 18 }} onClick={submitQuiz}>Submit Test</button>
          : <button className="btn indigo" style={{ marginTop: 22 }} onClick={() => setView('dashboard')}>Go to Dashboard</button>}
      </>)}

      {member && view === 'profile' && (<>
        <h1>My Profile</h1>
        <div className="card" style={{ maxWidth: 640 }}>
          <p className="muted">Google Email: <strong>{member.email}</strong></p>
          {[['name', 'Name'], ['mobile', 'Mobile / WhatsApp Number (optional)'], ['dept', 'Department / Branch'], ['college', 'College'], ['city', 'City'], ['state', 'State'], ['exp', 'Teaching Experience']].map(([key, label]) => (
            <div key={key}><label>{label}</label><input value={profileForm[key] || ''} onChange={e => setProfileForm({ ...profileForm, [key]: e.target.value })} /></div>
          ))}
          {error && <div className="error">{error}</div>}
          <button className="btn primary" style={{ marginTop: 20 }} onClick={saveProfile}>Save Profile</button>
        </div>
      </>)}
    </main>
    <footer className="footer">Pro-NITTT - For Technical Teachers - Learn Quickly and Easily, Freely and On the Go<br /><a href="/privacy">Privacy Policy</a> | <a href="/terms">Terms of Service</a></footer>
    {authModal}{paymentModal}
  </div>)
}
