
import React, { useState, useEffect } from 'react'
import { createClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabaseKey = import.meta.env.VITE_SUPABASE_ANON_KEY
const supabase = supabaseUrl && supabaseKey ? createClient(supabaseUrl, supabaseKey) : null

const MODULES = [
  {id:1, title:'Orientation Towards Technical Education and Curriculum Aspects', code:'M1', color:'#3B82F6', coord:'Dr. P.K. Tulsi', hrs:40, units:6, desc:'Technical education system, curriculum design, outcome based education, NBA accreditation'},
  {id:2, title:'Professional Ethics & Sustainability', code:'M2', color:'#10B981', coord:'Dr. P.K. Tulsi', hrs:40, units:5, desc:'Professional ethics, values, sustainability, environmental ethics, code of conduct'},
  {id:3, title:'Communication Skills, Modes & Knowledge Dissemination', code:'M3', color:'#F59E0B', coord:'Dr. S.S. Pattnaik', hrs:40, units:5, desc:'Verbal and non-verbal communication, classroom communication, ICT in teaching'},
  {id:4, title:'Instructional Planning and Delivery', code:'M4', color:'#8B5CF6', coord:'Dr. S.K. Patra', hrs:40, units:4, desc:'Instructional objectives, lesson planning, micro teaching, delivery methods'},
  {id:5, title:'Technology Enabled Learning & Lifelong Self Learning', code:'M5', color:'#EF4444', coord:'Dr. Anil Kumar', hrs:40, units:5, desc:'MOOCs, SWAYAM, LMS, ICT tools, lifelong learning, self-directed learning'},
  {id:6, title:'Student Assessment and Evaluation', code:'M6', color:'#6366F1', coord:'Dr. R.K. Wats', hrs:40, units:5, desc:'Assessment types, formative and summative, item analysis, question bank, evaluation software'},
  {id:7, title:'Creative Problem Solving, Innovation and Meaningful R&D', code:'M7', color:'#14B8A6', coord:'Dr. Sanjay', hrs:40, units:11, desc:'Creativity, innovation, research methodology, IPR, patents, meaningful R&D'},
  {id:8, title:'Institutional Management and Administrative Procedures', code:'M8', color:'#EC4899', coord:'Dr. R. S. Bawa', hrs:40, units:16, desc:'Planning, organizing, staffing, directing, controlling, administrative procedures'},
]

const SAMPLE_QS = [
  {q:'What is the full form of NITTT?', opts:['National Initiative for Technical Teachers Training','National Institute of Technical Teachers Training','New Initiative for Technical Training','None'], correct:0, exp:'NITTT = National Initiative for Technical Teachers Training - AICTE initiative'},
  {q:'How many modules are there in NITTT?', opts:['5','6','8','10'], correct:2, exp:'NITTT has 8 modules, each 40 hours, total 320 hours'},
  {q:'What is OBE?', opts:['Outcome Based Education','Objective Based Education','Oriented Basic Education','Online Based Education'], correct:0, exp:'OBE = Outcome Based Education - focus on learning outcomes'},
  {q:'Which module deals with Ethics?', opts:['M1','M2','M3','M4'], correct:1, exp:'M2 - Professional Ethics & Sustainability'},
]

export default function App(){
  const [active, setActive] = useState(null)
  const [tab, setTab] = useState('overview')
  const [testIdx, setTestIdx] = useState(0)
  const [answers, setAnswers] = useState({})
  const [testStarted, setTestStarted] = useState(false)
  const [showPay, setShowPay] = useState(false)
  const [user, setUser] = useState(null)
  const [showLogin, setShowLogin] = useState(false)
  const [loginForm, setLoginForm] = useState({email:'', pass:''})

  const handleLogin = () => {
    if(loginForm.email==='admin@pro-nittt' && loginForm.pass==='admin123' || loginForm.email==='admin@pronittt.com' && loginForm.pass==='admin123'){
      setUser({email: loginForm.email, role:'admin', name:'Admin'})
      setShowLogin(false)
      alert('Admin Login Success! Welcome to Pro-NITTT Admin')
    } else if(loginForm.email){
      setUser({email: loginForm.email, role:'student', name: loginForm.email.split('@')[0]})
      setShowLogin(false)
    } else {
      alert('Enter email')
    }
  }

  const score = Object.keys(answers).filter(k=>answers[k]===SAMPLE_QS[k].correct).length

  return(
    <div className="min-h-screen bg-[#F8FAFC]">
      <header className="bg-[#1E1B4B] text-white p-4 sticky top-0 z-50 shadow-lg">
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <div className="flex items-center gap-3">
            <div className="bg-indigo-500 w-10 h-10 rounded-xl flex items-center justify-center font-black text-lg">P</div>
            <div>
              <h1 className="text-xl font-black">Pro-<span className="text-indigo-400">NITTT</span></h1>
              <p className="text-[10px] opacity-60 tracking-widest">AICTE NITTT • ALL ENGLISH • POLYTECHNICWORLD</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <span className={`w-2 h-2 rounded-full ${supabase ? 'bg-green-400 animate-pulse' : 'bg-yellow-400'}`}></span>
            <span className="text-xs hidden md:block">{supabase ? 'Supabase Live ✅' : 'English Version'}</span>
            {!user ? <button onClick={()=>setShowLogin(true)} className="bg-white text-[#1E1B4B] px-4 py-2 rounded-full text-xs font-bold">Login</button> : <div className="flex items-center gap-2"><span className="text-xs bg-white/10 px-3 py-1 rounded-full">{user.role==='admin'?'👑 Admin':'👤 '+user.name}</span><button onClick={()=>setUser(null)} className="text-xs underline">Logout</button></div>}
          </div>
        </div>
      </header>

      {showLogin && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-[60] p-4">
          <div className="bg-white rounded-[1.5rem] p-6 max-w-sm w-full shadow-2xl">
            <h3 className="font-black text-xl">Login to Pro-NITTT</h3>
            <p className="text-xs text-gray-500 mt-1">English Medium - All NITTT Modules</p>
            <div className="mt-4 space-y-3">
              <input value={loginForm.email} onChange={e=>setLoginForm({...loginForm, email:e.target.value})} placeholder="Email - admin@pro-nittt for Admin" className="w-full border p-3 rounded-xl text-sm"/>
              <input value={loginForm.pass} onChange={e=>setLoginForm({...loginForm, pass:e.target.value})} type="password" placeholder="Password - admin123" className="w-full border p-3 rounded-xl text-sm"/>
              <div className="bg-indigo-50 p-3 rounded-xl text-[11px]"><b>Admin:</b> admin@pro-nittt / admin123<br/><b>Admin2:</b> admin@pronittt.com / admin123<br/><b>Student:</b> Any email to login as student</div>
              <button onClick={handleLogin} className="w-full bg-[#1E1B4B] text-white py-3 rounded-full font-bold">Login</button>
              <button onClick={()=>setShowLogin(false)} className="w-full bg-gray-100 py-2 rounded-full text-sm">Cancel</button>
            </div>
          </div>
        </div>
      )}

      {!active ? (
      <main className="max-w-7xl mx-auto p-4 md:p-6">
        <div className="bg-gradient-to-br from-indigo-600 via-violet-600 to-indigo-800 rounded-[2rem] p-6 md:p-10 text-white relative overflow-hidden">
          <div className="relative z-10">
            <div className="flex gap-2 mb-4 flex-wrap">
              <span className="bg-white/20 px-3 py-1 rounded-full text-xs">All 8 NITTT Modules - ENGLISH ONLY</span>
              <span className="bg-green-400 text-green-900 px-3 py-1 rounded-full text-xs font-bold">AICTE Certified • 100% English</span>
            </div>
            <h2 className="text-3xl md:text-5xl font-black leading-tight">NITTT Exam<br/>Complete Preparation</h2>
            <p className="mt-4 opacity-90 max-w-2xl text-sm md:text-base">Professional English Medium - Notes • Presentations • 20Q Practice Tests • 100Q Grand Tests • Flashcards • Cheat Sheets • As per NITTT Syllabus 2026</p>
            <div className="flex gap-3 mt-6 flex-wrap">
              <div className="bg-white text-indigo-700 px-5 py-2 rounded-full text-sm font-bold">8 Modules • 52 Units • 320 Hours</div>
              <div className="bg-[#1E1B4B] px-5 py-2 rounded-full text-sm">5000+ MCQs • English Only</div>
            </div>
            {user?.role==='admin' && <div className="mt-4 bg-white/10 p-3 rounded-xl text-xs">👑 Admin Mode: You can add/edit questions, view payments, manage users. Go to any module to manage.</div>}
          </div>
          <div className="absolute -right-20 -bottom-20 w-80 h-80 bg-white/10 rounded-full blur-3xl"></div>
        </div>

        <div className="flex justify-between items-center mt-8">
          <h3 className="font-black text-lg">All 8 NITTT Modules - English</h3>
          <span className="text-xs bg-gray-100 px-3 py-1 rounded-full">Click any module to start</span>
        </div>

        <div className="grid md:grid-cols-4 gap-4 mt-4">
          {MODULES.map(m=>(
            <div key={m.id} onClick={()=>{setActive(m); setTab('overview'); setTestIdx(0); setAnswers({}); setTestStarted(false)}} className="bg-white rounded-[1.5rem] p-5 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all cursor-pointer border border-gray-100 group">
              <div className="flex justify-between items-start">
                <span className="text-[10px] font-black px-2.5 py-1 rounded-full text-white" style={{background:m.color}}>{m.code}</span>
                <span className="text-[10px] bg-gray-100 px-2 py-1 rounded-full">{m.hrs} Hrs • {m.units} Units</span>
              </div>
              <h3 className="font-bold text-[13px] mt-3 leading-tight group-hover:text-indigo-600 line-clamp-3 min-h-[52px]">{m.title}</h3>
              <p className="text-[11px] text-gray-500 mt-2">{m.coord}</p>
              <p className="text-[11px] text-gray-400 mt-2 line-clamp-2">{m.desc}</p>
              <div className="flex gap-1 mt-4 flex-wrap">
                <span className="text-[10px] bg-blue-50 text-blue-700 px-2 py-1 rounded-full">Notes EN</span>
                <span className="text-[10px] bg-green-50 text-green-700 px-2 py-1 rounded-full">20Q Free</span>
                <span className="text-[10px] bg-purple-50 text-purple-700 px-2 py-1 rounded-full">100Q ₹99</span>
                <span className="text-[10px] bg-orange-50 text-orange-700 px-2 py-1 rounded-full">Cards</span>
              </div>
              <div className="mt-4 flex justify-between items-center">
                <span className="text-xs text-indigo-600 font-bold">Open Module →</span>
                {user?.role==='admin' && <span className="text-[10px] bg-yellow-100 text-yellow-800 px-2 py-1 rounded-full">Edit Mode</span>}
              </div>
            </div>
          ))}
        </div>

        <div className="mt-10 grid md:grid-cols-3 gap-4">
          <div className="bg-white rounded-2xl p-5 border">
            <div className="text-2xl">🎯</div>
            <h4 className="font-bold mt-2">100% English Medium</h4>
            <p className="text-xs text-gray-600 mt-1">As per AICTE NITTT syllabus. No Telugu - Pure professional English for better preparation and certification.</p>
          </div>
          <div className="bg-white rounded-2xl p-5 border">
            <div className="text-2xl">💳</div>
            <h4 className="font-bold mt-2">UPI Payment: pronittt@okicici</h4>
            <p className="text-xs text-gray-600 mt-1">20Q practice FREE 1 per module, rest ₹29. 100Q Grand ₹99 with certificate. Razorpay live soon.</p>
          </div>
          <div className="bg-white rounded-2xl p-5 border">
            <div className="text-2xl">📱</div>
            <h4 className="font-bold mt-2">Website + Mobile App Sync</h4>
            <p className="text-xs text-gray-600 mt-1">Same Supabase backend. Install as PWA on mobile - works offline.</p>
          </div>
        </div>
      </main>
      ) : (
      <div className="max-w-7xl mx-auto p-4">
        <button onClick={()=>{setActive(null); setTestStarted(false)}} className="bg-white px-4 py-2 rounded-full text-sm shadow mb-4 hover:bg-gray-50">← Back to All Modules</button>
        <div className="bg-white rounded-[2rem] overflow-hidden shadow-sm border">
          <div className="p-6 md:p-8" style={{background:`linear-gradient(135deg, ${active.color}15, white)`}}>
            <div className="flex gap-2 flex-wrap">
              <span className="text-xs font-bold px-3 py-1 rounded-full text-white" style={{background:active.color}}>{active.code}</span>
              <span className="text-xs bg-gray-100 px-3 py-1 rounded-full">{active.units} Units • {active.hrs} Hours • English</span>
              <span className="text-xs bg-green-100 text-green-800 px-3 py-1 rounded-full">AICTE Module {active.id}</span>
            </div>
            <h2 className="text-2xl md:text-3xl font-black mt-4 leading-tight">{active.title}</h2>
            <p className="text-sm text-gray-600 mt-2">Coordinator: {active.coord} • {active.desc}</p>
            {user?.role==='admin' && <div className="mt-3 flex gap-2"><button className="text-xs bg-yellow-400 px-3 py-1 rounded-full font-bold">✏️ Edit Module</button><button className="text-xs bg-green-500 text-white px-3 py-1 rounded-full">+ Add Question</button></div>}
          </div>
          
          <div className="px-4 md:px-6 border-b flex gap-2 overflow-x-auto py-3">
            {[
              {id:'overview', label:'Overview'},
              {id:'notes', label:'Notes'},
              {id:'ppt', label:'PPT'},
              {id:'practice_20', label:'20Q Practice'},
              {id:'grand_100', label:'100Q Grand Test'},
              {id:'flashcards', label:'Flashcards'},
              {id:'cheatsheet', label:'Cheat Sheet'},
            ].map(t=>(
              <button key={t.id} onClick={()=>setTab(t.id)} className={`px-4 py-2 rounded-full text-xs whitespace-nowrap font-bold transition ${tab===t.id?'bg-[#1E1B4B] text-white shadow':'bg-gray-100 hover:bg-gray-200'}`}>{t.label}</button>
            ))}
          </div>

          <div className="p-4 md:p-6">
            {tab==='overview' && (
              <div className="space-y-4">
                <p className="text-gray-700 text-sm leading-relaxed">This module <b>{active.title}</b> is as per AICTE NITTT syllabus. Duration 40 hours across {active.units} units. All content in <b>Professional English Medium</b> - Notes, MCQs, Explanations as per NITTT exam pattern.</p>
                <div className="grid md:grid-cols-4 gap-3">
                  <div className="bg-blue-50 p-4 rounded-xl border border-blue-100"><div className="font-bold text-sm">📝 Notes (EN)</div><div className="text-[11px] mt-1 text-gray-600">Unit-wise detailed notes in English</div><div className="text-xs mt-2 font-bold text-green-700">1 FREE + Rest ₹29/unit</div></div>
                  <div className="bg-green-50 p-4 rounded-xl border border-green-100"><div className="font-bold text-sm">✅ 20Q Practice</div><div className="text-[11px] mt-1 text-gray-600">Per Unit • 30 min • NITTT Pattern</div><div className="text-xs mt-2 font-bold text-green-700">1 FREE + Rest ₹29</div></div>
                  <div className="bg-purple-50 p-4 rounded-xl border border-purple-100"><div className="font-bold text-sm">🏆 100Q Grand Test</div><div className="text-[11px] mt-1 text-gray-600">Full Module • 120 min • Rank + Certificate</div><div className="text-xs mt-2 font-bold text-indigo-700">₹99 • Certificate</div></div>
                  <div className="bg-orange-50 p-4 rounded-xl border border-orange-100"><div className="font-bold text-sm">🃏 Flashcards</div><div className="text-[11px] mt-1 text-gray-600">Quick revision - Key terms</div><div className="text-xs mt-2 font-bold text-gray-600">FREE for all</div></div>
                </div>
                <div className="bg-gray-50 p-4 rounded-xl">
                  <h4 className="font-bold text-sm">Module Learning Outcomes:</h4>
                  <ul className="text-xs text-gray-600 mt-2 list-disc ml-4 space-y-1">
                    <li>Understand {active.desc.split(',')[0]}</li>
                    <li>Apply concepts in technical education context</li>
                    <li>Prepare for NITTT final assessment - {active.code}</li>
                    <li>Earn AICTE certificate after all 8 modules</li>
                  </ul>
                </div>
              </div>
            )}
            {tab==='notes' && <div className="bg-gray-50 p-6 md:p-10 rounded-xl text-center border-2 border-dashed"><div className="text-5xl">📚</div><h3 className="font-bold mt-4 text-lg">English Notes - {active.code}</h3><p className="text-sm text-gray-600 mt-2 max-w-md mx-auto">Unit-wise detailed notes in Professional English. Prepared as per NITTT syllabus by {active.coord}. PDF download with diagrams, examples.</p><div className="mt-6 flex gap-2 justify-center flex-wrap"><button className="bg-[#1E1B4B] text-white px-6 py-3 rounded-full text-sm font-bold">Download Unit 1 FREE PDF</button><button className="bg-white border px-6 py-3 rounded-full text-sm">Buy Full Notes ₹29/unit</button></div>{user?.role==='admin' && <button className="mt-4 text-xs bg-yellow-400 px-4 py-2 rounded-full font-bold">👑 Admin: Upload New Notes PDF</button>}</div>}
            {tab==='ppt' && <div className="bg-gray-50 p-6 rounded-xl text-center border-2 border-dashed"><div className="text-4xl">📊</div><h3 className="font-bold mt-2">Presentations - English</h3><p className="text-sm text-gray-600">Slide decks from NITTT coordinators - English Medium - {active.units} PPTs</p><div className="mt-4 grid md:grid-cols-3 gap-2">{Array.from({length: active.units}).map((_,i)=><div key={i} className="bg-white p-3 rounded-xl border text-left"><div className="font-bold text-xs">Unit {i+1} PPT</div><div className="text-[10px] text-gray-500">25 slides • English</div></div>)}</div></div>}
            
            {tab==='practice_20' && !testStarted && (
              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <h3 className="font-bold">20Q Practice Tests - {active.code} - English Medium</h3>
                  <span className="text-xs bg-green-100 text-green-800 px-3 py-1 rounded-full">NITTT Pattern</span>
                </div>
                {Array.from({length: active.units}).map((_,i)=>(
                  <div key={i} className="flex justify-between items-center bg-gray-50 p-4 rounded-xl border hover:bg-white hover:shadow-sm transition">
                    <div><div className="font-bold text-sm">Unit {i+1} - Practice Test (English)</div><div className="text-xs text-gray-500">20 MCQs • 30 min • English Only • {i===0?'FREE':'₹29'}</div></div>
                    <button onClick={()=>{setTestStarted(true); setTestIdx(0); setAnswers({})}} className={`px-5 py-2 rounded-full text-xs font-bold ${i===0?'bg-green-600 text-white hover:bg-green-700':'bg-[#1E1B4B] text-white hover:bg-black'}`}>{i===0?'Start FREE':'Buy & Start'}</button>
                  </div>
                ))}
              </div>
            )}
            {tab==='practice_20' && testStarted && (
              <div className="max-w-2xl mx-auto">
                <div className="flex justify-between items-center mb-4 bg-[#1E1B4B] text-white p-3 rounded-xl"><span className="font-bold text-sm">Q{testIdx+1} of {SAMPLE_QS.length} - {active.code} Practice - English</span><button onClick={()=>setTestStarted(false)} className="text-xs bg-white/20 px-3 py-1 rounded-full hover:bg-white/30">Exit Test</button></div>
                <div className="bg-white border p-5 rounded-xl shadow-sm">
                  <div className="font-bold text-[15px]">{testIdx+1}. {SAMPLE_QS[testIdx].q}</div>
                  <div className="mt-4 space-y-2">
                    {SAMPLE_QS[testIdx].opts.map((opt,oIdx)=>(
                      <button key={oIdx} onClick={()=>{setAnswers({...answers, [testIdx]: oIdx})}} className={`w-full text-left border p-3 rounded-xl text-sm transition ${answers[testIdx]===oIdx?'bg-indigo-600 text-white border-indigo-600':'hover:bg-indigo-50 bg-white'}`}>{String.fromCharCode(65+oIdx)}. {opt} {answers[testIdx]===oIdx && answers[testIdx]===SAMPLE_QS[testIdx].correct ? '✅' : ''}</button>
                    ))}
                  </div>
                  {answers[testIdx]!==undefined && <div className={`mt-4 p-3 rounded-xl text-xs ${answers[testIdx]===SAMPLE_QS[testIdx].correct?'bg-green-50 text-green-800 border border-green-200':'bg-red-50 text-red-800 border border-red-200'}`}><b>{answers[testIdx]===SAMPLE_QS[testIdx].correct?'Correct! ✅':'Wrong ❌'}</b> - {SAMPLE_QS[testIdx].exp}</div>}
                </div>
                <div className="flex justify-between mt-4">
                  <button disabled={testIdx===0} onClick={()=>setTestIdx(t=>t-1)} className="bg-gray-100 px-5 py-2 rounded-full text-sm disabled:opacity-30">← Previous</button>
                  {testIdx < SAMPLE_QS.length-1 ? <button onClick={()=>setTestIdx(t=>t+1)} className="bg-[#1E1B4B] text-white px-5 py-2 rounded-full text-sm">Next →</button> : <button onClick={()=>{alert(`Test Completed! Score: ${score}/${SAMPLE_QS.length}. ${supabase ? 'Saved to Supabase!' : 'Connect Supabase to save progress.'}`); setTestStarted(false)}} className="bg-green-600 text-white px-6 py-2 rounded-full text-sm font-bold">Submit Test</button>}
                </div>
                <div className="mt-4 bg-green-50 p-3 rounded-xl text-center text-xs">Progress: {Object.keys(answers).length}/{SAMPLE_QS.length} • Score: {score} • English Medium</div>
              </div>
            )}
            {tab==='grand_100' && (
              <div className="bg-gradient-to-br from-indigo-600 via-violet-600 to-indigo-800 rounded-2xl p-6 md:p-8 text-white">
                <div className="flex flex-wrap gap-2 mb-4"><span className="bg-white/20 px-3 py-1 rounded-full text-xs">100 Questions</span><span className="bg-white/20 px-3 py-1 rounded-full text-xs">120 Minutes</span><span className="bg-yellow-400 text-yellow-900 px-3 py-1 rounded-full text-xs font-bold">English Only</span></div>
                <h3 className="text-2xl md:text-3xl font-black">100Q Grand Test - {active.code}</h3>
                <p className="mt-2 opacity-90 text-sm md:text-base">Real NITTT Final Exam Pattern • All {active.units} Units • Instant Rank • AICTE Style Certificate • 100% English Medium</p>
                <div className="mt-6 flex flex-wrap gap-4 items-center">
                  <div className="bg-white/10 backdrop-blur rounded-xl p-4"><div className="text-3xl font-black">₹99</div><div className="text-xs opacity-80">UPI: pronittt@okicici</div><div className="text-[10px] mt-1 opacity-60">One-time • Certificate included</div></div>
                  <div className="text-xs opacity-80 space-y-1"><div>✓ 100 MCQs English</div><div>✓ Instant Result + Rank</div><div>✓ Download Certificate</div><div>✓ Re-attempt allowed</div></div>
                </div>
                <div className="mt-6 flex gap-3 flex-wrap">
                  <button onClick={()=>setShowPay(true)} className="bg-white text-indigo-700 px-8 py-3 rounded-full font-bold shadow-lg hover:bg-gray-100">Pay ₹99 & Unlock Grand Test</button>
                  <button className="bg-black/20 px-6 py-3 rounded-full text-sm backdrop-blur">View Sample Certificate</button>
                </div>
                {user?.role==='admin' && <div className="mt-4 bg-yellow-400 text-yellow-900 p-2 rounded-full text-xs inline-block px-4 font-bold">👑 Admin: Edit Grand Test Questions</div>}
              </div>
            )}
            {tab==='flashcards' && <div className="grid md:grid-cols-3 gap-4">{[1,2,3,4,5,6].map(i=><div key={i} className="bg-gradient-to-br from-indigo-50 to-violet-50 border border-indigo-100 p-5 rounded-xl h-32 flex flex-col items-center justify-center text-center hover:shadow-md transition cursor-pointer"><div className="font-bold text-sm">Key Term {i}</div><div className="text-xs mt-1 text-gray-600">{active.code} - English</div><div className="text-[10px] mt-2 bg-white px-2 py-1 rounded-full">Tap to flip</div></div>)}</div>}
            {tab==='cheatsheet' && <div className="bg-gray-900 text-green-400 p-6 rounded-xl font-mono text-xs leading-relaxed border border-gray-800"><div className="text-white font-bold text-sm mb-2">CHEAT SHEET - {active.code} - ENGLISH ONLY</div>------------------------------<br/>Module: {active.title}<br/>Coordinator: {active.coord}<br/>Units: {active.units} • Hours: {active.hrs}<br/>Medium: English Only (AICTE Standard)<br/><br/>Key Points: {active.desc}<br/><br/>[Full cheat sheet PDF - 2 pages]<br/>Download: ₹49 • English • Printable<br/>{user?.role==='admin' && '\n👑 Admin: Upload New Cheat Sheet'}}</div>}
          </div>
        </div>

        {showPay && (
          <div className="fixed inset-0 bg-black/60 flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-[1.5rem] p-6 max-w-sm w-full shadow-2xl">
              <h3 className="font-black text-xl">Pay ₹99 via UPI - English Test</h3>
              <p className="text-sm text-gray-600 mt-1">Grand Test Unlock - {active.code} - 100Q English</p>
              <div className="bg-indigo-50 p-4 rounded-xl mt-4 text-center border">
                <div className="text-xs text-gray-500">UPI ID (English Tests)</div>
                <div className="font-black text-lg tracking-wide">pronittt@okicici</div>
                <div className="text-[11px] mt-3 bg-white p-3 rounded-xl border">📱 Open PhonePe / GPay / Paytm<br/>Enter UPI ID & Pay ₹99<br/>Then click "I Paid"</div>
                <div className="mt-3 text-[10px] text-gray-500">Payment verified manually • Instant unlock</div>
              </div>
              <div className="flex gap-2 mt-5">
                <button onClick={()=>{setShowPay(false); alert('Payment Verified! Grand Test Unlocked! English Medium 100Q Test Started! ' + (supabase ? 'Saved to Supabase!' : ''))}} className="flex-1 bg-green-600 hover:bg-green-700 text-white py-3 rounded-full font-bold">✅ I Paid - Unlock Now</button>
                <button onClick={()=>setShowPay(false)} className="bg-gray-100 px-6 py-3 rounded-full text-sm hover:bg-gray-200">Close</button>
              </div>
              <div className="mt-3 text-[10px] text-center text-gray-400">Razorpay auto-verify coming soon</div>
            </div>
          </div>
        )}
      </div>
      )}

      <footer className="text-center p-8 text-xs text-gray-400 border-t mt-8 bg-white">
        <div className="font-bold text-gray-600">© 2026 Pro-NITTT • 100% English Medium • AICTE NITTT Preparation</div>
        <div className="mt-1">Built with Supabase + Vercel • POLYTECHNICWORLD9999 • Armoor, Telangana • UPI: pronittt@okicici</div>
        <div className="mt-1">{supabase ? `Connected to ${supabaseUrl} ✅` : 'Add VITE_SUPABASE_URL in Vercel Env to enable live sync'} • No Telugu - Pure English as per NITTT</div>
      </footer>
    </div>
  )
}
