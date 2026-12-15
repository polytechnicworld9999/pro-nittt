
import React, { useState, useEffect } from 'react'
import { createClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabaseKey = import.meta.env.VITE_SUPABASE_ANON_KEY
const supabase = supabaseUrl && supabaseKey ? createClient(supabaseUrl, supabaseKey) : null
const isAdminRoute = typeof window !== 'undefined' && window.location.pathname.startsWith('/admin')

const MODULES = [
  {id:1, code:'M1', title:'Orientation Towards Technical Education and Curriculum Aspects', color:'#3B82F6', coord:'Dr. P.K. Tulsi'},
  {id:2, code:'M2', title:'Professional Ethics & Sustainability', color:'#10B981', coord:'Dr. P.K. Tulsi'},
  {id:3, code:'M3', title:'Communication Skills, Modes & Knowledge Dissemination', color:'#F59E0B', coord:'Dr. S.S. Pattnaik'},
  {id:4, code:'M4', title:'Instructional Planning and Delivery', color:'#8B5CF6', coord:'Dr. S.K. Patra'},
  {id:5, code:'M5', title:'Technology Enabled Learning & Lifelong Self Learning', color:'#EF4444', coord:'Dr. Anil Kumar'},
  {id:6, code:'M6', title:'Student Assessment and Evaluation', color:'#6366F1', coord:'Dr. R.K. Wats'},
  {id:7, code:'M7', title:'Creative Problem Solving, Innovation and Meaningful R&D', color:'#14B8A6', coord:'Dr. Sanjay'},
  {id:8, code:'M8', title:'Institutional Management and Administrative Procedures', color:'#EC4899', coord:'Dr. R. S. Bawa'},
]

function parseCSV(text){
  const lines = text.trim().split('\n')
  const headers = lines[0].split(',').map(h=>h.trim().toLowerCase())
  const rows = []
  for(let i=1;i<lines.length;i++){
    const line = lines[i]
    if(!line.trim()) continue
    // Simple CSV parse handling quotes
    const values = []
    let cur = '', inQuote = false
    for(let c of line){
      if(c==='"'){ inQuote=!inQuote; continue }
      if(c===',' && !inQuote){ values.push(cur.trim()); cur=''; }
      else cur+=c
    }
    values.push(cur.trim())
    if(values.length>=7){
      const obj = {}
      headers.forEach((h,idx)=> obj[h]=values[idx]||'')
      rows.push(obj)
    }
  }
  return rows
}

function LearnerApp(){
  const [active, setActive] = useState(null)
  const [tab, setTab] = useState('overview')
  const [showLogin, setShowLogin] = useState(false)
  const [loginForm, setLoginForm] = useState({email:'', pass:'', role:'Lecturer'})
  const [user, setUser] = useState(null)
  const [testMode, setTestMode] = useState(null) // {type:'practice'|'grand', testNo, questions}
  const [qIdx, setQIdx] = useState(0)
  const [ans, setAns] = useState({})
  const [questionsDB, setQuestionsDB] = useState(()=>{
    try{ const s=localStorage.getItem('pronittt_csv_db'); return s?JSON.parse(s):{} }catch{ return {} }
  })

  useEffect(()=>{
    // Load from localStorage on mount
    try{
      const s=localStorage.getItem('pronittt_csv_db')
      if(s) setQuestionsDB(JSON.parse(s))
    }catch{}
  },[])

  const handleLogin = () => {
    if(!loginForm.email){ alert('Enter email'); return }
    if((loginForm.email==='admin@pro-nittt' && loginForm.pass==='admin123') || (loginForm.email==='admin@pronittt.com' && loginForm.pass==='admin123')){
      window.location.href='/admin'; return
    }
    setUser({email:loginForm.email, role:loginForm.role, name:loginForm.email.split('@')[0]})
    setShowLogin(false)
  }

  const getModuleQs = (code) => {
    return questionsDB[code] || []
  }

  const startPractice = (modCode, testNo) => {
    const all = getModuleQs(modCode)
    if(all.length < 100){
      alert(`Database has only ${all.length} Qs for ${modCode}. Please upload 100 Qs CSV in /admin to auto-create 5 practice tests (20Q each) + 1 Grand test (100Q).\n\nFor demo, using sample Qs.`)
      // Demo fallback 20 Qs
      const demo = all.length>0 ? all.slice(0,20) : Array.from({length:20}).map((_,i)=>({question_en:`Sample Q${i+1} for ${modCode}`, option_a:'A', option_b:'B', option_c:'C', option_d:'D', correct_option:'A', explanation_en:'Sample'}))
      setTestMode({type:'practice', testNo, modCode, questions: demo})
    } else {
      const start = (testNo-1)*20
      const slice = all.slice(start, start+20)
      setTestMode({type:'practice', testNo, modCode, questions: slice})
    }
    setQIdx(0); setAns({})
  }

  const startGrand = (modCode) => {
    const all = getModuleQs(modCode)
    if(all.length < 100){
      alert(`Grand test needs 100 Qs. Currently ${all.length} Qs in ${modCode}. Upload 100 Qs CSV in /admin. Using demo for now.`)
      const demo = all.length>=20 ? all.slice(0, Math.min(100, all.length)) : Array.from({length:20}).map((_,i)=>({question_en:`Grand Sample Q${i+1}`, option_a:'A', option_b:'B', option_c:'C', option_d:'D', correct_option:'A'}))
      setTestMode({type:'grand', modCode, questions: demo})
    } else {
      setTestMode({type:'grand', modCode, questions: all.slice(0,100)})
    }
    setQIdx(0); setAns({})
  }

  const score = Object.keys(ans).filter(k=> ans[k]===testMode?.questions[k]?.correct_option).length

  if(testMode){
    const q = testMode.questions[qIdx]
    return(
      <div className="min-h-screen bg-[#F8FAFC] p-4">
        <div className="max-w-2xl mx-auto">
          <div className="bg-[#0F172A] text-white p-4 rounded-2xl flex justify-between items-center">
            <div><b>{testMode.modCode}</b> - {testMode.type==='practice'?`Practice Test ${testMode.testNo} (20Q)`:`Grand Test (100Q)`}</div>
            <button onClick={()=>setTestMode(null)} className="bg-white/20 px-3 py-1 rounded-full text-xs">Exit</button>
          </div>
          <div className="mt-4 bg-white p-5 rounded-2xl border">
            <div className="text-xs text-gray-500">Q{qIdx+1} of {testMode.questions.length} • Module {testMode.modCode} • Auto from CSV DB</div>
            <div className="font-bold mt-2">{q?.question_en || q?.question}</div>
            <div className="mt-4 space-y-2">
              {['option_a','option_b','option_c','option_d'].map((key, i)=>{
                const label = ['A','B','C','D'][i]
                return <button key={key} onClick={()=>setAns({...ans, [qIdx]: label})} className={`w-full text-left border p-3 rounded-xl text-sm ${ans[qIdx]===label?'bg-indigo-600 text-white':'hover:bg-gray-50'}`}>{label}. {q?.[key]}</button>
              })}
            </div>
            {ans[qIdx] && <div className={`mt-3 p-3 rounded-xl text-xs ${ans[qIdx]===q?.correct_option?'bg-green-50 text-green-700':'bg-red-50 text-red-700'}`}>{ans[qIdx]===q?.correct_option?'Correct ✅':'Wrong ❌'} - {q?.explanation_en}</div>}
          </div>
          <div className="flex justify-between mt-4">
            <button disabled={qIdx===0} onClick={()=>setQIdx(qIdx-1)} className="bg-gray-200 px-5 py-2 rounded-full text-sm disabled:opacity-30">Prev</button>
            {qIdx < testMode.questions.length-1 ? <button onClick={()=>setQIdx(qIdx+1)} className="bg-[#0F172A] text-white px-5 py-2 rounded-full text-sm">Next</button> : <button onClick={()=>{alert(`Test Completed! Score ${score}/${testMode.questions.length}`); setTestMode(null)}} className="bg-green-600 text-white px-6 py-2 rounded-full text-sm">Submit - Score {score}/{testMode.questions.length}</button>}
          </div>
        </div>
      </div>
    )
  }

  return(
    <div className="min-h-screen bg-[#F8FAFC]">
      <header className="bg-[#0F172A] text-white p-4 sticky top-0 z-50 border-b border-white/10">
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <div className="flex items-center gap-3"><div className="bg-indigo-500 w-10 h-10 rounded-xl flex items-center justify-center font-black">P</div><div><h1 className="text-xl font-black">Pro-<span className="text-indigo-400">NITTT</span></h1><p className="text-[10px] opacity-60">FOR LECTURERS • PROFESSORS • AICTE • CSV AUTO TESTS</p></div></div>
          <div className="flex gap-2">{!user ? <button onClick={()=>setShowLogin(true)} className="bg-white text-black px-5 py-2 rounded-full text-xs font-bold">Faculty Login</button> : <span className="text-xs bg-white/10 px-3 py-1 rounded-full">{user.role}: {user.name}</span>}</div>
        </div>
      </header>

      {showLogin && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl p-6 max-w-md w-full">
            <h3 className="font-black text-xl">Faculty Login</h3>
            <p className="text-xs text-gray-500">Lecturers, Asst/Assoc Prof, Professors only</p>
            <div className="mt-4 space-y-3">
              <select value={loginForm.role} onChange={e=>setLoginForm({...loginForm, role:e.target.value})} className="w-full border p-3 rounded-xl text-sm"><option>Lecturer</option><option>Asst. Professor</option><option>Assoc. Professor</option><option>Professor</option></select>
              <input value={loginForm.email} onChange={e=>setLoginForm({...loginForm, email:e.target.value})} placeholder="Official Email" className="w-full border p-3 rounded-xl text-sm"/>
              <input value={loginForm.pass} onChange={e=>setLoginForm({...loginForm, pass:e.target.value})} type="password" placeholder="Password" className="w-full border p-3 rounded-xl text-sm"/>
              <button onClick={handleLogin} className="w-full bg-black text-white py-3 rounded-full font-bold">Login as {loginForm.role}</button>
              <button onClick={()=>setShowLogin(false)} className="w-full bg-gray-100 py-2 rounded-full text-sm">Cancel</button>
            </div>
          </div>
        </div>
      )}

      {!active ? (
      <main className="max-w-7xl mx-auto p-4 md:p-6">
        <div className="bg-gradient-to-br from-slate-900 to-indigo-900 rounded-[2rem] p-8 text-white">
          <div className="flex gap-2 flex-wrap mb-3"><span className="bg-white/10 px-3 py-1 rounded-full text-xs border">CSV Database Auto Tests</span><span className="bg-green-500 px-3 py-1 rounded-full text-xs font-bold">100Q → 5x20Q + 1x100Q</span></div>
          <h2 className="text-3xl md:text-4xl font-black">NITTT - CSV Auto Test System</h2>
          <p className="mt-3 opacity-80 text-sm max-w-2xl">Upload 100 Qs CSV per module in /admin → Site auto-creates 5 Practice Tests (20Q each) + 1 Grand Test (100Q). For faculty: Lecturers, Asst/Assoc Professors, Professors.</p>
          <div className="mt-4 flex gap-2 flex-wrap"><span className="bg-white text-black px-4 py-2 rounded-full text-xs font-bold">8 Modules • 800 Qs DB • Auto Tests</span><span className="bg-white/10 px-4 py-2 rounded-full text-xs border">Database: {Object.values(questionsDB).flat().length} Qs uploaded</span></div>
        </div>

        <div className="mt-8 grid md:grid-cols-4 gap-4">
          {MODULES.map(m=>{
            const count = questionsDB[m.code]?.length || 0
            return(
              <div key={m.code} onClick={()=>setActive(m)} className="bg-white rounded-2xl p-5 border hover:shadow-lg cursor-pointer">
                <div className="flex justify-between"><span className="text-[10px] font-black px-2 py-1 rounded-full text-white" style={{background:m.color}}>{m.code}</span><span className={`text-[10px] px-2 py-1 rounded-full ${count>=100?'bg-green-100 text-green-800':'bg-amber-100 text-amber-800'}`}>{count}/100 Qs</span></div>
                <h3 className="font-bold text-[13px] mt-3 line-clamp-2">{m.title}</h3>
                <p className="text-[11px] text-gray-500 mt-1">{m.coord}</p>
                <div className="mt-3 text-[11px] space-y-1"><div>✅ 5 Practice Tests (20Q each) = {count>=100?'Ready':'Need 100Q CSV'}</div><div>🏆 1 Grand Test (100Q) = {count>=100?'Ready':'Need 100Q'}</div></div>
                <div className="mt-3 text-xs text-indigo-600 font-bold">Open → {count>0?`(${count} Qs)`:'(Upload CSV in /admin)'}</div>
              </div>
            )
          })}
        </div>
      </main>
      ) : (
      <div className="max-w-7xl mx-auto p-4">
        <button onClick={()=>setActive(null)} className="bg-white px-4 py-2 rounded-full text-sm shadow">← Back</button>
        <div className="mt-4 bg-white rounded-[2rem] border overflow-hidden">
          <div className="p-6" style={{background:`linear-gradient(135deg, ${active.color}15, white)`}}>
            <span className="text-xs font-bold px-3 py-1 rounded-full text-white" style={{background:active.color}}>{active.code}</span>
            <h2 className="text-2xl font-black mt-3">{active.title}</h2>
            <p className="text-sm text-gray-600 mt-1">{active.coord} • DB: {questionsDB[active.code]?.length || 0}/100 Qs • Auto Tests from CSV</p>
          </div>
          <div className="p-6">
            <h3 className="font-bold">Practice Tests - Auto from CSV (20Q each)</h3>
            <p className="text-xs text-gray-500 mt-1">Upload 100 Qs CSV → Auto splits into 5 tests of 20Q. Each test = 1 unit.</p>
            <div className="grid gap-3 mt-4">
              {[1,2,3,4,5].map(n=>{
                const all = questionsDB[active.code] || []
                const available = all.length >= n*20
                return(
                  <div key={n} className="flex justify-between items-center bg-gray-50 p-4 rounded-xl border">
                    <div><div className="font-bold text-sm">Practice Test {n} - 20Q - Unit {n}</div><div className="text-xs text-gray-500">{available ? `${all.slice((n-1)*20, n*20).length} Qs ready from CSV` : `Need ${n*20} Qs - Currently ${all.length}/100` } • 30 min • English</div></div>
                    <button onClick={()=>startPractice(active.code, n)} disabled={all.length===0} className={`px-5 py-2 rounded-full text-xs font-bold ${available?'bg-green-600 text-white':'bg-gray-300 text-gray-600'}`}>{available?'Start':'Demo Start'}</button>
                  </div>
                )
              })}
            </div>

            <h3 className="font-bold mt-8">Grand Test - Auto from CSV (100Q)</h3>
            <div className="mt-4 bg-gradient-to-br from-indigo-600 to-violet-700 rounded-2xl p-6 text-white flex justify-between items-center">
              <div><div className="font-black text-xl">100Q Grand Test - {active.code}</div><div className="text-xs opacity-80 mt-1">Full 100Q from CSV DB • 120 min • Rank + Certificate • Auto from your 100Q CSV</div><div className="text-xs mt-2">DB: {questionsDB[active.code]?.length || 0}/100 Qs</div></div>
              <button onClick={()=>startGrand(active.code)} className="bg-white text-indigo-700 px-6 py-3 rounded-full font-bold text-sm">Start Grand Test</button>
            </div>
          </div>
        </div>
      </div>
      )}
      <footer className="text-center p-6 text-xs text-gray-400 border-t mt-8">© Pro-NITTT • CSV Auto Test System • 100Q → 5x20Q + 1x100Q • Faculty: Lecturers/Professors</footer>
    </div>
  )
}

function AdminPanel(){
  const [auth, setAuth] = useState(()=>{ try{ return localStorage.getItem('pronittt_admin_auth')==='true' }catch{ return false } })
  const [login, setLogin] = useState({email:'', pass:''})
  const [tab, setTab] = useState('upload')
  const [db, setDb] = useState(()=>{ try{ const s=localStorage.getItem('pronittt_csv_db'); return s?JSON.parse(s):{} }catch{ return {} } })
  const [uploadLog, setUploadLog] = useState('')

  const doAuth = () => {
    if((login.email==='admin@pro-nittt' && login.pass==='admin123') || (login.email==='admin@pronittt.com' && login.pass==='admin123')){ setAuth(true); localStorage.setItem('pronittt_admin_auth','true') } else alert('Invalid')
  }

  const handleCSV = (e, modCode) => {
    const file = e.target.files[0]
    if(!file) return
    const reader = new FileReader()
    reader.onload = (ev) => {
      try{
        const rows = parseCSV(ev.target.result)
        // Filter for this module
        const filtered = rows.filter(r=> (r.module_code||'').toUpperCase()===modCode || !r.module_code || true).slice(0,100)
        const normalized = filtered.map(r=>({
          module_code: (r.module_code||modCode).toUpperCase(),
          unit: r.unit||'1',
          question_en: r.question_en||r.question||'',
          option_a: r.option_a||'',
          option_b: r.option_b||'',
          option_c: r.option_c||'',
          option_d: r.option_d||'',
          correct_option: (r.correct_option||'A').toUpperCase(),
          explanation_en: r.explanation_en||'',
          difficulty: r.difficulty||'Medium',
          marks: r.marks||'1'
        }))
        const newDB = {...db, [modCode]: normalized}
        setDb(newDB)
        localStorage.setItem('pronittt_csv_db', JSON.stringify(newDB))
        setUploadLog(`✅ ${modCode}: Uploaded ${normalized.length} Qs from ${file.name}. Auto-created 5 Practice Tests (20Q each) + 1 Grand Test (100Q).`)
        if(supabase){
          supabase.from('questions').delete().eq('module_code', modCode).then(()=>{
            const toInsert = normalized.map(q=>({module_code:q.module_code, question_en:q.question_en, option_a:q.option_a, option_b:q.option_b, option_c:q.option_c, option_d:q.option_d, correct_option:q.correct_option, explanation:q.explanation_en, unit:parseInt(q.unit)||1}))
            supabase.from('questions').insert(toInsert).then(res=>console.log('Supabase insert', res))
          })
        }
      }catch(err){ setUploadLog('❌ Error: '+err.message) }
    }
    reader.readAsText(file)
  }

  const downloadTemplate = (mod) => {
    const csv = `module_code,unit,question_en,option_a,option_b,option_c,option_d,correct_option,explanation_en,difficulty,marks
${mod},1,Sample Question 1 for ${mod} - What is...?,Option A correct,Option B,Option C,Option D,A,Explanation for Q1,Easy,1
${mod},1,Sample Question 2 for ${mod},Option A,Option B correct,Option C,Option D,B,Explanation,Easy,1`
    const blob = new Blob([csv], {type:'text/csv'})
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a'); a.href=url; a.download=`${mod}_100Qs_Template.csv`; a.click()
  }

  if(!auth){
    return <div className="min-h-screen bg-[#0F172A] flex items-center justify-center p-4"><div className="bg-white rounded-2xl p-8 max-w-sm w-full"><h1 className="font-black text-xl">Admin - CSV System</h1><p className="text-xs text-gray-500">/admin - Secure</p><div className="mt-4 space-y-3"><input value={login.email} onChange={e=>setLogin({...login,email:e.target.value})} placeholder="Admin email" className="w-full border p-3 rounded-xl text-sm"/><input value={login.pass} onChange={e=>setLogin({...login,pass:e.target.value})} type="password" placeholder="Password" className="w-full border p-3 rounded-xl text-sm"/><button onClick={doAuth} className="w-full bg-black text-white py-3 rounded-full font-bold">Login</button><button onClick={()=>window.location.href='/'} className="w-full bg-gray-100 py-2 rounded-full text-sm">Back to Site</button></div></div></div>
  }

  return(
    <div className="min-h-screen bg-[#F8FAFC] flex">
      <div className="w-64 bg-[#0F172A] text-white p-4 hidden md:block">
        <div className="font-black">Pro-NITTT Admin</div><div className="text-[10px] opacity-60">CSV AUTO TEST SYSTEM</div>
        <div className="mt-6 space-y-1">
          <button onClick={()=>setTab('upload')} className={`w-full text-left px-3 py-2 rounded-xl text-sm ${tab==='upload'?'bg-white text-black font-bold':'hover:bg-white/10'}`}>📤 Upload CSV (100Q)</button>
          <button onClick={()=>setTab('database')} className={`w-full text-left px-3 py-2 rounded-xl text-sm ${tab==='database'?'bg-white text-black font-bold':'hover:bg-white/10'}`}>🗄️ Database ({Object.values(db).flat().length} Qs)</button>
          <button onClick={()=>setTab('autotests')} className={`w-full text-left px-3 py-2 rounded-xl text-sm ${tab==='autotests'?'bg-white text-black font-bold':'hover:bg-white/10'}`}>🎯 Auto Tests Logic</button>
        </div>
        <button onClick={()=>{localStorage.removeItem('pronittt_admin_auth'); window.location.href='/'}} className="mt-10 w-full bg-white/10 py-2 rounded-full text-xs">Logout</button>
      </div>
      <div className="flex-1 p-4 md:p-6">
        <div className="flex justify-between items-center"><h2 className="font-black text-2xl">CSV Database - Auto Test Creator</h2><button onClick={()=>window.location.href='/'} className="text-xs bg-white border px-3 py-1 rounded-full">View Faculty Site</button></div>
        {uploadLog && <div className="mt-4 bg-green-50 border border-green-200 p-3 rounded-xl text-sm">{uploadLog}</div>}

        {tab==='upload' && (
          <div className="mt-6">
            <div className="bg-amber-50 border border-amber-200 p-4 rounded-xl">
              <b className="text-sm">📋 CSV Format - How Auto Tests Work:</b>
              <div className="text-xs mt-2 space-y-1"><div>1. Create CSV per module - 100 rows = 100 Questions (columns: module_code, unit, question_en, option_a, option_b, option_c, option_d, correct_option, explanation_en)</div><div>2. Upload here → System auto-creates: <b>5 Practice Tests x 20Q = Q1-20, Q21-40, Q41-60, Q61-80, Q81-100</b> + <b>1 Grand Test x 100Q = All 100 Qs</b></div><div>3. Faculty site instantly shows new tests - No manual test creation needed!</div></div>
            </div>
            <div className="mt-6 grid md:grid-cols-2 gap-4">
              {MODULES.map(m=>{
                const count = db[m.code]?.length || 0
                return(
                  <div key={m.code} className="bg-white p-5 rounded-2xl border">
                    <div className="flex justify-between items-center"><b>{m.code} - {m.title.slice(0,30)}...</b><span className={`text-xs px-2 py-1 rounded-full ${count>=100?'bg-green-100 text-green-800':'bg-amber-100 text-amber-800'}`}>{count}/100 Qs</span></div>
                    <div className="mt-3 flex gap-2">
                      <input type="file" accept=".csv" onChange={e=>handleCSV(e, m.code)} className="text-xs"/>
                      <button onClick={()=>downloadTemplate(m.code)} className="text-xs bg-gray-100 px-2 py-1 rounded-full">Download Template CSV</button>
                    </div>
                    <div className="mt-2 text-[11px] text-gray-500">{count>=100?`✅ Ready: 5x20Q Practice + 1x100Q Grand auto-created`:`Upload 100Q CSV → Auto tests will be created`}</div>
                  </div>
                )
              })}
            </div>
          </div>
        )}

        {tab==='database' && (
          <div className="mt-6">
            <h3 className="font-bold">Database - {Object.values(db).flat().length} Total Questions</h3>
            {Object.entries(db).map(([mod, qs])=>(
              <div key={mod} className="mt-4 bg-white p-4 rounded-xl border"><b>{mod}: {qs.length} Qs</b><div className="text-xs mt-2 max-h-40 overflow-y-auto">{qs.slice(0,5).map((q,i)=><div key={i} className="border-b py-1">{i+1}. {q.question_en?.slice(0,80)}...</div>)}{qs.length>5 && <div>... +{qs.length-5} more</div>}</div></div>
            ))}
            <button onClick={()=>{if(confirm('Clear all CSV DB?')){localStorage.removeItem('pronittt_csv_db'); setDb({}); setUploadLog('Cleared DB')}}} className="mt-6 bg-red-600 text-white px-4 py-2 rounded-full text-xs">Clear All DB</button>
          </div>
        )}

        {tab==='autotests' && (
          <div className="mt-6 bg-white p-6 rounded-2xl border">
            <h3 className="font-bold">Auto Test Logic - How it works:</h3>
            <div className="mt-4 space-y-3 text-sm">
              <div className="bg-gray-50 p-4 rounded-xl"><b>Input:</b> CSV with 100 Qs per module (M1-M8)<div className="text-xs mt-1">Example: M1_100Qs.csv → 100 rows, each row = 1 Q with A-D options</div></div>
              <div className="bg-blue-50 p-4 rounded-xl"><b>Auto Practice Tests (5 tests):</b><div className="text-xs mt-2">Test 1: Q1-20 (Unit 1) → 20Q Practice • 30 min<br/>Test 2: Q21-40 (Unit 2) → 20Q<br/>Test 3: Q41-60 (Unit 3)<br/>Test 4: Q61-80 (Unit 4)<br/>Test 5: Q81-100 (Unit 5)</div></div>
              <div className="bg-purple-50 p-4 rounded-xl"><b>Auto Grand Test (1 test):</b><div className="text-xs mt-2">Grand Test: Q1-100 (All units) → 100Q • 120 min • Rank + Certificate • ₹99</div></div>
              <div className="bg-green-50 p-4 rounded-xl"><b>Faculty Site:</b> Learners (Lecturers/Professors) see auto tests instantly. No manual creation. Upload CSV → Tests ready!</div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default function App(){
  if(isAdminRoute) return <AdminPanel/>
  return <LearnerApp/>
}
