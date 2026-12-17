import { useEffect, useMemo, useState } from 'react'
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

function load(key, fallback) {
  try { const v = localStorage.getItem(key); return v ? JSON.parse(v) : fallback } catch { return fallback }
}
function save(key, value) { try { localStorage.setItem(key, JSON.stringify(value)) } catch {} }
function hashPin(pin, mobile) {
  let h = 0; const s = mobile + ':' + pin + ':pronittt'
  for (let i = 0; i < s.length; i++) h = ((h << 5) - h + s.charCodeAt(i)) | 0
  return 'h' + Math.abs(h)
}
function parseCSV(text) {
  const rows = []; let row = [], cell = '', quoted = false
  for (let i = 0; i < text.length; i++) {
    const c = text[i], n = text[i + 1]
    if (quoted) {
      if (c === '"' && n === '"') { cell += '"'; i++ }
      else if (c === '"') quoted = false
      else cell += c
    } else if (c === '"') quoted = true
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
    const wrong = [
      topic + ' is not relevant to technical teachers.',
      topic + ' should be avoided in classroom practice.',
      topic + ' has no connection with student learning.'
    ]
    const answer = i % 4
    const options = [...wrong]; options.splice(answer, 0, correct)
    return {
      q: 'Q' + (i + 1) + '. Which statement is most appropriate about ' + topic + '?',
      options, answer,
      explanation: 'The correct option reflects the purpose of ' + topic + ' in Module ' + mod.id + '.'
    }
  })
}
function moduleProgress(member, moduleId) {
  if (!member) return 0
  const attempts = member.attempts || []
  const quizzes = new Set(attempts.filter(a => a.moduleId === moduleId && a.type === 'quiz').map(a => a.quizNo)).size
  const grand = attempts.some(a => a.moduleId === moduleId && a.type === 'grand') ? 20 : 0
  const flash = Math.min(10, ((member.flashViewed || {})[moduleId] || 0))
  const resources = Math.min(5, (member.resourcesViewed || []).filter(r => r.startsWith(moduleId + ':')).length) * 2
  return Math.min(100, Math.round(quizzes * 12 + grand + flash + resources))
}

export default function App() {
  const [isAdminRoute] = useState(() => window.location.pathname.replace(/\/$/, '') === '/admin' || window.location.hash === '#/admin' || window.location.search.includes('admin'))
  const [members, setMembers] = useState(() => load('pronittt_members', []))
  const [activities, setActivities] = useState(() => load('pronittt_activities', []))
  const [bank, setBank] = useState(() => load('pronittt_questions', {}))
  const [resources, setResources] = useState(() => load('pronittt_resources', {}))
  const [currentMobile, setCurrentMobile] = useState(() => load('pronittt_current', ''))
  const [view, setView] = useState('home')
  const [bannerIdx, setBannerIdx] = useState(0)
  const [authMode, setAuthMode] = useState(null)
  const [authStep, setAuthStep] = useState(1)
  const [authMobile, setAuthMobile] = useState('')
  const [authEmail, setAuthEmail] = useState('')
  const [authPin, setAuthPin] = useState('')
  const [authConfirm, setAuthConfirm] = useState('')
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  const [selectedModule, setSelectedModule] = useState(MODULES[0])
  const [activeTab, setActiveTab] = useState('MindMap')
  const [flashIdx, setFlashIdx] = useState(0)
  const [flipped, setFlipped] = useState(false)
  const [quiz, setQuiz] = useState(null)
  const [payment, setPayment] = useState(null)
  const [profileForm, setProfileForm] = useState({})
  const [pinForm, setPinForm] = useState({ current: '', next: '', confirm: '' })
  const [adminEmail, setAdminEmail] = useState('')
  const [adminPassword, setAdminPassword] = useState('')
  const [adminAuthed, setAdminAuthed] = useState(false)
  const [adminTab, setAdminTab] = useState('Members')
  const [adminModule, setAdminModule] = useState(1)
  const [adminSummary, setAdminSummary] = useState('')
  const [adminCheat, setAdminCheat] = useState('')
  const [remoteMembers, setRemoteMembers] = useState([])
  const [remoteActivities, setRemoteActivities] = useState([])

  const member = useMemo(() => members.find(m => m.mobile === currentMobile) || null, [members, currentMobile])
  const adminConfigured = Boolean(import.meta.env.VITE_ADMIN_EMAIL && import.meta.env.VITE_ADMIN_PASSWORD)

  useEffect(() => save('pronittt_members', members), [members])
  useEffect(() => save('pronittt_activities', activities), [activities])
  useEffect(() => save('pronittt_questions', bank), [bank])
  useEffect(() => save('pronittt_resources', resources), [resources])
  useEffect(() => save('pronittt_current', currentMobile), [currentMobile])
  useEffect(() => {
    const t = setInterval(() => setBannerIdx(i => (i + 1) % BANNERS.length), 7000)
    return () => clearInterval(t)
  }, [])
  useEffect(() => {
    if (view === 'profile' && member) setProfileForm({ name: member.name || '', dept: member.dept || '', college: member.college || '', city: member.city || '', state: member.state || '', exp: member.exp || '' })
  }, [view, currentMobile])
  useEffect(() => {
    const r = resources[adminModule] || {}
    setAdminSummary(r.summary || ''); setAdminCheat(r.cheatsheet || '')
  }, [adminModule])
  useEffect(() => {
    if (!adminAuthed || !supabase) return
    supabase.from('pronittt_members').select('*').then(({ data }) => { if (data) setRemoteMembers(data) }, () => {})
    supabase.from('pronittt_activities').select('*').order('created_at', { ascending: false }).limit(200).then(({ data }) => { if (data) setRemoteActivities(data) }, () => {})
  }, [adminAuthed])

  function updateMember(mobile, updater) {
    setMembers(prev => prev.map(m => m.mobile === mobile ? updater({ ...m }) : m))
  }
  function logActivity(action, details, mobile) {
    const entry = { mobile: mobile || currentMobile || '', action, details, date: new Date().toISOString() }
    setActivities(prev => [entry, ...prev].slice(0, 500))
    try { if (supabase) supabase.from('pronittt_activities').insert({ mobile: entry.mobile, action, details }).then(() => {}, () => {}) } catch {}
  }
  function openAuth(mode) {
    setAuthMode(mode); setAuthStep(1); setError(''); setAuthPin(''); setAuthConfirm('')
  }
  function registerContinue() {
    const mobile = authMobile.trim()
    if (!/^\d{10}$/.test(mobile)) { setError('Please enter a valid 10-digit mobile number.'); return }
    if (members.some(m => m.mobile === mobile)) { setAuthMode('login'); setError('This mobile is already registered. Please login with Mobile + PIN.'); return }
    setError(''); setAuthStep(2)
  }
  function registerFinish() {
    if (!/^\d{4}$/.test(authPin)) { setError('PIN must be exactly 4 digits.'); return }
    if (authPin !== authConfirm) { setError('PIN and Confirm PIN do not match.'); return }
    const mobile = authMobile.trim()
    const newMember = { mobile, email: authEmail.trim(), pinHash: hashPin(authPin, mobile), name: '', dept: '', college: '', city: '', state: '', exp: '', createdAt: new Date().toISOString(), unlocked: {}, attempts: [], flashViewed: {}, resourcesViewed: [] }
    setMembers(prev => [...prev, newMember])
    setCurrentMobile(mobile); setAuthMode(null); setView('dashboard'); setMessage('Registration successful. Welcome to Pro-NITTT!')
    logActivity('Registered', 'New member registration', mobile)
    try { if (supabase) supabase.from('pronittt_members').upsert({ mobile, email: newMember.email }).then(() => {}, () => {}) } catch {}
  }
  function loginFinish() {
    const mobile = authMobile.trim()
    const found = members.find(m => m.mobile === mobile)
    if (!found) { setError('Mobile not registered. Please register first.'); return }
    if (found.pinHash !== hashPin(authPin, mobile)) { setError('Wrong PIN. Please try again.'); return }
    setCurrentMobile(mobile); setAuthMode(null); setView('dashboard'); setMessage('Welcome back to Pro-NITTT!')
    logActivity('Login', 'Mobile + PIN login', mobile)
  }
  function logout() { setCurrentMobile(''); setView('home'); setQuiz(null) }
  function openModule(mod) {
    if (!member) { openAuth('register'); return }
    setSelectedModule(mod); setActiveTab('MindMap'); setFlashIdx(0); setFlipped(false); setView('module')
    logActivity('Opened module', 'Module ' + mod.id)
  }
  function chooseTab(tab) {
    setActiveTab(tab); setFlashIdx(0); setFlipped(false)
    if (member && ['MindMap', 'FlashCards', 'CheatSheets', 'Summary', 'PPTs'].includes(tab)) {
      const key = selectedModule.id + ':' + tab
      updateMember(member.mobile, m => ({ ...m, resourcesViewed: Array.from(new Set([...(m.resourcesViewed || []), key])) }))
    }
  }
  function getQuestions(moduleId) {
    const imported = bank[moduleId]
    if (imported && imported.length >= 20) return imported
    return sampleQuestions(MODULES.find(m => m.id === moduleId))
  }
  function startQuiz(moduleId, type, quizNo) {
    const all = getQuestions(moduleId)
    const questions = type === 'grand' ? all.slice(0, 100) : all.slice((quizNo - 1) * 20, quizNo * 20)
    setQuiz({ moduleId, type, quizNo: quizNo || 0, questions, answers: {}, submitted: false, score: 0 })
    setView('quiz'); window.scrollTo(0, 0)
  }
  function requestQuiz(mod, quizNo) {
    if (!member) { openAuth('register'); return }
    const key = mod.id + '-quiz' + quizNo
    if (quizNo === 1 || (member.unlocked || {})[key]) startQuiz(mod.id, 'quiz', quizNo)
    else setPayment({ moduleId: mod.id, moduleName: mod.name, type: 'quiz', quizNo, amount: 10, key, title: 'Module ' + mod.id + ' - Practice Quiz ' + quizNo + ' (20Qs)' })
  }
  function requestGrand(mod) {
    if (!member) { openAuth('register'); return }
    const key = mod.id + '-grand'
    if ((member.unlocked || {})[key]) startQuiz(mod.id, 'grand', 0)
    else setPayment({ moduleId: mod.id, moduleName: mod.name, type: 'grand', quizNo: 0, amount: 50, key, title: 'Module ' + mod.id + ' - Grand Test (100Qs)' })
  }
  function unlockPayment() {
    if (!payment || !member) return
    updateMember(member.mobile, m => ({ ...m, unlocked: { ...(m.unlocked || {}), [payment.key]: true } }))
    logActivity('Unlocked', payment.title)
    const p = payment; setPayment(null)
    startQuiz(p.moduleId, p.type, p.quizNo)
  }
  function submitQuiz() {
    if (!quiz || !member) return
    const score = quiz.questions.reduce((s, q, i) => s + (quiz.answers[i] === q.answer ? 1 : 0), 0)
    setQuiz({ ...quiz, submitted: true, score })
    updateMember(member.mobile, m => ({ ...m, attempts: [...(m.attempts || []), { moduleId: quiz.moduleId, type: quiz.type, quizNo: quiz.quizNo, score, total: quiz.questions.length, date: new Date().toISOString() }] }))
    logActivity('Quiz submitted', 'Module ' + quiz.moduleId + ' ' + quiz.type + ' ' + quiz.quizNo + ' score ' + score + '/' + quiz.questions.length)
    window.scrollTo(0, 0)
  }
  function saveProfile() {
    if (!member) return
    updateMember(member.mobile, m => ({ ...m, ...profileForm }))
    setMessage('Profile updated successfully.')
    try { if (supabase) supabase.from('pronittt_members').upsert({ mobile: member.mobile, email: member.email, ...profileForm }).then(() => {}, () => {}) } catch {}
  }
  function changePin() {
    if (!member) return
    if (member.pinHash !== hashPin(pinForm.current, member.mobile)) { setError('Current PIN is wrong.'); return }
    if (!/^\d{4}$/.test(pinForm.next)) { setError('New PIN must be exactly 4 digits.'); return }
    if (pinForm.next !== pinForm.confirm) { setError('New PIN and Confirm PIN do not match.'); return }
    updateMember(member.mobile, m => ({ ...m, pinHash: hashPin(pinForm.next, member.mobile) }))
    setPinForm({ current: '', next: '', confirm: '' }); setError(''); setMessage('PIN changed successfully.')
  }

  const banner = BANNERS[bannerIdx]
  const overall = member ? Math.round(MODULES.reduce((s, m) => s + moduleProgress(member, m.id), 0) / 8) : 0

  const authModal = authMode && (
    <div className="modal-bg">
      <div className="modal">
        <button className="close" onClick={() => setAuthMode(null)}>x</button>
        <h2>{authMode === 'register' ? 'Register' : 'Login'}</h2>
        <p className="muted">{authMode === 'register' ? 'Register in 5 seconds with your mobile number.' : 'Login with your mobile number and PIN.'}</p>
        {authMode === 'register' && authStep === 1 && (<>
          <label>Mobile Number *</label>
          <input inputMode="numeric" maxLength="10" value={authMobile} onChange={e => setAuthMobile(e.target.value.replace(/\D/g, ''))} placeholder="10-digit mobile number" />
          <label>Email (optional)</label>
          <input type="email" value={authEmail} onChange={e => setAuthEmail(e.target.value)} placeholder="you@example.com" />
          <button className="btn primary" style={{ width: '100%', marginTop: 20 }} onClick={registerContinue}>Continue</button>
          <p className="muted">Already registered? <a href="#" onClick={e => { e.preventDefault(); openAuth('login') }}>Login with Mobile + PIN</a></p>
        </>)}
        {authMode === 'register' && authStep === 2 && (<>
          <label>Set 4-digit PIN</label>
          <input inputMode="numeric" type="password" maxLength="4" value={authPin} onChange={e => setAuthPin(e.target.value.replace(/\D/g, ''))} placeholder="4-digit PIN" />
          <label>Confirm 4-digit PIN</label>
          <input inputMode="numeric" type="password" maxLength="4" value={authConfirm} onChange={e => setAuthConfirm(e.target.value.replace(/\D/g, ''))} placeholder="Confirm PIN" />
          <button className="btn primary" style={{ width: '100%', marginTop: 20 }} onClick={registerFinish}>Complete Registration</button>
          <button className="btn" style={{ width: '100%', marginTop: 10 }} onClick={() => setAuthStep(1)}>Back</button>
        </>)}
        {authMode === 'login' && (<>
          <label>Mobile Number</label>
          <input inputMode="numeric" maxLength="10" value={authMobile} onChange={e => setAuthMobile(e.target.value.replace(/\D/g, ''))} placeholder="10-digit mobile number" />
          <label>4-digit PIN</label>
          <input inputMode="numeric" type="password" maxLength="4" value={authPin} onChange={e => setAuthPin(e.target.value.replace(/\D/g, ''))} placeholder="Your PIN" />
          <button className="btn primary" style={{ width: '100%', marginTop: 20 }} onClick={loginFinish}>Login</button>
          <p className="muted">New to Pro-NITTT? <a href="#" onClick={e => { e.preventDefault(); openAuth('register') }}>Register</a></p>
        </>)}
        {error && <div className="error">{error}</div>}
      </div>
    </div>
  )

  const paymentModal = payment && (
    <div className="modal-bg">
      <div className="modal">
        <button className="close" onClick={() => setPayment(null)}>x</button>
        <h2>Unlock {payment.type === 'grand' ? 'Grand Test' : 'Practice Quiz'}</h2>
        <p className="muted">{payment.title}</p>
        <p style={{ fontSize: 34, fontWeight: 900, margin: '14px 0' }}>Rs.{payment.amount}/-</p>
        <p className="muted">Pay using any UPI app to:</p>
        <p style={{ fontWeight: 900, fontSize: 18 }}>{UPI_ID}</p>
        <a className="btn indigo" style={{ display: 'block', textAlign: 'center', textDecoration: 'none', marginTop: 16 }} href={'upi://pay?pa=' + UPI_ID + '&pn=Pro-NITTT&am=' + payment.amount + '&cu=INR'}>Pay with UPI App</a>
        <button className="btn primary" style={{ width: '100%', marginTop: 12 }} onClick={unlockPayment}>I Have Paid - Unlock & Start</button>
        <button className="btn" style={{ width: '100%', marginTop: 10 }} onClick={() => setPayment(null)}>Cancel</button>
      </div>
    </div>
  )

  if (isAdminRoute) {
    const combined = [...members]
    remoteMembers.forEach(r => { if (!combined.some(m => m.mobile === r.mobile)) combined.push(r) })
    function adminLogin() {
      if (!adminConfigured) { setError('Admin is not configured. Set VITE_ADMIN_EMAIL and VITE_ADMIN_PASSWORD in Vercel Environment Variables and redeploy.'); return }
      if (adminEmail.trim().toLowerCase() === String(import.meta.env.VITE_ADMIN_EMAIL).trim().toLowerCase() && adminPassword === import.meta.env.VITE_ADMIN_PASSWORD) { setAdminAuthed(true); setError('') }
      else setError('Wrong admin email or password.')
    }
    function exportMembers() {
      const rows = [['Mobile', 'Email', 'Name', 'Department', 'College', 'City', 'State', 'Experience'], ...combined.map(m => [m.mobile || '', m.email || '', m.name || '', m.dept || '', m.college || '', m.city || '', m.state || '', m.exp || ''])]
      const csv = rows.map(r => r.map(c => '"' + String(c).replace(/"/g, '""') + '"').join(',')).join('\n')
      const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv' })); a.download = 'pronittt-members.csv'; a.click()
    }
    async function uploadCSV(file) {
      if (!file) return
      const text = await file.text()
      const rows = parseCSV(text)
      const start = rows[0] && /question/i.test(rows[0][0]) ? 1 : 0
      const questions = rows.slice(start).map(r => {
        let ans = String(r[5] || 'A').trim().toUpperCase()
        let answer = ['A', 'B', 'C', 'D'].indexOf(ans)
        if (answer < 0) answer = Math.max(0, Math.min(3, parseInt(ans, 10) - 1 || 0))
        return { q: r[0], options: [r[1], r[2], r[3], r[4]], answer, explanation: r[6] || '' }
      }).filter(q => q.q && q.options.every(Boolean))
      setBank(prev => ({ ...prev, [adminModule]: questions }))
      setMessage('Uploaded ' + questions.length + ' questions for Module ' + adminModule + '. Practice quizzes and Grand Test will auto-create from this bank.')
    }
    return (
      <div>
        <header className="header"><button className="logo" onClick={() => { window.location.href = '/' }}><strong>Pro-NITTT</strong><span>ADMIN PANEL</span></button></header>
        <main className="wrap">
          {!adminAuthed ? (
            <div className="card" style={{ maxWidth: 460, margin: '40px auto' }}>
              <h2>Admin Login</h2>
              <label>Admin Email</label><input value={adminEmail} onChange={e => setAdminEmail(e.target.value)} />
              <label>Admin Password</label><input type="password" value={adminPassword} onChange={e => setAdminPassword(e.target.value)} />
              <button className="btn primary" style={{ width: '100%', marginTop: 20 }} onClick={adminLogin}>Login</button>
              {error && <div className="error">{error}</div>}
              <p className="muted"><a href="/">Back to Home</a></p>
            </div>
          ) : (<>
            <div className="row spread"><h1>Admin Panel</h1><button className="btn" onClick={() => setAdminAuthed(false)}>Logout</button></div>
            {message && <div className="success">{message}</div>}
            <div className="tabs">{['Members', 'Activities', 'Upload Questions', 'Resources'].map(t => <button key={t} className={'tab' + (adminTab === t ? ' active' : '')} onClick={() => setAdminTab(t)}>{t}</button>)}</div>
            {adminTab === 'Members' && (<div className="card">
              <div className="row spread"><h3>Registered Members ({combined.length})</h3><button className="btn indigo" onClick={exportMembers}>Export CSV</button></div>
              <div className="table-scroll"><table><thead><tr><th>Mobile</th><th>Email</th><th>Name</th><th>Department</th><th>College</th><th>Progress</th><th>Attempts</th></tr></thead>
              <tbody>{combined.map((m, i) => <tr key={i}><td>{m.mobile}</td><td>{m.email || '-'}</td><td>{m.name || '-'}</td><td>{m.dept || '-'}</td><td>{m.college || '-'}</td><td>{m.attempts ? Math.round(MODULES.reduce((s, mod) => s + moduleProgress(m, mod.id), 0) / 8) + '%' : '-'}</td><td>{(m.attempts || []).length}</td></tr>)}</tbody></table></div>
            </div>)}
            {adminTab === 'Activities' && (<div className="card"><h3>Member Activities</h3>
              {[...activities, ...remoteActivities.map(a => ({ mobile: a.mobile, action: a.action, details: a.details, date: a.created_at }))].slice(0, 200).map((a, i) => <p key={i}><strong>{a.action}</strong> - {a.mobile} - {a.details} <span className="muted">{a.date ? new Date(a.date).toLocaleString() : ''}</span></p>)}
            </div>)}
            {adminTab === 'Upload Questions' && (<div className="card"><h3>Upload Question Bank CSV</h3>
              <p className="muted">CSV columns: question, optionA, optionB, optionC, optionD, answer (A/B/C/D), explanation. Upload 100 questions per module. Practice Quizzes (5 x 20Qs) and Grand Test (100Qs) auto-create from it.</p>
              <label>Module</label>
              <select value={adminModule} onChange={e => setAdminModule(Number(e.target.value))}>{MODULES.map(m => <option key={m.id} value={m.id}>Module {m.id} - {m.name} ({(bank[m.id] || []).length} uploaded)</option>)}</select>
              <label>CSV File</label><input type="file" accept=".csv" onChange={e => uploadCSV(e.target.files[0])} />
            </div>)}
            {adminTab === 'Resources' && (<div className="card"><h3>Update Learning Resources</h3>
              <label>Module</label>
              <select value={adminModule} onChange={e => setAdminModule(Number(e.target.value))}>{MODULES.map(m => <option key={m.id} value={m.id}>Module {m.id} - {m.name}</option>)}</select>
              <label>Summary</label><textarea rows="6" value={adminSummary} onChange={e => setAdminSummary(e.target.value)} />
              <label>CheatSheet</label><textarea rows="6" value={adminCheat} onChange={e => setAdminCheat(e.target.value)} />
              <button className="btn primary" style={{ marginTop: 16 }} onClick={() => { setResources(prev => ({ ...prev, [adminModule]: { summary: adminSummary, cheatsheet: adminCheat } })); setMessage('Resources updated for Module ' + adminModule) }}>Save Resources</button>
            </div>)}
          </>)}
        </main>
      </div>
    )
  }

  return (
    <div>
      <header className="header">
        <button className="logo" onClick={() => setView(member ? 'dashboard' : 'home')}><strong>Pro-NITTT</strong><span>FOR TECHNICAL FACULTY - 8 MODULES</span></button>
        <div className="header-actions">
          {member ? (<>
            <button className="btn ghost" onClick={() => setView('dashboard')}>Dashboard</button>
            <button className="btn ghost" onClick={() => setView('profile')}>My Profile</button>
            <button className="btn primary" onClick={logout}>Logout</button>
          </>) : (<>
            <button className="btn primary" onClick={() => openAuth('register')}>Register</button>
            <button className="btn ghost" onClick={() => openAuth('login')}>Login</button>
          </>)}
        </div>
      </header>

      <main className="wrap">
        {message && <div className="success" style={{ marginBottom: 16 }}>{message}</div>}

        {(view === 'home' || !member) && view !== 'quiz' && (<>
          <section className="banner" style={{ background: banner.color }}>
            <span className="banner-tag">{banner.tag}</span>
            <h1>{banner.title}</h1>
            <ul>{banner.points.map((p, i) => <li key={i}>{p}</li>)}</ul>
            {banner.schedule && <div className="table-scroll"><table><thead><tr><th>Day</th><th>Shift</th><th>Module</th><th>Module Name</th></tr></thead><tbody>{SCHEDULE.map((r, i) => <tr key={i}><td>{r[0]}</td><td>{r[1]}</td><td>{r[2]}</td><td>{r[3]}</td></tr>)}</tbody></table></div>}
            {banner.link && <p><a href={banner.link.href} target="_blank" rel="noreferrer">{banner.link.label}</a></p>}
            {banner.cta && !member && <button className="btn primary" onClick={() => openAuth('register')}>Register Now</button>}
            <div className="banner-nav">
              <button onClick={() => setBannerIdx((bannerIdx + BANNERS.length - 1) % BANNERS.length)}>Previous</button>
              {BANNERS.map((_, i) => <button key={i} className={'dot' + (i === bannerIdx ? ' active' : '')} onClick={() => setBannerIdx(i)} aria-label={'Banner ' + (i + 1)} />)}
              <button onClick={() => setBannerIdx((bannerIdx + 1) % BANNERS.length)}>Next</button>
              <span>{bannerIdx + 1} / {BANNERS.length}</span>
            </div>
          </section>

          {!member && <div className="row" style={{ marginTop: 20 }}>
            <button className="btn primary" style={{ fontSize: 18, padding: '14px 30px' }} onClick={() => openAuth('register')}>Register</button>
            <button className="btn indigo" style={{ fontSize: 18, padding: '14px 30px' }} onClick={() => openAuth('login')}>Login</button>
          </div>}

          <h2 className="section-title">All 8 NITTT Modules</h2>
          <p className="muted">MindMaps, FlashCards, CheatSheets, Summaries, PPTs, Practice Quizzes and Grand Tests for every module.</p>
          <div className="grid">
            {MODULES.map(mod => (
              <div className="card" key={mod.id}>
                <span className="module-no">Module {mod.id}</span>
                <h3>{mod.name}</h3>
                <p className="muted">{mod.topics.slice(0, 3).join(' - ')}</p>
                <button className="btn indigo" onClick={() => openModule(mod)}>Open Module</button>
              </div>
            ))}
          </div>
        </>)}

        {member && view === 'dashboard' && (<>
          <h1>Welcome{member.name ? ', ' + member.name : ''}!</h1>
          <p className="muted">My Learning Status - track your FlashCards, Quizzes and module-wise progress.</p>
          <div className="grid">
            <div className="card"><h3>Overall Learning</h3><p style={{ fontSize: 36, fontWeight: 900 }}>{overall}%</p><div className="progress"><div style={{ width: overall + '%' }} /></div></div>
            <div className="card"><h3>Quiz Attempts</h3><p style={{ fontSize: 36, fontWeight: 900 }}>{(member.attempts || []).length}</p><p className="muted">Practice Quizzes + Grand Tests</p></div>
            <div className="card"><h3>FlashCards Viewed</h3><p style={{ fontSize: 36, fontWeight: 900 }}>{Object.values(member.flashViewed || {}).reduce((s, v) => s + v, 0)}</p><p className="muted">Across all modules</p></div>
            <div className="card"><h3>Resources Viewed</h3><p style={{ fontSize: 36, fontWeight: 900 }}>{(member.resourcesViewed || []).length}</p><p className="muted">MindMaps, CheatSheets, Summaries, PPTs</p></div>
          </div>
          <h2 className="section-title">My Modules</h2>
          <div className="grid">
            {MODULES.map(mod => (
              <div className="card" key={mod.id}>
                <span className="module-no">Module {mod.id}</span>
                <h3>{mod.name}</h3>
                <div className="progress"><div style={{ width: moduleProgress(member, mod.id) + '%' }} /></div>
                <p className="muted">{moduleProgress(member, mod.id)}% completed</p>
                <button className="btn indigo" onClick={() => openModule(mod)}>Continue Learning</button>
              </div>
            ))}
          </div>
          <h2 className="section-title">Recent Activity</h2>
          <div className="card">{activities.filter(a => a.mobile === member.mobile).slice(0, 10).map((a, i) => <p key={i}><strong>{a.action}</strong> - {a.details}</p>)}</div>
        </>)}

        {member && view === 'module' && (<>
          <button className="btn" onClick={() => setView('dashboard')}>Back to Dashboard</button>
          <h1>Module {selectedModule.id}: {selectedModule.name}</h1>
          <div className="progress"><div style={{ width: moduleProgress(member, selectedModule.id) + '%' }} /></div>
          <p className="muted">{moduleProgress(member, selectedModule.id)}% completed</p>
          <div className="tabs">{['MindMap', 'FlashCards', 'CheatSheets', 'Summary', 'PPTs', 'Practice Quizzes', 'Grand Test'].map(t => <button key={t} className={'tab' + (activeTab === t ? ' active' : '')} onClick={() => chooseTab(t)}>{t}</button>)}</div>

          {activeTab === 'MindMap' && <div className="card mindmap"><div className="mind-center">Module {selectedModule.id}<br />{selectedModule.name}</div><div className="grid">{selectedModule.topics.map(t => <div className="branch" key={t}>{t}</div>)}</div></div>}

          {activeTab === 'FlashCards' && (<div>
            <div className="flash" onClick={() => {
              if (!flipped) updateMember(member.mobile, m => ({ ...m, flashViewed: { ...(m.flashViewed || {}), [selectedModule.id]: Math.max((m.flashViewed || {})[selectedModule.id] || 0, flashIdx + 1) } }))
              setFlipped(!flipped)
            }}>
              <span className="module-no">FlashCard {flashIdx + 1} / {selectedModule.topics.length}</span>
              <h2>{flipped ? 'Key Idea' : selectedModule.topics[flashIdx]}</h2>
              <p className="muted">{flipped ? 'Understand, apply and reflect on ' + selectedModule.topics[flashIdx] + ' in technical teaching. This is an important concept for Module ' + selectedModule.id + ' final exam.' : 'Tap card to flip and see the key idea.'}</p>
            </div>
            <div className="row" style={{ marginTop: 14 }}>
              <button className="btn" onClick={() => { setFlashIdx((flashIdx + selectedModule.topics.length - 1) % selectedModule.topics.length); setFlipped(false) }}>Previous</button>
              <button className="btn indigo" onClick={() => { setFlashIdx((flashIdx + 1) % selectedModule.topics.length); setFlipped(false) }}>Next FlashCard</button>
            </div>
          </div>)}

          {activeTab === 'CheatSheets' && <div className="card"><h3>CheatSheet - Module {selectedModule.id}</h3>{(resources[selectedModule.id]?.cheatsheet ? resources[selectedModule.id].cheatsheet.split('\n') : selectedModule.topics.map(t => t + ': remember definition, purpose, application and one example.')).map((line, i) => <p key={i}>- {line}</p>)}</div>}
          {activeTab === 'Summary' && <div className="card"><h3>Summary - Module {selectedModule.id}</h3>{(resources[selectedModule.id]?.summary ? resources[selectedModule.id].summary.split('\n') : ['This module covers ' + selectedModule.topics.join(', ') + '.', 'Focus on concepts, applications in technical teaching, and previous exam style MCQs.', 'Revise with FlashCards and CheatSheet, then attempt Practice Quizzes and the Grand Test.']).map((line, i) => <p key={i}>{line}</p>)}</div>}
          {activeTab === 'PPTs' && <div className="grid">{selectedModule.topics.map((t, i) => <div className="card" key={t}><span className="module-no">Slide {i + 1}</span><h3>{t}</h3><p className="muted">Key points, examples and exam-focused notes on {t}.</p></div>)}</div>}

          {activeTab === 'Practice Quizzes' && <div className="grid">
            {[1, 2, 3, 4, 5].map(n => {
              const key = selectedModule.id + '-quiz' + n
              const unlocked = n === 1 || (member.unlocked || {})[key]
              const best = Math.max(0, ...(member.attempts || []).filter(a => a.moduleId === selectedModule.id && a.type === 'quiz' && a.quizNo === n).map(a => a.score))
              return <div className="card" key={n}><span className="module-no">20Qs</span><h3>Practice Quiz {n}</h3><p className="muted">{n === 1 ? 'Free' : unlocked ? 'Unlocked' : 'Locked'}{best ? ' - Best score: ' + best + '/20' : ''}</p><button className="btn indigo" onClick={() => requestQuiz(selectedModule, n)}>{unlocked ? 'Start Quiz' : 'Unlock Quiz'}</button></div>
            })}
          </div>}

          {activeTab === 'Grand Test' && <div className="card"><span className="module-no">100Qs</span><h3>Grand Test - Module {selectedModule.id}</h3><p className="muted">Full module test like the final exam pattern. {(member.unlocked || {})[selectedModule.id + '-grand'] ? 'Unlocked' : 'Locked'}</p><button className="btn primary" onClick={() => requestGrand(selectedModule)}>{(member.unlocked || {})[selectedModule.id + '-grand'] ? 'Start Grand Test' : 'Unlock Grand Test'}</button></div>}
        </>)}

        {member && view === 'quiz' && quiz && (<>
          <button className="btn" onClick={() => setView('module')}>Back to Module</button>
          <h1>Module {quiz.moduleId} - {quiz.type === 'grand' ? 'Grand Test (100Qs)' : 'Practice Quiz ' + quiz.quizNo + ' (20Qs)'}</h1>
          {quiz.submitted && <div className="success" style={{ fontSize: 20 }}>Your Score: {quiz.score} / {quiz.questions.length}</div>}
          {quiz.questions.map((q, i) => (
            <div className="card" key={i} style={{ marginTop: 16 }}>
              <h3>{q.q}</h3>
              {q.options.map((opt, oi) => {
                let cls = 'quiz-option'
                if (quiz.answers[i] === oi) cls += ' selected'
                if (quiz.submitted && oi === q.answer) cls += ' correct'
                if (quiz.submitted && quiz.answers[i] === oi && oi !== q.answer) cls += ' wrong'
                return <button key={oi} className={cls} onClick={() => { if (!quiz.submitted) setQuiz({ ...quiz, answers: { ...quiz.answers, [i]: oi } }) }}>{['A', 'B', 'C', 'D'][oi]}. {opt}</button>
              })}
              {quiz.submitted && q.explanation && <p className="muted">{q.explanation}</p>}
            </div>
          ))}
          {!quiz.submitted
            ? <button className="btn primary" style={{ marginTop: 22, fontSize: 18 }} onClick={submitQuiz}>Submit Test</button>
            : <button className="btn indigo" style={{ marginTop: 22 }} onClick={() => setView('dashboard')}>Go to Dashboard</button>}
        </>)}

        {member && view === 'profile' && (<>
          <h1>My Profile</h1>
          <div className="card" style={{ maxWidth: 640 }}>
            <p className="muted">Mobile: <strong>{member.mobile}</strong>{member.email ? ' - ' + member.email : ''}</p>
            {[['name', 'Name'], ['dept', 'Department / Branch'], ['college', 'College'], ['city', 'City'], ['state', 'State'], ['exp', 'Teaching Experience']].map(([key, label]) => (
              <div key={key}><label>{label}</label><input value={profileForm[key] || ''} onChange={e => setProfileForm({ ...profileForm, [key]: e.target.value })} /></div>
            ))}
            <button className="btn primary" style={{ marginTop: 20 }} onClick={saveProfile}>Save Profile</button>
          </div>
          <div className="card" style={{ maxWidth: 640, marginTop: 18 }}>
            <h3>Change PIN</h3>
            <label>Current PIN</label><input type="password" inputMode="numeric" maxLength="4" value={pinForm.current} onChange={e => setPinForm({ ...pinForm, current: e.target.value.replace(/\D/g, '') })} />
            <label>New 4-digit PIN</label><input type="password" inputMode="numeric" maxLength="4" value={pinForm.next} onChange={e => setPinForm({ ...pinForm, next: e.target.value.replace(/\D/g, '') })} />
            <label>Confirm New PIN</label><input type="password" inputMode="numeric" maxLength="4" value={pinForm.confirm} onChange={e => setPinForm({ ...pinForm, confirm: e.target.value.replace(/\D/g, '') })} />
            {error && <div className="error">{error}</div>}
            <button className="btn indigo" style={{ marginTop: 18 }} onClick={changePin}>Change PIN</button>
          </div>
        </>)}
      </main>

      <footer className="footer">Pro-NITTT - For Technical Teachers - Learn Quickly and Easily, Freely and On the Go</footer>
      {authModal}
      {paymentModal}
    </div>
  )
}
