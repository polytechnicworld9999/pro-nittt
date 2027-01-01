import { useEffect, useMemo, useRef, useState } from 'react'
import * as XLSX from 'xlsx'
import { supabase } from './supabaseClient.js'
import pdfWorkerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url'

const UPI_ID = 'pronittt@okicici'
const CONTACT_EMAIL = 'support@pro-nittt.in'
const PRICES = {
  quiz: { mrp: 20, offer: 10 },
  grand: { mrp: 99, offer: 49 },
  module: { mrp: 599, offer: 299 },
  all: { mrp: 3999, offer: 1999 }
}
const DEFAULT_ANNOUNCEMENT = { enabled: false, tag: '📢 ANNOUNCEMENT', title: '', message: '', points: '', buttonText: '', buttonUrl: '', color: 'linear-gradient(135deg,#312e81,#7c3aed 55%,#db2777)', expiresAt: '' }
const DEFAULT_OFFER = { enabled: true, label: '50% LAUNCH OFFER', quizMrp: 20, quizPrice: 10, grandMrp: 99, grandPrice: 49, moduleMrp: 599, modulePrice: 299, allMrp: 3999, allPrice: 1999, couponEnabled: false, couponCode: '', couponPercent: 10, couponApplies: 'packs' }
function announcementIsActive(a) {
  return Boolean(a?.enabled && String(a.title || '').trim() && (!a.expiresAt || Date.now() <= new Date(a.expiresAt + 'T23:59:59+05:30').getTime()))
}
function buildLiveBanners(announcement, offer) {
  const o = { ...DEFAULT_OFFER, ...(offer || {}) }
  let list = BANNERS.map((b, i) => ({ ...b, icon: BANNER_ICONS[i] }))
  if (!o.enabled) list = list.filter(b => !String(b.tag).includes('LAUNCH OFFER'))
  else list = list.map(b => String(b.tag).includes('LAUNCH OFFER') ? { ...b, tag: '🔥 ' + o.label, title: 'Hurry Up! Module ' + money(o.modulePrice) + ' • All 8 Modules ' + money(o.allPrice), points: ['Regular price: One Module ' + money(o.moduleMrp) + ' • All 8 Modules ' + money(o.allMrp) + '.', o.label + ': One Module ' + money(o.modulePrice) + ' • All 8 Modules ' + money(o.allPrice) + '. You save up to ' + money(Math.max(0, o.allMrp - o.allPrice)) + '!', 'Lifetime validity, unlimited attempts and all current + future Grand Tests.'] } : b)
  if (announcementIsActive(announcement)) {
    const a = { ...DEFAULT_ANNOUNCEMENT, ...announcement }
    const points = [a.message, ...String(a.points || '').split('\n')].map(x => String(x || '').trim()).filter(Boolean)
    list = [{ tag: a.tag || '📢 ANNOUNCEMENT', title: a.title, color: a.color || DEFAULT_ANNOUNCEMENT.color, points: points.length ? points : ['Open Pro-NITTT for the latest update.'], icon: '📢', announcement: true, link: a.buttonUrl ? { href: a.buttonUrl, label: a.buttonText || 'Open' } : null, cta: !a.buttonUrl }, ...list]
  }
  return list
}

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

const COMIC_METADATA = {
  1: {
    1: { title: "Technical Education, Institutes & Quality Assurance", total: 4, sections: ["Technical Education and Structure", "Institutes and National Agencies", "Quality Assurance in Higher Education"] },
    2: { title: "Domains of Learning, Bloom Taxonomy & Objectives", total: 4, sections: ["Three Domains of Learning", "Revised Bloom and Other Taxonomies", "Instructional Objectives"] },
    3: { title: "Learning Outcomes, Learners & Motivation", total: 4, sections: ["Learning Outcomes", "Learning and Instruction", "Learner Characteristics and Motivation"] },
    4: { title: "21st Century Learning & Curriculum Evaluation", total: 4, sections: ["Alternative Modes and 21st Century Learning", "Curriculum Aspects, Implementation and Evaluation", "Curriculum Implementation, Monitoring and Evaluation"] },
  },
  2: {
    1: { title: "Professional Teachers, Mentoring & Sustainable Happiness", total: 5, sections: ["Technical Teachers as Professionals", "Mentoring, Counselling and Social Responsibility", "Sustainable Happiness and Prosperity"] },
    2: { title: "Harmony, Values, Attitudes & Ethics", total: 5, sections: ["Harmony with Oneself", "Harmony with Family, Society and Nature", "Values, Attitudes and Ethics"] },
    3: { title: "Value Education, Integrity & Code of Conduct", total: 5, sections: ["Value Education and Self-Exploration", "Professional Values, Netiquettes and Academic Integrity", "Ethical Conflict and Code of Conduct"] },
    4: { title: "Sustainability, Panch-Tatva & the 5Rs", total: 5, sections: ["Development, Poverty and Panch-tatva", "Sustainable Development and Environmental Ethics", "Approaches: Cradle to Cradle, 5Rs and Organisational Culture"] },
    5: { title: "Guru-Shishya Parampara & Professional Societies", total: 5, sections: ["Additional Notes: Guru-Shishya Parampara", "Additional Notes: Professional Societies and Supplementary Updates"] },
  },
  3: {
    1: { title: "Classroom Communication, Listening & Speaking", total: 4, sections: ["Classroom Communication", "Listening Skills", "Speaking Skills"] },
    2: { title: "Reading, Writing & Communication Barriers", total: 4, sections: ["Reading Skills", "Writing and Non-Technical Writing", "Barriers to Communication"] },
    3: { title: "Active Learning, Media & Digital Media", total: 4, sections: ["Active Learning", "Role of Media", "Digital Media"] },
    4: { title: "Board Work, Feedback & 4W 1H Assessment", total: 4, sections: ["Use of Board", "Feedback Types", "4W 1H and Assessment"] },
  },
  4: {
    1: { title: "Analysing Curriculum & Supporting Learning (L1-L4)", total: 5, sections: ["L1-L2: Analysing the Curriculum and Mapping Content", "L3-L4: Selecting Strategies and Supporting Learning"] },
    2: { title: "Teaching Models & Instructional Methods (L5-L8)", total: 5, sections: ["L5-L6: Teaching Models and Why Variety Is Necessary", "L7-L8: Strategies and Basic Instructional Methods"] },
    3: { title: "Advanced Methods, Blended Learning & Media (L9-L12)", total: 5, sections: ["L9 Advanced Instructional Methods", "L10 Blended and Flipped Learning Approach", "L11-L12 Need and Classification of Instructional Media"] },
    4: { title: "Designing Resources & Planning Sessions (L13-L16)", total: 5, sections: ["L13-L14 Designing Resources, Media and Board Work", "L15-L16 Planning a Session and Improving It Through Feedback"] },
    5: { title: "Labs, Delivery, ICT & Practicum (L17-L21)", total: 5, sections: ["L17 Planning Laboratory, Workshop and Industry-Based Instruction", "L18-L19 Organised Delivery and Formative Assessment", "L20 Managing Students, Resources, Time and ICT", "L21 Practicum, Presentation and Feedback"] },
  },
  5: {
    1: { title: "TEL Foundations, LMS & Lab Environments", total: 4, sections: ["Unit 1: Meaning, Learners and the Teacher in TEL", "Unit 1: NEP, Theories, Benefits and Preparedness", "Unit 2: Foundations, Planning and SAMR", "Unit 2: Tools, LMS and Laboratory Environments"] },
    2: { title: "Creating Resources & Digital Assessment", total: 4, sections: ["Unit 3: Creating Resources and Choosing Technology", "Unit 3: Gamification, Documentaries and Open Resources", "Unit 4: Assessment Purpose, Types and Tool Selection", "Unit 4: Digital Tools for Feedback, Evidence and Reflection"] },
    3: { title: "Blended Learning, AI, OER & Copyright", total: 4, sections: ["Unit 5: Blended and Flipped Classroom", "Unit 5: AI, Personalisation and Readiness", "Unit 6: Digital Literacy, OER and Creative Commons", "Unit 6: Copyright Practice, Research Identity and Integrity"] },
    4: { title: "Social Media, MOOCs & Implementing TEL", total: 4, sections: ["Unit 7: Social Media, Web 2.0 Tools, Communities and Webinars", "Unit 7: MOOCs and Lifelong Self-Learning", "Unit 8: Designing Integrated Technology-Enabled Learning", "Unit 8: Implementing, Managing and Improving TEL"] },
  },
  6: {
    1: { title: "Assessment Concepts & Question Complexity", total: 4, sections: ["Unit 1: Core Concepts and Forms of Assessment", "Unit 1: Questioning and Functional Role of Assessment", "Unit 2: Planning with Four Questions", "Unit 2: Mapping Question Complexity"] },
    2: { title: "Test Construction & Table of Specifications", total: 4, sections: ["Unit 3: Assessment Procedures and Types", "Unit 3: Test Construction and Item Types", "Unit 4: Table of Specifications and Its Structure", "Unit 4: Designing a Question Paper from the TOS"] },
    3: { title: "Performance Assessment, Rubrics & Reliability", total: 4, sections: ["Unit 5: Performance Assessment and Basic Tools", "Unit 5: Rubric Design, Scoring and Applications", "Unit 6: Validity, Reliability and Validation", "Unit 6: Estimating Reliability and Interpreting Scores"] },
    4: { title: "Item Analysis, Interpretation & Exam Integrity", total: 4, sections: ["Unit 7: Difficulty, Discrimination and Distractors", "Unit 7: Norm-Referenced and Criterion-Referenced Interpretation", "Unit 8: Purpose and Selection of Software Tools", "Unit 8: Integration, Performance and Examination Integrity"] },
  },
  7: {
    1: { title: "Creative Problem Solving: Concept to Design", total: 6, sections: ["Unit 1: Creative Problem Solving - Concept, Process and Design"] },
    2: { title: "Innovation & R&D Through Team Work", total: 6, sections: ["Unit 1: Innovation Concept Types and Process - Concept, Types and Models", "Unit 1: Innovation Concept Types and Process - Process, Environment and Benefits", "Unit 1: R&D Through Team Work"] },
    3: { title: "Research Introduction, Literature & Problem Selection", total: 6, sections: ["Unit 2: Research in Technical Education An Introduction", "Unit 2: Review of Related Literature", "Unit 2: Selecting and Defining Research Problem"] },
    4: { title: "Descriptive, Experimental & Action Research", total: 6, sections: ["Unit 2: Descriptive Research - Survey, Case Study and Content Analysis", "Unit 2: Experimental Research, Control and Validity", "Unit 2: Undertaking Action Research"] },
    5: { title: "Sampling, Instruments & Data Collection", total: 6, sections: ["Unit 2: Sampling Techniques", "Unit 2: Measuring Instruments", "Unit 2: Collection of Data"] },
    6: { title: "Data Analysis, Proposal & Research Report", total: 6, sections: ["Unit 2: Analysis of Data", "Unit 2: Writing/Formulating a Research Proposal", "Unit 2: Writing a Research Report and Evaluating Research Report"] },
  },
  8: {
    1: { title: "Institutional Management, Planning & Organising", total: 4, sections: ["Unit 8.1: Introduction to Institutional Management", "Unit 8.2: Institutional Planning", "Unit 8.3: Strategic Planning for Future Growth and Development", "Unit 8.4: Organising for Optimisation"] },
    2: { title: "Partnering, Staffing, Promotion & Finance", total: 4, sections: ["Unit 8.5: Organising: Partnering for Success", "Unit 8.6: Staffing with Relevant Human Resources", "Unit 8.7: Promotion, compensation, and conduct for job satisfaction", "Unit 8.8: Financial management and purchase procedures"] },
    3: { title: "Academic Leadership, Communication & Mentoring", total: 4, sections: ["Unit 8.9: Academic Leadership", "Unit 8.10: Directing Through Institutional Communication", "Unit 8.11: Mentoring, Coaching and Counseling for Higher Performance", "Unit 8.12: Planned Change, Creativity and Innovation"] },
    4: { title: "Goals, Monitoring, Appraisal & Academic Audit", total: 4, sections: ["Unit 8.13: Management of Goals, Time and Attitudes", "Unit 8.14: Monitoring and Controlling for Higher Performance", "Unit 8.15: Performance Appraisal and Management", "Unit 8.16: Institutional Evaluation and Academic Audit"] },
  },
}
function comicAutoMeta(moduleId, partNo) {
  const meta = COMIC_METADATA[Number(moduleId)]?.[Number(partNo)]
  if (meta) return { title: meta.title, description: 'Part ' + partNo + ' of ' + meta.total + ' • Covers ' + meta.sections.join('; ') + '. Read the story slowly, connect each concept with classroom practice and remember the exam points.' }
  const mod = MODULES.find(item => item.id === Number(moduleId))
  return { title: 'Module ' + moduleId + ' Comic - Part ' + partNo, description: 'Covers important concepts of Module ' + moduleId + (mod ? ' - ' + mod.name : '') + '. Read the story slowly, connect each concept with classroom practice and remember the exam points.' }
}
function comicDisplayTitle(part, moduleId) {
  if (COMIC_METADATA[Number(moduleId)]?.[Number(part?.part_no)]) return comicAutoMeta(moduleId, part.part_no).title
  return part?.title || comicAutoMeta(moduleId, part?.part_no || 1).title
}
function comicDisplayDescription(part, moduleId) {
  if (COMIC_METADATA[Number(moduleId)]?.[Number(part?.part_no)]) return comicAutoMeta(moduleId, part.part_no).description
  return part?.description || comicAutoMeta(moduleId, part?.part_no || 1).description
}
function youtubeVideoId(value) {
  const text = String(value || '').trim()
  if (/^[A-Za-z0-9_-]{11}$/.test(text)) return text
  const match = text.match(/(?:youtube\.com\/(?:watch\?[^#]*v=|shorts\/|live\/|embed\/)|youtu\.be\/)([A-Za-z0-9_-]{11})/i)
  return match ? match[1] : ''
}
function youtubeEmbedUrl(value) {
  const id = youtubeVideoId(value)
  return id ? 'https://www.youtube-nocookie.com/embed/' + id + '?rel=0' : ''
}
function summaryVideoAutoMeta(moduleId) {
  const mod = MODULES.find(item => item.id === Number(moduleId))
  return {
    title: 'Module ' + moduleId + ' Summary Video' + (mod ? ' - ' + mod.name : ''),
    description: 'Watch the complete Module ' + moduleId + ' summary in one video' + (mod ? ': ' + mod.topics.join(', ') : '') + '. Pause, note the exam points and revise again before your Grand Test.'
  }
}

const SCHEDULE = [
  ['Fri, 5 Feb 2027', 'Shift 1 (10:00 AM - 12:00 NOON)', 'Module 1', 'Orientation towards Technical Education & Curriculum Aspects'],
  ['Fri, 5 Feb 2027', 'Shift 2 (2:00 PM - 4:00 PM)', 'Module 2', 'Professional Ethics & Sustainability'],
  ['Sat, 6 Feb 2027', 'Shift 1 (10:00 AM - 12:00 NOON)', 'Module 3', 'Communication Skills, Modes and Knowledge Dissemination'],
  ['Sat, 6 Feb 2027', 'Shift 2 (2:00 PM - 4:00 PM)', 'Module 4', 'Instructional Planning and Delivery'],
  ['Fri, 12 Feb 2027', 'Shift 1 (10:00 AM - 12:00 NOON)', 'Module 5', 'Technology Enabled Learning and Life-long Self-learning'],
  ['Fri, 12 Feb 2027', 'Shift 2 (2:00 PM - 4:00 PM)', 'Module 6', 'Student Assessment and Evaluation'],
  ['Sat, 13 Feb 2027', 'Shift 1 (10:00 AM - 12:00 NOON)', 'Module 7', 'Creative Problem Solving, Innovation and Meaningful Research and Development'],
  ['Sat, 13 Feb 2027', 'Shift 2 (2:00 PM - 4:00 PM)', 'Module 8', 'Institutional Management & Administrative Procedures']
]

const ALL_BANNERS = [
  { tag: '🌸 HAPPY NEW YEAR 2027 🌸', title: '🎉 Happy New Year 2027! 🎉', color: 'linear-gradient(135deg,#1e1b4b,#7c3aed 42%,#db2777 72%,#f59e0b)', points: ['Pro-NITTT wishes all Technical Teachers a happy, healthy and successful New Year 2027!', 'New year, new confidence: complete all 8 modules and face the February 2027 NITTT exams with full preparation.', 'Learn. Revise. Succeed. Start 2027 with MindMaps, Comics, Podcasts, Practice Quizzes and Grand Tests.'], cta: true, newYear: true },
  { tag: '🔥 LAUNCH OFFER • 50% OFF', title: 'Hurry Up! Module ₹299 • All 8 Modules ₹1,999', color: 'linear-gradient(135deg,#4c1d95,#7c3aed 55%,#db2777)', points: ['Regular price: One Module ₹599 • All 8 Modules ₹3,999.', 'Launch offer: One Module ₹299 • All 8 Modules ₹1,999. You save up to ₹2,000!', 'Lifetime validity, unlimited attempts and all current + future Grand Tests.'], cta: true },
  { tag: '📚 ORIGINAL SYLLABUS + PYQs', title: 'Material & Tests Prepared from Original NITTT Syllabus + PYQs', color: 'linear-gradient(135deg,#7c2d12,#ea580c 55%,#db2777)', points: ['Every MindMap, FlashCard, CheatSheet, Summary, PPT, Podcast and Comic follows the original AICTE NITTT syllabus, topic by topic.', 'Practice Quizzes and Grand Tests are prepared from the original syllabus and previous year questions (PYQs) pattern.', 'No random material. Study exactly what the exam asks, module by module, and practice like the real exam.'], cta: true },
  { tag: '🏅 SAMPLE CERTIFICATE BY NITTT', title: 'Your Name on the NITTT Certificate!', color: 'linear-gradient(135deg,#713f12,#ca8a04 55%,#db2777)', points: ['Clear each module and earn the Module Completion Certificate issued by NITTT.', 'Complete all 8 modules for the First Phase completion certificate.', 'Final training completion certificate is issued after successful completion of all three phases. Start today, finish with your certificate!'], cta: true, certificate: true },
  { tag: 'AICTE NITTT', title: 'AICTE NITTT Scheme', color: 'linear-gradient(135deg,#312e81,#6d28d9)', points: ['The AICTE has framed a Scheme National Initiative for Technical Teachers Training (NITTT).', 'The objective of the Scheme is to build a better educational ecosystem.', 'It focuses on the capacity building of technical teachers, leading them to important facets of new teaching methodology and innovative means of knowledge transfer.'] },
  { tag: 'FINAL EXAMS BY NTA', title: 'Modules Final Exams by NTA', color: 'linear-gradient(135deg,#065f46,#059669)', points: ['The Modules Final Exams will be conducted by NTA.', 'Exam Registrations will be done in JAN 2027 on the NITTT portal.', 'Tentative exam dates: 5, 6, 12 & 13 February 2027. Results will be in Feb 2027.', 'The mode of exam is online proctored.', 'Candidates will be required to appear in the Exam on Laptop / Desktops / PCs only from their Office / Home.', 'They are not required to visit any exam centre for taking the exam.'], link: { href: 'https://nittt.ac.in/', label: 'nittt.ac.in' } },
  { tag: 'EXAM FORMAT', title: 'Exam Format of NITTT Exam', color: 'linear-gradient(135deg,#9a3412,#ea580c)', points: ['Duration of the exam is 120 minutes.', 'The paper comprises 100 MCQs. Each question will have 4 options.', 'Candidates will be required to mark any one of the options, which is the most appropriate answer, as their response. Total Marks are 100.', 'The test is delivered in English Only.', 'There is no negative marking.', 'A candidate is required to login at least 30 minutes before his/her exam starts.'] },
  { tag: 'ADMIT CARD', title: 'Admit Card & Secured Exam Browser', color: 'linear-gradient(135deg,#155e75,#0891b2)', points: ['Candidates can download their admit cards from the NTA NITTT site using their Registration Number and Date of Birth.', 'Candidates are required to download the Secured Exam Browser from the same site, which will be made available.'], link: { href: 'https://nittt.nta.ac.in/', label: 'nittt.nta.ac.in' } },
  { tag: 'EXAM SCHEDULE', title: 'Exam Schedule - Oct-Dec 2026 Semester Candidates', color: 'linear-gradient(135deg,#713f12,#ca8a04)', points: ['Tentative Exam Dates: 5, 6, 12 & 13 February 2027 (Fridays & Saturdays).', 'Final dates will be confirmed by NTA / NITTT. Please check the official portal for updates.'], schedule: true },
  { tag: 'PRO-NITTT', title: 'Crack All 8 Modules with Pro-NITTT', color: 'linear-gradient(135deg,#831843,#db2777)', points: ['Best and easy way to crack all 8 modules is by using Pro-NITTT.', 'MindMaps, FlashCards, CheatSheets, Summaries, PPTs, Podcasts and Comic Stories for every module.', '20Qs Practice Quizzes and 100Qs Grand Tests for Technical Teachers.'], cta: true },
  { tag: 'LEADERBOARD', title: '🏆 Top Learners Leaderboard', color: 'linear-gradient(135deg,#713f12,#d97706 55%,#db2777)', points: ['Practice quizzes and Grand Tests to earn leaderboard points.', 'Your best scores count, so every improvement moves you up.', 'See the Top 10 Technical Teachers on the home page.'], cta: true },
  { tag: 'GRAND TEST POWER', title: 'Practice 5+ Grand Tests. Build 100% Pass Confidence!', color: 'linear-gradient(135deg,#7f1d1d,#dc2626 55%,#f97316)', points: ['Every Grand Test is 100 MCQs like the final exam pattern.', 'Weak topics are identified and shown again until you master them.', 'Practice, review explanations and improve your score step by step.'], cta: true },
  { tag: 'PODCAST LEARNING', title: '🎧 Listen to Every Module in 30 Minutes', color: 'linear-gradient(135deg,#0f766e,#0891b2 55%,#7c3aed)', points: ['Important points explained like a friendly teacher.', 'Listen while travelling, walking or doing home work.', 'Resume from where you stopped and control playback speed.'], cta: true },
  { tag: 'NEW - COMIC STORIES', title: '💬 Learn Every Chapter Like a Comic Story!', color: 'linear-gradient(135deg,#7c2d12,#db2777 52%,#7c3aed)', points: ['Full chapter coverage in colourful comic pages.', 'Read Part 1, Part 2 and more, page by page.', 'Part 1 is free in every module. Part 2 onwards opens with the Lifetime Pack.'], cta: true },
  { tag: 'NEW - INSTANT REVIEW', title: '⚡ See Correct Answer + Explanation Instantly!', color: 'linear-gradient(135deg,#713f12,#f59e0b 48%,#db2777)', points: ['In Practice Quizzes, select an answer and instantly see Correct or Wrong.', 'Read the explanation immediately and learn from every question.', 'Grand Tests stay in Exam Mode. Full Instant Review opens after submit.'], cta: true },
  { tag: 'LEARN ON THE GO', title: 'Learn Quickly and Easily, Freely and On the Go with Pro-NITTT', color: 'linear-gradient(135deg,#14532d,#16a34a)', points: ['Learn anytime, anywhere on your mobile.', 'Quick revision with FlashCards, MindMaps, CheatSheets and Summaries.', 'Practice on the go with 20Qs quizzes.', 'Perfect for busy Technical Teachers.'], cta: true }
]

const ALL_BANNER_ICONS = ['🌸', '👑', '📚', '🏅', '🎓', '📝', '⏱️', '🪪', '🗓️', '🚀', '🏆', '🔥', '🎧', '💬', '⚡', '📱']
const newYearActive = Date.now() <= new Date('2027-01-07T23:59:59+05:30').getTime()
const BANNERS = newYearActive ? ALL_BANNERS : ALL_BANNERS.slice(1)
const BANNER_ICONS = newYearActive ? ALL_BANNER_ICONS : ALL_BANNER_ICONS.slice(1)
function NewYearFlowers() {
  const flowers = useMemo(() => Array.from({ length: 28 }, (_, i) => ({
    id: i,
    icon: ['🌸', '🌼', '🌺', '✨', '🎉'][i % 5],
    left: (i * 37) % 100,
    size: 16 + (i % 5) * 5,
    duration: 9 + (i % 7) * 1.7,
    delay: -(i % 14) * 1.35,
    sway: 24 + (i % 6) * 9
  })), [])
  return <div className="new-year-flowers" aria-hidden="true">{flowers.map(f => <span key={f.id} style={{ left: f.left + '%', fontSize: f.size, animationDuration: f.duration + 's', animationDelay: f.delay + 's', '--sway': f.sway + 'px' }}>{f.icon}</span>)}</div>
}
const TAB_LABELS = { MindMap: '🌳 MindMap', FlashCards: '🃏 FlashCards', CheatSheets: '⚡ CheatSheets', Summary: '📘 Summary', PPTs: '🎞️ PPTs', Podcast: '🎧 Podcast', 'Summary Video': '🎬 Summary Video', Comics: '💬 Comics', 'Practice Quizzes': '📝 Practice Quizzes', 'Grand Test': '🏆 Grand Tests' }
const MODULE_ICONS = ['🧭', '🌿', '💬', '🧑‍🏫', '💻', '📊', '💡', '🏛️']

const FEEDBACK_CATEGORIES = [
  { value: 'Content', label: '📚 Content Feedback' },
  { value: 'Tests', label: '📝 Tests / Grand Tests' },
  { value: 'Payment Error', label: '💳 Payment Error' },
  { value: 'Technical Issue', label: '🛠️ Technical Issue' },
  { value: 'Suggestion', label: '💡 Suggestion' },
  { value: 'Other', label: '💬 Other Feedback' }
]
const FEEDBACK_STATUSES = [
  { value: 'new', label: '🆕 New' },
  { value: 'in_progress', label: '⏳ In Progress' },
  { value: 'resolved', label: '✅ Resolved' },
  { value: 'closed', label: '🔒 Closed' }
]
function feedbackCategoryLabel(value) { return FEEDBACK_CATEGORIES.find(x => x.value === value)?.label || value || 'Feedback' }
function feedbackStatusLabel(value) { return FEEDBACK_STATUSES.find(x => x.value === value)?.label || value || 'New' }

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

function normalizeHeader(v) { return txt(v).replace(/^\uFEFF/, '').toLowerCase().replace(/[^a-z0-9]+/g, '') }
function findHeaderIndex(headers, aliases) {
  for (const alias of aliases) {
    const index = headers.indexOf(alias)
    if (index >= 0) return index
  }
  return -1
}
function isQuestionIdText(v) { return /^(?:M\d+[-_ ]?Q[-_ ]?\d+|Q[-_ ]?\d+|QUESTION[-_ ]?\d+|\d+)$/i.test(txt(v)) }
function isValidQuestion(q) {
  return Boolean(q && txt(q.q).length >= 5 && !isQuestionIdText(q.q) && Array.isArray(q.options) && q.options.length === 4 && q.options.every(o => txt(o)) && Number.isInteger(q.answer) && q.answer >= 0 && q.answer <= 3)
}
function brokenQuestionCount(questions) { return (questions || []).filter(q => !isValidQuestion(q)).length }
function parseAnswerIndex(value, options) {
  const raw = txt(value)
  if (!raw) return -1
  const upper = raw.toUpperCase()
  if (/^[A-D]$/.test(upper)) return upper.charCodeAt(0) - 65
  const letterMatch = upper.match(/^(?:OPTION\s*)?\(?([A-D])\)?(?:\s*[.):-].*)?$/)
  if (letterMatch) return letterMatch[1].charCodeAt(0) - 65
  if (/^[1-4]$/.test(raw)) return Number(raw) - 1
  const numberMatch = upper.match(/^OPTION\s*([1-4])$/)
  if (numberMatch) return Number(numberMatch[1]) - 1
  const normalized = raw.replace(/^[A-D][.):-]\s*/i, '').trim().toLowerCase()
  return (options || []).findIndex(o => txt(o).toLowerCase() === normalized)
}
function questionColumnMap(row) {
  const headers = (row || []).map(normalizeHeader)
  const map = {
    id: findHeaderIndex(headers, ['questionid', 'qid', 'id', 'sno', 'serialno', 'questionno', 'qno']),
    module: findHeaderIndex(headers, ['module', 'moduleno', 'moduleid', 'modulecode']),
    setNo: findHeaderIndex(headers, ['setno', 'setnumber', 'grandtestno', 'grandtestnumber', 'gtno', 'testno', 'set']),
    unit: findHeaderIndex(headers, ['unit', 'unitname', 'unitno', 'unitnumber', 'unitcode']),
    topic: findHeaderIndex(headers, ['topic', 'topicname', 'subtopic', 'concept']),
    question: findHeaderIndex(headers, ['question', 'questionen', 'questiontext', 'questionstatement', 'mcq', 'qtext', 'ques', 'q']),
    optionA: findHeaderIndex(headers, ['optiona', 'optionaen', 'choicea', 'option1', 'choice1', 'answera', 'a']),
    optionB: findHeaderIndex(headers, ['optionb', 'optionben', 'choiceb', 'option2', 'choice2', 'answerb', 'b']),
    optionC: findHeaderIndex(headers, ['optionc', 'optioncen', 'choicec', 'option3', 'choice3', 'answerc', 'c']),
    optionD: findHeaderIndex(headers, ['optiond', 'optionden', 'choiced', 'option4', 'choice4', 'answerd', 'd']),
    answer: findHeaderIndex(headers, ['answer', 'correctanswer', 'correctoption', 'answerkey', 'correctchoice', 'correct', 'ans', 'key']),
    explanation: findHeaderIndex(headers, ['explanation', 'explanationen', 'rationale', 'solution', 'reason'])
  }
  return map.question >= 0 && [map.optionA, map.optionB, map.optionC, map.optionD].every(i => i >= 0) && map.answer >= 0 ? map : null
}
function looksLikeQuestionHeader(row) {
  const headers = (row || []).map(normalizeHeader)
  return headers.some(h => ['question', 'questionen', 'questiontext', 'optiona', 'optionb', 'optionc', 'optiond', 'correctoption', 'correctanswer', 'answerkey'].includes(h))
}
function detectQuestionColumns(rows) {
  for (let i = 0; i < Math.min(rows.length, 10); i++) {
    const map = questionColumnMap(rows[i])
    if (map) return { map, headerIndex: i, label: map.id >= 0 || map.module >= 0 || map.unit >= 0 ? 'Question ID / Module / Unit / Topic CSV' : 'Standard Question CSV' }
    if (looksLikeQuestionHeader(rows[i])) return { map: null, headerIndex: i, headers: rows[i], label: 'Unsupported CSV header' }
  }
  const r = rows[0] || []
  for (let answerIndex = 5; answerIndex < Math.min(r.length, 14); answerIndex++) {
    if (!/^[A-D]$/i.test(txt(r[answerIndex]))) continue
    const questionIndex = answerIndex - 5
    const question = txt(r[questionIndex])
    const options = r.slice(answerIndex - 4, answerIndex).map(txt)
    if (question.length >= 10 && !isQuestionIdText(question) && options.every(Boolean)) {
      return {
        map: {
          id: questionIndex > 0 ? 0 : -1, module: -1, setNo: -1, unit: -1,
          topic: questionIndex === 0 ? 7 : questionIndex === 1 ? 8 : questionIndex - 1,
          question: questionIndex, optionA: answerIndex - 4, optionB: answerIndex - 3,
          optionC: answerIndex - 2, optionD: answerIndex - 1, answer: answerIndex,
          explanation: answerIndex + 1 < r.length ? answerIndex + 1 : -1
        },
        headerIndex: -1, label: 'Headerless Question CSV'
      }
    }
  }
  return { map: { id: -1, module: -1, setNo: -1, unit: -1, topic: 7, question: 0, optionA: 1, optionB: 2, optionC: 3, optionD: 4, answer: 5, explanation: 6 }, headerIndex: -1, label: 'Simple Question CSV' }
}
function formatUnitLabel(v) {
  const t = txt(v)
  if (!t) return ''
  return /^\d+$/.test(t) ? 'Unit ' + t : t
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
function money(n) { return '₹' + Number(n || 0).toLocaleString('en-IN') }
function formatTime(sec) { const t = Math.max(0, Math.floor(Number(sec) || 0)); const h = Math.floor(t / 3600); const m = Math.floor((t % 3600) / 60); const ss = String(t % 60).padStart(2, '0'); return h ? h + ':' + String(m).padStart(2, '0') + ':' + ss : m + ':' + ss }
function quizAllowedSecondsFor(type) { return type === 'grand' ? 100 * 60 : 15 * 60 }
function quizAllowedLabel(type) { return type === 'grand' ? '100 mins' : '15 mins' }
function OfferPrice({ item, price: givenPrice, light = false }) {
  const price = givenPrice || PRICES[item]
  const off = price.mrp > price.offer ? Math.round((price.mrp - price.offer) / price.mrp * 100) : 0
  return <span className={'offer-price' + (light ? ' light' : '')}>{off > 0 && <s>{money(price.mrp)}</s>}<strong>{money(price.offer)}</strong>{off > 0 && <em>{off}% OFF</em>}</span>
}
function formatBytes(bytes) { const n = Number(bytes) || 0; return n >= 1048576 ? (n / 1048576).toFixed(1) + ' MB' : Math.round(n / 1024) + ' KB' }
const RESOURCE_LABELS = { questions: 'Quiz Questions CSV', resources: 'Resources Excel', podcast: '🎧 Podcast Audio', comics: '💬 Comic PDF' }
function detectFileModule(fileName) {
  const match = String(fileName || '').match(/(?:^|[_\-\s.])(?:module|mod|m)[\s_-]*([1-8])(?=$|[_\-\s.]|[A-Za-z])/i)
  return match ? Number(match[1]) : null
}
function detectFileSetNo(fileName) {
  const match = String(fileName || '').match(/(?:^|[_\-\s.])(?:grand[\s_-]*test|set|gt|test)[\s_-]*0*(\d{1,3})(?=$|[_\-\s.]|[A-Za-z])/i)
  return match ? Number(match[1]) : null
}
function normalizeFileNameKey(fileName) {
  return String(fileName || '').toLowerCase().replace(/\.csv$/i, '').replace(/[^a-z0-9]+/g, '')
}
function resourceCounts(data) {
  const r = data || {}
  return { FlashCards: r.flashcards?.length || 0, Slides: r.slides?.length || 0, Summary: r.summary?.length || 0, CheatSheet: r.cheatsheet?.length || 0, MindMap: r.mindmap?.length || 0 }
}
function resourceItemCount(data) { return Object.values(resourceCounts(data)).reduce((sum, n) => sum + n, 0) }
function formatDateTime(value) { return value ? new Date(value).toLocaleString('en-IN') : 'Before tracker' }
function unlockAmount(key) {
  if (key === 'all-modules-pack') return 1999
  if (/^module-\d+-pack$/.test(key || '')) return 299
  if (/-grand\d*$/.test(key || '')) return 49
  if (/-quiz\d+$/.test(key || '')) return 10
  return 0
}
function planLabel(key) {
  if (key === 'all-modules-pack') return 'All 8 Modules Pack'
  const pack = String(key || '').match(/^module-(\d+)-pack$/); if (pack) return 'Module ' + pack[1] + ' Pack'
  const grand = String(key || '').match(/^(\d+)-grand(\d+)?$/); if (grand) return 'Module ' + grand[1] + ' Grand Test ' + (grand[2] || 1)
  const quiz = String(key || '').match(/^(\d+)-quiz(\d+)$/); if (quiz) return 'Module ' + quiz[1] + ' Quiz ' + quiz[2]
  return key || '-'
}
function questionKey(moduleId, q) { return moduleId + ':' + txt(q?.q).toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim().slice(0, 110) }
function exactQuestionKey(moduleId, q) { return moduleId + ':' + txt(q?.q).toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim() }
function questionTopic(q, moduleId, index = 0) {
  if (txt(q?.topic)) return txt(q.topic)
  const mod = MODULES.find(m => m.id === moduleId) || MODULES[0]
  const text = (txt(q?.q) + ' ' + txt(q?.explanation)).toLowerCase()
  let best = ''; let bestScore = 0
  mod.topics.forEach(topic => {
    const words = topic.toLowerCase().split(/[^a-z]+/).filter(w => w.length > 3)
    const score = words.reduce((sum, w) => sum + (text.includes(w) ? 1 : 0), 0) + (text.includes(topic.toLowerCase()) ? 3 : 0)
    if (score > bestScore) { bestScore = score; best = topic }
  })
  return bestScore ? best : mod.topics[index % mod.topics.length]
}
function moduleProgress(data, moduleId) {
  if (!data) return 0
  const attempts = data.attempts || []
  const quizzes = Math.min(5, new Set(attempts.filter(a => a.moduleId === moduleId && a.type === 'quiz').map(a => a.quizNo)).size)
  const grand = Math.min(5, new Set(attempts.filter(a => a.moduleId === moduleId && a.type === 'grand').map(a => a.quizNo || 1)).size) * 4
  const flash = Math.min(10, (data.flashViewed || {})[moduleId] || 0)
  const resources = Math.min(6, (data.resourcesViewed || []).filter(r => r.startsWith(moduleId + ':')).length) * 2
  return Math.min(100, Math.round(quizzes * 12 + grand + flash + resources))
}

function practiceRange(setNo) { const start = (Number(setNo) - 1) * 5 + 1; return [start, start + 4] }
function grandUnlockKey(moduleId, setNo) { return Number(setNo) === 1 ? moduleId + '-grand' : moduleId + '-grand' + setNo }
function historySetNo(row) { return Number(row?.set_no || row?.counts?.SetNo || row?.counts?.PartNo || row?.counts?.set_no || (row?.resource_type === 'questions' || row?.resource_type === 'comics' ? 1 : 0)) }
function detectComicPart(fileName) {
  const match = String(fileName || '').match(/(?:^|[^a-z])part[\s_-]*0*(\d{1,2})(?![0-9])/i)
  return match ? Number(match[1]) : null
}
function sortComicParts(parts) {
  return [...(parts || [])].sort((a, b) => Number(a.part_no || 0) - Number(b.part_no || 0))
}
function comicResumeKey(moduleId) { return 'pronittt_comic_part_' + moduleId }


function setPageSeo({ title, description, path }) {
  document.title = title
  const url = 'https://pro-nittt.in' + path
  const setAttr = (selector, attr, value) => { const el = document.querySelector(selector); if (el) el.setAttribute(attr, value) }
  setAttr('meta[name="description"]', 'content', description)
  setAttr('link[rel="canonical"]', 'href', url)
  setAttr('link[hreflang="en-IN"]', 'href', url)
  setAttr('meta[property="og:title"]', 'content', title)
  setAttr('meta[property="og:description"]', 'content', description)
  setAttr('meta[property="og:url"]', 'content', url)
  setAttr('meta[name="twitter:title"]', 'content', title)
  setAttr('meta[name="twitter:description"]', 'content', description)
}

function LegalPage({ type }) {
  const titles = { privacy: 'Privacy Policy', terms: 'Terms of Service', refund: 'Refund and Cancellation Policy', contact: 'Contact Us', grievance: 'Grievance Policy', about: 'About Us', pricing: 'Pricing', faq: 'Frequently Asked Questions' }
  useEffect(() => { setPageSeo({ title: (titles[type] || 'Privacy Policy') + ' | Pro-NITTT', description: (titles[type] || 'Privacy Policy') + ' of Pro-NITTT. Learn. Revise. Succeed. NITTT 8 modules preparation for Technical Teachers. Support: ' + CONTACT_EMAIL, path: '/' + type }) }, [type])
  return (<div><header className="header"><button className="logo" onClick={() => { window.location.href = '/' }}><strong>Pro-NITTT</strong><span>FOR TECHNICAL FACULTY - 8 MODULES</span><small className="logo-tagline">LEARN. REVISE. SUCCEED.</small></button></header>
    <main className="wrap"><div className="card" style={{ maxWidth: 820, margin: '30px auto' }}>
      <h1>{titles[type] || 'Privacy Policy'}</h1>
      <p className="muted">Pro-NITTT - Last updated: 31 December 2026</p>
      {type === 'privacy' && (<>
        <h3>Information we collect</h3><p>When you sign in with Google, we receive your name and email address. You may optionally add your mobile or WhatsApp number, department, college, city, state and teaching experience. We also save your learning progress, quiz attempts and unlocked tests.</p>
        <h3>How we use information</h3><p>We use this information to provide your Pro-NITTT account, save your progress across devices, unlock purchased quizzes and tests, improve learning content and contact you about the service.</p>
        <h3>Payments</h3><p>Payments are made through UPI apps or our payment gateway partners. Pro-NITTT does not collect or store your UPI PIN, bank password or card details.</p>
        <h3>Leaderboard</h3><p>To motivate learners, the public leaderboard may show your display name in short form, department, leaderboard points, attempts and best Grand Test score. Your email, mobile number and college are not shown on the leaderboard.</p>
        <h3>Emails</h3><p>We may send account emails such as a welcome message, Grand Test result, pack activation confirmation and progress reminders to your registered email address. Progress reminder emails include an unsubscribe link. You can also contact us to stop reminder emails.</p>
        <h3>Sharing</h3><p>We do not sell your personal information. Data is stored using Supabase and the website is hosted on Vercel. Transactional emails are delivered through our email service provider.</p>
        <h3>Your choices</h3><p>You can update your profile in the app. For account or data deletion requests, contact us by email.</p>
      </>)}
      {type === 'terms' && (<>
        <h3>Service</h3><p>Pro-NITTT provides learning resources, practice quizzes and grand tests to help Technical Teachers prepare for the 8 AICTE NITTT modules.</p>
        <h3>Statutory Disclaimer</h3><p>Pro-NITTT is an independent open Technical Teachers guidance companion and study partner for the 8 modules. It is not affiliated with, sponsored by, authorized by, or an official unit of AICTE, NITTT, NITTTR, NTA, or the Ministry of Education. Always confirm official notifications, dates and rules on the official websites.</p>
        <h3>Account</h3><p>You are responsible for keeping your Google account secure and for activity under your Pro-NITTT account.</p>
        <h3>Paid tests and lifetime packs</h3><p>Some practice quizzes and grand tests are unlocked after payment. Launch offer prices are Practice Quiz ₹10 (regular ₹20), Grand Test ₹49 (regular ₹99), single-module pack ₹299 (regular ₹599) and all-8-modules pack ₹1,999 (regular ₹3,999). Packs have lifetime validity for the purchased Pro-NITTT content and unlimited quiz attempts. Offer prices may change in future. If a paid test does not unlock, contact us with your registered email and payment details.</p>
        <h3>Refunds and cancellation</h3><p>Please read our <a href="/refund">Refund and Cancellation Policy</a>. In short, duplicate payments and payments where access could not be activated are eligible for activation or refund, while digital access that has been unlocked and used is not refundable.</p>
        <h3>Content use</h3><p>Learning content is for viewing and listening inside Pro-NITTT for your personal exam preparation only. Downloading, copying, printing, recording, reselling or publicly redistributing Pro-NITTT content is not permitted.</p>
      </>)}
      {type === 'refund' && (<>
        <h3>Payment issue? Start here</h3><p>If your amount was deducted but your quiz, Grand Test or pack did not unlock, please do not pay again. Email <a href={'mailto:' + CONTACT_EMAIL}>{CONTACT_EMAIL}</a> from your registered email address with your payment amount, payment date and UPI transaction or UTR details. We will verify the payment and activate your access. If activation is not possible, we will refund the amount as explained below.</p>
        <h3>Digital service</h3><p>Pro-NITTT provides digital learning access such as practice quizzes, Grand Tests and lifetime packs. Access is activated on your registered Pro-NITTT account after successful payment.</p>
        <h3>When a refund is given</h3><p>A refund or activation will be provided if you were charged twice for the same purchase, or if your payment was successful but the purchased quiz, Grand Test or pack could not be activated on your account. If you purchased a wrong module pack by mistake and have not used it, contact us within 7 days of payment and we will help you correct it.</p>
        <h3>When a refund is not given</h3><p>Because this is digital access, refunds are not provided after the purchased quiz, Grand Test or pack has been unlocked and used, or for change of mind after activation. Lifetime packs remain active on your account with unlimited attempts.</p>
        <h3>How to request</h3><p>Email us from your registered email address with your name, payment amount, payment date and UPI transaction or UTR details. We will verify the payment and either activate your access or process the eligible refund.</p>
        <h3>Refund timeline</h3><p>Approved refunds are sent back to the original payment source within 7 to 10 working days, depending on your bank or UPI app.</p>
        <h3>Cancellation</h3><p>There is no subscription or auto-debit in Pro-NITTT, so there is nothing to cancel for future charges. Every purchase is a one-time payment made by you.</p>
      </>)}
      {type === 'contact' && (<>
        <h3>Support email</h3><p>For account, payment, content or technical support, email us at <a href={'mailto:' + CONTACT_EMAIL}>{CONTACT_EMAIL}</a>. We usually reply within 24 to 48 working hours.</p>
        <h3>Payment issues</h3><p>If a paid quiz, Grand Test or pack did not unlock, please include your registered email address, payment amount, payment date and UPI transaction or UTR details in your email so we can activate your access quickly.</p>
        <h3>Feedback inside the app</h3><p>After signing in, you can also use the Feedback option inside Pro-NITTT for content corrections, test issues, payment errors and suggestions.</p>
        <h3>Enterprise details</h3><p>Pro-NITTT is operated by UNIQUEPROTECH.<br />Udyam Registration Number: UDYAM-TS-084115720<br />Website: <a href="https://pro-nittt.in">pro-nittt.in</a></p>
      </>)}
      {type === 'grievance' && (<>
        <h3>How to raise a grievance</h3><p>If you have a complaint about payment, access, content or our service, email <a href={'mailto:' + CONTACT_EMAIL}>{CONTACT_EMAIL}</a> with the word Grievance in the subject line. Please include your registered email address, a clear description of the issue and, for payment complaints, the payment amount, payment date and UPI transaction or UTR details.</p>
        <h3>What happens next</h3><p>We will acknowledge your grievance within 48 working hours. We aim to resolve grievances within 15 working days. If more time is needed, we will inform you by email.</p>
        <h3>Payment grievances</h3><p>For amount deducted but access not activated, duplicate payment or refund related complaints, please also read our <a href="/refund">Refund and Cancellation Policy</a>. Eligible refunds are sent to the original payment source within 7 to 10 working days after approval.</p>
        <h3>Enterprise details</h3><p>Pro-NITTT is operated by UNIQUEPROTECH.<br />Udyam Registration Number: UDYAM-TS-084115720<br />Website: <a href="https://pro-nittt.in">pro-nittt.in</a></p>
      </>)}
      {type === 'about' && (<>
        <p className="about-tagline">LEARN. REVISE. SUCCEED.</p>
        <h3>Who we are</h3><p>Pro-NITTT is an independent learning platform created to help Technical Teachers prepare for all 8 AICTE NITTT modules in a simple, enjoyable and affordable way. Pro-NITTT is operated by UNIQUEPROTECH.</p>
        <h3>What we offer</h3><p>For every module, Pro-NITTT provides comic stories, MindMaps, FlashCards, Cheat Sheets, presentations, podcasts, summary videos, 20Qs Practice Quizzes with Instant Review explanations and 5+ Grand Tests of 100Qs each. Learners can track progress, accuracy and weak topics inside the app.</p>
        <h3>How our material is prepared</h3><p>Our learning material and tests are prepared using the original NITTT syllabus and previous year questions pattern, so that practice stays close to the real examination.</p>
        <h3>Our promise</h3><p>Start free, learn at your own pace on mobile or computer, and pay only for the quiz, Grand Test or pack you need. There is no subscription and no auto-debit.</p>
        <h3>Enterprise details</h3><p>Pro-NITTT is operated by UNIQUEPROTECH.<br />Udyam Registration Number: UDYAM-TS-084115720<br />Website: <a href="https://pro-nittt.in">pro-nittt.in</a></p>
        <h3>Statutory Disclaimer</h3><p>Pro-NITTT is an independent open Technical Teachers guidance companion and study partner for the 8 modules. It is not affiliated with, sponsored by, authorized by, or an official unit of AICTE, NITTT, NITTTR, NTA, or the Ministry of Education. Always confirm official notifications, dates and rules on the official websites.</p>
      </>)}
      {type === 'pricing' && (<>
        <h3>Simple, one-time pricing</h3><p>Start free. Pay only for what you need. There is no subscription, no auto-debit and no hidden charge. Packs have lifetime validity for the purchased Pro-NITTT content with unlimited quiz attempts.</p>
        <div className="pricing-table">
          <div><strong>Practice Quiz (20Qs)</strong><span><s>₹20</s> <b>₹10</b></span></div>
          <div><strong>Grand Test (100Qs)</strong><span><s>₹99</s> <b>₹49</b></span></div>
          <div><strong>Single Module Pack</strong><span><s>₹599</s> <b>₹299</b></span></div>
          <div><strong>All 8 Modules Pack</strong><span><s>₹3,999</s> <b>₹1,999</b></span></div>
        </div>
        <p className="muted">Launch offer prices with 50% off. Offer prices may change in future, but packs already purchased remain active on your account.</p>
        <h3>What is free?</h3><p>You can sign in free, explore the modules, read Comic Part 1 and start learning before paying anything.</p>
        <h3>Payment and refund</h3><p>If your amount was deducted but access did not unlock, please do not pay again. Read our <a href="/refund">Refund and Cancellation Policy</a> or email us with your UPI transaction or UTR details and we will activate your access or refund the eligible amount.</p>
      </>)}
      {type === 'faq' && (<>
        <div className="faq-list">
        <details><summary>Can I start free?</summary><p>Yes. Sign in free, explore all 8 modules and read Comic Part 1 before paying anything.</p></details>
        <details><summary>Which modules are covered?</summary><p>All 8 AICTE NITTT modules, from Orientation towards Technical Education to Institutional Management and Administrative Procedures.</p></details>
        <details><summary>What is Instant Review?</summary><p>In Practice Quizzes, as soon as you select an option you immediately see the correct answer with explanation, so you learn while practicing.</p></details>
        <details><summary>How many Grand Tests are there?</summary><p>Each module is designed with 5+ Grand Tests of 100Qs each, prepared from the syllabus and previous papers pattern.</p></details>
        <details><summary>What are the prices?</summary><p>Launch offer: Practice Quiz ₹10, Grand Test ₹49, Single Module Pack ₹299 and All 8 Modules Pack ₹1,999. See our <a href="/pricing">Pricing</a> page.</p></details>
        <details><summary>I paid but my test did not unlock. What should I do?</summary><p>Please do not pay again. Email <a href={'mailto:' + CONTACT_EMAIL}>{CONTACT_EMAIL}</a> from your registered email with payment amount, date and UPI transaction or UTR details. We will activate your access.</p></details>
        <details><summary>Can I get a refund?</summary><p>Duplicate payments and payments where access could not be activated are eligible for activation or refund. Please read our <a href="/refund">Refund and Cancellation Policy</a>.</p></details>
        <details><summary>Can I use Pro-NITTT like an app?</summary><p>Yes. Use the Install Pro-NITTT App button in the footer to add it to your mobile home screen.</p></details>
        <details><summary>Is Pro-NITTT an official AICTE or NITTT website?</summary><p>No. Pro-NITTT is an independent study companion for Technical Teachers. Always confirm official notifications and dates on official websites.</p></details>
        </div>
      </>)}
      <h3>Contact</h3><p>Email: <a href={'mailto:' + CONTACT_EMAIL}>{CONTACT_EMAIL}</a></p>
      <p><strong>© {new Date().getFullYear()} Pro-NITTT. All Rights Reserved.</strong><br />Udyam Registration Number: UDYAM-TS-084115720<br />Name of Enterprise: UNIQUEPROTECH</p>
      <p><a href="/">Back to Pro-NITTT Home</a></p>
    </div></main></div>)
}

export default function App() {
  if (window.location.pathname === '/privacy') return <LegalPage type="privacy" />
  if (window.location.pathname === '/terms') return <LegalPage type="terms" />
  if (window.location.pathname === '/refund') return <LegalPage type="refund" />
  if (window.location.pathname === '/contact') return <LegalPage type="contact" />
  if (window.location.pathname === '/grievance') return <LegalPage type="grievance" />
  if (window.location.pathname === '/about') return <LegalPage type="about" />
  if (window.location.pathname === '/pricing') return <LegalPage type="pricing" />
  if (window.location.pathname === '/faq') return <LegalPage type="faq" />
  const [isAdminRoute] = useState(() => window.location.pathname.replace(/\/$/, '') === '/admin' || window.location.hash === '#/admin')
  useEffect(() => { if (window.location.pathname === '/') setPageSeo({ title: 'Pro-NITTT | NITTT 8 Modules Mock Tests & Previous Papers', description: 'Learn. Revise. Succeed. Pro-NITTT offers NITTT 8 modules comic stories, Instant Review, MindMaps, FlashCards, podcasts, mock tests, previous papers practice, 20Qs quizzes and 5+ Grand Tests per module.', path: '/' }) }, [])
  const [user, setUser] = useState(null)
  const [authLoading, setAuthLoading] = useState(true)
  const [profile, setProfile] = useState(null)
  const [attempts, setAttempts] = useState([])
  const [unlocks, setUnlocks] = useState({})
  const [flashViewed, setFlashViewed] = useState({})
  const [resourcesViewed, setResourcesViewed] = useState([])
  const [bank, setBank] = useState(() => load('pronittt_questions_v2', {}))
  const [questionSets, setQuestionSets] = useState({})
  const [questionSetsError, setQuestionSetsError] = useState('')
  const [resourcesData, setResourcesData] = useState(() => load('pronittt_resources_v2', {}))
  const [contentMeta, setContentMeta] = useState({ questions: {}, resources: {}, podcasts: {}, comics: {} })
  const [view, setView] = useState('home')
  const [bannerIdx, setBannerIdx] = useState(0)
  const bannerSwipeRef = useRef(null)
  const [authOpen, setAuthOpen] = useState(false)
  const [authEmail, setAuthEmail] = useState('')
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  const [selectedModule, setSelectedModule] = useState(MODULES[0])
  const [activeTab, setActiveTab] = useState('MindMap')
  const [flashIdx, setFlashIdx] = useState(0)
  const [flipped, setFlipped] = useState(false)
  const [slideIdx, setSlideIdx] = useState(0)
  const [slidePlaying, setSlidePlaying] = useState(false)
  const [openBranches, setOpenBranches] = useState({})
  const [openSubs, setOpenSubs] = useState({})
  const [musicOn, setMusicOn] = useState(() => load('pronittt_music', false))
  const [musicPlaying, setMusicPlaying] = useState(false)
  const musicRef = useRef(null)
  const [quiz, setQuiz] = useState(null)
  const [quizNow, setQuizNow] = useState(Date.now())
  const [reviewFilter, setReviewFilter] = useState('all')
  const [payment, setPayment] = useState(null)
  const [couponInput, setCouponInput] = useState('')
  const [phonePeCopied, setPhonePeCopied] = useState(false)
  const [profileForm, setProfileForm] = useState({})
  const [isAdmin, setIsAdmin] = useState(false)
  const [adminChecked, setAdminChecked] = useState(false)
  const [adminTab, setAdminTab] = useState('Statistics')
  const [adminModule, setAdminModule] = useState(1)
  const [pending, setPending] = useState(null)
  const [adminProfiles, setAdminProfiles] = useState([])
  const [memberSearch, setMemberSearch] = useState('')
  const [activitySearch, setActivitySearch] = useState('')
  const [activityActionFilter, setActivityActionFilter] = useState('all')
  const [siteSettings, setSiteSettings] = useState({ announcement: DEFAULT_ANNOUNCEMENT, offer: DEFAULT_OFFER })
  const [settingsError, setSettingsError] = useState('')
  const [announcementForm, setAnnouncementForm] = useState(DEFAULT_ANNOUNCEMENT)
  const [offerForm, setOfferForm] = useState(DEFAULT_OFFER)
  const [settingsBusy, setSettingsBusy] = useState('')
  const [bulkEmailForm, setBulkEmailForm] = useState({ audience: 'all', subject: '', message: '', ctaText: 'Open Pro-NITTT', ctaUrl: '' })
  const [bulkEmailBusy, setBulkEmailBusy] = useState(false)
  const [bulkEmailResult, setBulkEmailResult] = useState('')
  const liveOffer = { ...DEFAULT_OFFER, ...(siteSettings.offer || {}) }
  const livePrices = {
    quiz: { mrp: Number(liveOffer.quizMrp) || PRICES.quiz.mrp, offer: liveOffer.enabled ? (Number(liveOffer.quizPrice) || PRICES.quiz.offer) : (Number(liveOffer.quizMrp) || PRICES.quiz.mrp) },
    grand: { mrp: Number(liveOffer.grandMrp) || PRICES.grand.mrp, offer: liveOffer.enabled ? (Number(liveOffer.grandPrice) || PRICES.grand.offer) : (Number(liveOffer.grandMrp) || PRICES.grand.mrp) },
    module: { mrp: Number(liveOffer.moduleMrp) || PRICES.module.mrp, offer: liveOffer.enabled ? (Number(liveOffer.modulePrice) || PRICES.module.offer) : (Number(liveOffer.moduleMrp) || PRICES.module.mrp) },
    all: { mrp: Number(liveOffer.allMrp) || PRICES.all.mrp, offer: liveOffer.enabled ? (Number(liveOffer.allPrice) || PRICES.all.offer) : (Number(liveOffer.allMrp) || PRICES.all.mrp) }
  }
  const liveBanners = buildLiveBanners(siteSettings.announcement, siteSettings.offer)
  const announcementActive = announcementIsActive(siteSettings.announcement)
  function couponEligible(pay) {
    if (!pay || !liveOffer.couponEnabled || !String(liveOffer.couponCode || '').trim()) return false
    if (String(couponInput || '').trim().toUpperCase() !== String(liveOffer.couponCode).trim().toUpperCase()) return false
    if (liveOffer.couponApplies === 'all') return true
    if (liveOffer.couponApplies === 'module') return pay.type === 'module-pack'
    if (liveOffer.couponApplies === 'allpack') return pay.type === 'all-pack'
    return String(pay.type || '').includes('pack')
  }
  function paymentDiscount(pay) { return couponEligible(pay) ? Math.round(Number(pay.amount || 0) * Math.min(90, Math.max(0, Number(liveOffer.couponPercent) || 0)) / 100) : 0 }
  function paymentPayable(pay) { return Math.max(1, Number(pay?.amount || 0) - paymentDiscount(pay)) }
  const [adminAttempts, setAdminAttempts] = useState([])
  const [adminProgress, setAdminProgress] = useState([])
  const [adminActivities, setAdminActivities] = useState([])
  const [adminUnlocks, setAdminUnlocks] = useState([])
  const [adminPayments, setAdminPayments] = useState([])
  const [feedbackOpen, setFeedbackOpen] = useState(false)
  const [feedbackForm, setFeedbackForm] = useState({ category: 'Content', moduleId: '', rating: 5, subject: '', message: '', mobile: '', context: '' })
  const [feedbackSubmitting, setFeedbackSubmitting] = useState(false)
  const [feedbackError, setFeedbackError] = useState('')
  const [myFeedback, setMyFeedback] = useState([])
  const [installPrompt, setInstallPrompt] = useState(null)
  const [installHelpOpen, setInstallHelpOpen] = useState(false)
  const [appInstalled, setAppInstalled] = useState(false)
  const [adminFeedback, setAdminFeedback] = useState([])
  const [feedbackTableError, setFeedbackTableError] = useState('')
  const [feedbackCategoryFilter, setFeedbackCategoryFilter] = useState('all')
  const [feedbackStatusFilter, setFeedbackStatusFilter] = useState('all')
  const [feedbackModuleFilter, setFeedbackModuleFilter] = useState('all')
  const [feedbackSearch, setFeedbackSearch] = useState('')
  const [feedbackBusyId, setFeedbackBusyId] = useState(null)
  const [feedbackNotes, setFeedbackNotes] = useState({})
  const [adminUnlockGrants, setAdminUnlockGrants] = useState([])
  const [unlockAuditError, setUnlockAuditError] = useState('')
  const [unlockUserId, setUnlockUserId] = useState('')
  const [unlockSearch, setUnlockSearch] = useState('')
  const [unlockType, setUnlockType] = useState('grand')
  const [unlockModule, setUnlockModule] = useState(1)
  const [unlockSetNo, setUnlockSetNo] = useState(1)
  const [unlockQuizNo, setUnlockQuizNo] = useState(1)
  const [unlockReason, setUnlockReason] = useState('Payment verified')
  const [unlockNote, setUnlockNote] = useState('')
  const [unlockBusy, setUnlockBusy] = useState(false)
  const [uploadHistory, setUploadHistory] = useState([])
  const [uploadHistoryError, setUploadHistoryError] = useState('')
  const [historyModule, setHistoryModule] = useState('all')
  const [historyType, setHistoryType] = useState('all')
  const [historyStatus, setHistoryStatus] = useState('all')
  const [historySearch, setHistorySearch] = useState('')
  const [deleteTarget, setDeleteTarget] = useState(null)
  const [historyBusy, setHistoryBusy] = useState(false)
  const [pendingMismatchConfirm, setPendingMismatchConfirm] = useState(false)
  const [bulkPending, setBulkPending] = useState(null)
  const [bulkBusy, setBulkBusy] = useState(false)
  const [bulkProgress, setBulkProgress] = useState(null)
  const [bulkMismatchConfirm, setBulkMismatchConfirm] = useState(false)
  const [renumberBusy, setRenumberBusy] = useState(false)
  const [podcastMismatchConfirm, setPodcastMismatchConfirm] = useState(false)
  const [comics, setComics] = useState({})
  const [comicsError, setComicsError] = useState('')
  const [comicFiles, setComicFiles] = useState([])
  const [comicPartNo, setComicPartNo] = useState(1)
  const [comicUploading, setComicUploading] = useState(false)
  const [comicMismatchConfirm, setComicMismatchConfirm] = useState(false)
  const [comicIdx, setComicIdx] = useState(0)
  const [comicZoom, setComicZoom] = useState(100)
  const [comicPage, setComicPage] = useState(1)
  const [comicPageCount, setComicPageCount] = useState(0)
  const [comicPdfLoading, setComicPdfLoading] = useState(false)
  const [comicPdfError, setComicPdfError] = useState('')
  const [comicReaderWidth, setComicReaderWidth] = useState(0)
  const [comicReaderHeight, setComicReaderHeight] = useState(0)
  const [comicFsControls, setComicFsControls] = useState(false)
  const [leaderboard, setLeaderboard] = useState([])
  const [weakAttempts, setWeakAttempts] = useState([])
  const [packModule, setPackModule] = useState(1)
  const [podcasts, setPodcasts] = useState({})
  const [summaryVideos, setSummaryVideos] = useState({})
  const [summaryVideosError, setSummaryVideosError] = useState('')
  const [videoLink, setVideoLink] = useState('')
  const [videoUploading, setVideoUploading] = useState(false)
  const [podcastFile, setPodcastFile] = useState(null)
  const [podcastTitle, setPodcastTitle] = useState('')
  const [podcastDesc, setPodcastDesc] = useState('')
  const [podcastDuration, setPodcastDuration] = useState(0)
  const [podcastUploading, setPodcastUploading] = useState(false)
  const [podcastRate, setPodcastRate] = useState(1)
  const [podcastPos, setPodcastPos] = useState(0)
  const [podcastDur, setPodcastDur] = useState(0)
  const audioRef = useRef(null)
  const comicReaderRef = useRef(null)
  const comicCanvasRef = useRef(null)
  const comicPageScrollRef = useRef(null)
  const comicDocRef = useRef(null)
  const comicRenderTaskRef = useRef(null)
  const comicGestureRef = useRef(null)
  const comicLastTouchRef = useRef(0)
  const flashStageRef = useRef(null)
  const slideStageRef = useRef(null)
  const stageTouchXRef = useRef(null)
  const stageSwipeAtRef = useRef(0)
  const [comicExpanded, setComicExpanded] = useState(false)
  const [comicFullscreen, setComicFullscreen] = useState(false)
  const [immersiveKind, setImmersiveKind] = useState(null)
  const [immersiveExpanded, setImmersiveExpanded] = useState(false)

  const member = useMemo(() => user ? {
    id: user.id, email: user.email,
    name: profile?.name || user.user_metadata?.full_name || user.user_metadata?.name || '', avatar: user.user_metadata?.avatar_url || user.user_metadata?.picture || '',
    mobile: profile?.mobile || '', nitttId: profile?.nittt_id || '', dept: profile?.dept || '', college: profile?.college || '',
    city: profile?.city || '', state: profile?.state || '', exp: profile?.exp || '',
    attempts, unlocked: unlocks, flashViewed, resourcesViewed
  } : null, [user, profile, attempts, unlocks, flashViewed, resourcesViewed])

  const quizAllowedSeconds = quiz ? (quiz.allowedSeconds || quizAllowedSecondsFor(quiz.type)) : 0
  const quizPhase = quiz ? (quiz.submitted ? 'submitted' : (quiz.phase || 'ready')) : 'ready'
  const quizElapsedSeconds = quiz ? (quiz.submitted ? Number(quiz.durationSeconds || 0) : Math.max(0, Number(quiz.elapsedBaseSeconds || 0) + (quizPhase === 'running' && quiz.segmentStartedAt ? Math.floor((quizNow - quiz.segmentStartedAt) / 1000) : 0))) : 0
  const quizRemainingSeconds = Math.max(0, quizAllowedSeconds - quizElapsedSeconds)
  const quizExtraSeconds = quiz ? (quiz.submitted ? Number(quiz.extraSeconds ?? Math.max(0, quizElapsedSeconds - quizAllowedSeconds)) : Math.max(0, quizElapsedSeconds - quizAllowedSeconds)) : 0
  const quizOvertime = Boolean(quiz && quizPhase !== 'ready' && (quizExtraSeconds > 0 || (!quiz.submitted && quizElapsedSeconds >= quizAllowedSeconds)))
  const quizAnsweredCount = quiz ? Object.keys(quiz.answers || {}).length : 0
  const quizInstantReview = Boolean(quiz?.instantReview && quiz?.type !== 'grand')
  const quizLiveCorrect = quiz ? quiz.questions.reduce((sum, q, i) => sum + ((quiz.submitted || quiz.revealed?.[i]) && quiz.answers[i] === q.answer ? 1 : 0), 0) : 0
  const quizLiveWrong = quiz ? quiz.questions.reduce((sum, q, i) => sum + ((quiz.submitted || quiz.revealed?.[i]) && quiz.answers[i] !== undefined && quiz.answers[i] !== q.answer ? 1 : 0), 0) : 0
  const quizCorrectCount = quiz ? (quiz.submitted ? quiz.score : quizLiveCorrect) : 0
  const quizWrongCount = quiz ? quiz.questions.reduce((sum, q, i) => sum + (quiz.answers[i] !== undefined && quiz.answers[i] !== q.answer ? 1 : 0), 0) : 0
  const quizUnattemptedCount = quiz ? Math.max(0, quiz.questions.length - quizAnsweredCount) : 0
  const quizReviewItems = quiz ? quiz.questions.map((q, i) => ({ q, i })).filter(({ q, i }) => !quiz.submitted || reviewFilter === 'all' || (reviewFilter === 'correct' && quiz.answers[i] === q.answer) || (reviewFilter === 'wrong' && quiz.answers[i] !== undefined && quiz.answers[i] !== q.answer) || (reviewFilter === 'unattempted' && quiz.answers[i] === undefined)) : []

  useEffect(() => save('pronittt_questions_v2', bank), [bank])
  useEffect(() => save('pronittt_resources_v2', resourcesData), [resourcesData])
  useEffect(() => { const t = setInterval(() => setBannerIdx(i => (i + 1) % liveBanners.length), 7000); return () => clearInterval(t) }, [bannerIdx, liveBanners.length])
  useEffect(() => {
    if (isAdminRoute) return
    document.body.classList.add('learner-protected')
    const allow = target => Boolean(target?.closest?.('input, textarea, select, [contenteditable="true"], [data-allow-copy]'))
    const blockMenu = event => { if (!allow(event.target)) event.preventDefault() }
    const blockCopy = event => { if (!allow(event.target)) event.preventDefault() }
    const blockDrag = event => { if (!allow(event.target)) event.preventDefault() }
    const blockKeys = event => {
      const key = String(event.key || '').toLowerCase()
      if ((event.ctrlKey || event.metaKey) && ['p', 's', 'u'].includes(key) && !allow(event.target)) event.preventDefault()
    }
    document.addEventListener('contextmenu', blockMenu)
    document.addEventListener('copy', blockCopy)
    document.addEventListener('cut', blockCopy)
    document.addEventListener('dragstart', blockDrag)
    document.addEventListener('keydown', blockKeys)
    return () => {
      document.body.classList.remove('learner-protected')
      document.removeEventListener('contextmenu', blockMenu)
      document.removeEventListener('copy', blockCopy)
      document.removeEventListener('cut', blockCopy)
      document.removeEventListener('dragstart', blockDrag)
      document.removeEventListener('keydown', blockKeys)
    }
  }, [isAdminRoute])
  useEffect(() => {
    const onFullscreen = () => { const fs = Boolean(document.fullscreenElement); setComicFullscreen(fs); if (!fs) { setComicZoom(100); setComicFsControls(false); setImmersiveKind(null); setImmersiveExpanded(false) } }
    document.addEventListener('fullscreenchange', onFullscreen)
    return () => document.removeEventListener('fullscreenchange', onFullscreen)
  }, [])
  useEffect(() => {
    if (!(comicFullscreen || comicExpanded) || !comicFsControls) return
    const t = setTimeout(() => setComicFsControls(false), 3000)
    return () => clearTimeout(t)
  }, [comicFullscreen, comicExpanded, comicFsControls])
  useEffect(() => {
    document.body.classList.toggle('comic-expanded-open', comicExpanded || immersiveExpanded)
    return () => document.body.classList.remove('comic-expanded-open')
  }, [comicExpanded, immersiveExpanded])
  useEffect(() => {
    const standalone = window.matchMedia?.('(display-mode: standalone)').matches || window.navigator.standalone === true
    if (standalone) setAppInstalled(true)
    const onBeforeInstallPrompt = event => { event.preventDefault(); setInstallPrompt(event) }
    const onAppInstalled = () => { setAppInstalled(true); setInstallPrompt(null); setInstallHelpOpen(false) }
    window.addEventListener('beforeinstallprompt', onBeforeInstallPrompt)
    window.addEventListener('appinstalled', onAppInstalled)
    return () => { window.removeEventListener('beforeinstallprompt', onBeforeInstallPrompt); window.removeEventListener('appinstalled', onAppInstalled) }
  }, [])
  useEffect(() => {
    if (view !== 'quiz' || !quiz || quiz.submitted || quiz.phase !== 'running') return
    setQuizNow(Date.now())
    const t = setInterval(() => setQuizNow(Date.now()), 1000)
    return () => clearInterval(t)
  }, [view, quiz?.phase, quiz?.segmentStartedAt, quiz?.submitted])
  async function installApp() {
    if (appInstalled) return
    if (!installPrompt) { setInstallHelpOpen(true); return }
    installPrompt.prompt()
    const choice = await installPrompt.userChoice.catch(() => null)
    setInstallPrompt(null)
    if (choice?.outcome === 'accepted') setAppInstalled(true)
  }

  useEffect(() => { loadContent() }, [])
  useEffect(() => { setCouponInput('') }, [payment?.key])
  async function loadContent() {
    if (!supabase) return
    try {
      const settings = await supabase.from('pronittt_site_settings').select('*')
      if (!settings.error) {
        const next = { announcement: DEFAULT_ANNOUNCEMENT, offer: DEFAULT_OFFER }
        ;(settings.data || []).forEach(row => { if (row.key === 'announcement') next.announcement = { ...DEFAULT_ANNOUNCEMENT, ...(row.value || {}) }; if (row.key === 'offer') next.offer = { ...DEFAULT_OFFER, ...(row.value || {}) } })
        setSiteSettings(next); setAnnouncementForm(next.announcement); setOfferForm(next.offer); setSettingsError('')
      } else {
        setSettingsError('Announcement / Offer settings table is not ready. Run supabase-update-v8-9-26-admin-tools.sql in Supabase SQL Editor, then refresh Admin.')
      }
      const q = await supabase.from('module_questions').select('*')
      if (!q.error) {
        const next = {}; const meta = {}
        ;(q.data || []).forEach(r => { next[r.module_id] = r.questions; meta[r.module_id] = r.updated_at })
        setBank(next); setContentMeta(prev => ({ ...prev, questions: meta }))
      }
      const qs = await supabase.from('module_question_sets').select('*').order('module_id', { ascending: true }).order('set_no', { ascending: true })
      if (!qs.error) {
        const grouped = {}
        ;(qs.data || []).forEach(row => { grouped[row.module_id] = [...(grouped[row.module_id] || []), row] })
        setQuestionSets(grouped); setQuestionSetsError('')
      } else {
        setQuestionSetsError('Multi Grand Test table is not ready. Run supabase-update-v7-multi-grand-tests.sql in Supabase SQL Editor, then refresh.')
      }
      const lb = await supabase.from('leaderboard').select('*').order('points', { ascending: false }).limit(10)
      if (lb.data) setLeaderboard(lb.data)
      const pod = await supabase.from('module_podcasts').select('*')
      if (!pod.error) { const next = {}; const meta = {}; (pod.data || []).forEach(row => { next[row.module_id] = row; meta[row.module_id] = row.updated_at }); setPodcasts(next); setContentMeta(prev => ({ ...prev, podcasts: meta })) }
      const comic = await supabase.from('module_comics').select('*').order('module_id', { ascending: true }).order('part_no', { ascending: true })
      if (!comic.error) {
        const next = {}; const meta = {}
        ;(comic.data || []).forEach(row => { if (!next[row.module_id]) next[row.module_id] = []; next[row.module_id].push(row); if (!meta[row.module_id] || String(row.updated_at || '') > String(meta[row.module_id])) meta[row.module_id] = row.updated_at })
        Object.keys(next).forEach(k => { next[k] = sortComicParts(next[k]) })
        setComics(next); setComicsError(''); setContentMeta(prev => ({ ...prev, comics: meta }))
      } else {
        setComicsError('Comics are not ready in Supabase yet. Run supabase-update-v8-9-comics.sql once, then refresh.')
      }
      const vid = await supabase.from('module_summary_videos').select('*')
      if (!vid.error) {
        const next = {}; (vid.data || []).forEach(row => { next[row.module_id] = row })
        setSummaryVideos(next); setSummaryVideosError('')
      } else {
        setSummaryVideosError('Summary Video is not ready in Supabase yet. Run supabase-update-v8-9-9-summary-video.sql once, then refresh.')
      }
      const r = await supabase.from('module_resources').select('*')
      if (!r.error) {
        const next = {}; const meta = {}
        ;(r.data || []).forEach(row => { next[row.module_id] = row.resources; meta[row.module_id] = row.updated_at })
        setResourcesData(next); setContentMeta(prev => ({ ...prev, resources: meta }))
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

  useEffect(() => { if (user) { loadUserData(user); checkAdmin(user) } else { setProfile(null); setAttempts([]); setUnlocks({}); setWeakAttempts([]); setIsAdmin(false); setAdminChecked(false) } }, [user?.id])

  async function loadUserData(u) {
    const cache = load('pronittt_user_' + u.id, {})
    setAttempts(cache.attempts || []); setUnlocks(cache.unlocks || {}); setWeakAttempts(cache.weakAttempts || [])
    setFlashViewed(cache.flashViewed || {}); setResourcesViewed(cache.resourcesViewed || [])
    if (!supabase) return
    try {
      let p = await supabase.from('profiles').select('*').eq('id', u.id).maybeSingle()
      let isNewProfile = false
      if (!p.data && !p.error) {
        const inserted = await supabase.from('profiles').upsert({ id: u.id, email: u.email, name: u.user_metadata?.full_name || u.user_metadata?.name || '' }).select().maybeSingle()
        p = inserted
        isNewProfile = Boolean(inserted.data)
      }
      const profileCreatedAt = p.data?.created_at ? new Date(p.data.created_at).getTime() : 0
      const isRecentProfile = profileCreatedAt && (Date.now() - profileCreatedAt < 7 * 24 * 60 * 60 * 1000)
      if (isNewProfile || isRecentProfile) sendEmailEvent('welcome', { name: u.user_metadata?.full_name || u.user_metadata?.name || '' })
      if (p.data) setProfile(p.data)
      const a = await supabase.from('attempts').select('*').eq('user_id', u.id).order('created_at', { ascending: false })
      if (a.data) setAttempts(a.data.map(x => ({ moduleId: x.module_id, type: x.type, quizNo: x.quiz_no, score: x.score, total: x.total, date: x.created_at, durationSeconds: x.duration_seconds, allowedSeconds: x.allowed_seconds, extraSeconds: x.extra_seconds })))
      const un = await supabase.from('unlocks').select('*').eq('user_id', u.id)
      if (un.data) { const obj = {}; un.data.forEach(x => { obj[x.unlock_key] = true }); setUnlocks(obj) }
      const qa = await supabase.from('question_attempts').select('*').eq('user_id', u.id).order('created_at', { ascending: false }).limit(2000)
      if (qa.data) setWeakAttempts(qa.data.map(x => ({ moduleId: x.module_id, topic: x.topic, questionKey: x.question_key, question: x.question, correct: x.correct, date: x.created_at })))
      const pr = await supabase.from('user_progress').select('*').eq('user_id', u.id).maybeSingle()
      if (pr.data) { setFlashViewed(pr.data.flash_viewed || {}); setResourcesViewed(pr.data.resources_viewed || []) }
      const fb = await supabase.from('feedback').select('*').eq('user_id', u.id).order('created_at', { ascending: false }).limit(20)
      if (!fb.error) { setMyFeedback(fb.data || []); setFeedbackTableError('') }
      else setFeedbackTableError('Feedback table is not ready. Admin should run supabase-update-v8-feedback-unlock.sql in Supabase SQL Editor.')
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
  useEffect(() => {
    const current = podcasts[adminModule]
    setPodcastFile(null); setPodcastDuration(0)
    setPodcastTitle(current?.title || 'Module ' + adminModule + ' Podcast - Important Points in 30 Minutes')
    setPodcastDesc(current?.description || 'Listen to all important points of Module ' + adminModule + ' on the go.')
  }, [adminModule, podcasts[adminModule]?.updated_at])
  useEffect(() => { setVideoLink(summaryVideos[adminModule]?.youtube_url || '') }, [adminModule, summaryVideos[adminModule]?.updated_at])
  async function saveSiteSetting(key, value, label) {
    if (!supabase) return
    setSettingsBusy(key); setError(''); setMessage('')
    const { error: err } = await supabase.from('pronittt_site_settings').upsert({ key, value, updated_at: new Date().toISOString(), updated_by: user?.email || '' })
    setSettingsBusy('')
    if (err) { setError(label + ' save failed: ' + err.message + ' Run supabase-update-v8-9-26-admin-tools.sql in Supabase SQL Editor, then try again.'); return }
    setSiteSettings(prev => ({ ...prev, [key]: value })); setSettingsError('')
    setMessage('✅ ' + label + ' saved. Learner side updated immediately.')
    logActivity('Admin ' + label, JSON.stringify(value).slice(0, 180))
  }
  function saveAnnouncement() {
    const value = { ...announcementForm, title: String(announcementForm.title || '').trim(), tag: String(announcementForm.tag || '📢 ANNOUNCEMENT').trim() }
    if (value.enabled && !value.title) { setError('Announcement title ivvu baby, title lekunda banner kanipinchadu.'); return }
    saveSiteSetting('announcement', value, 'Announcement')
  }
  function saveOffer() {
    const num = (v, fallback) => Math.max(0, Number(v) || fallback)
    const value = { ...offerForm, label: String(offerForm.label || 'LAUNCH OFFER').trim().toUpperCase(), quizMrp: num(offerForm.quizMrp, 20), quizPrice: num(offerForm.quizPrice, 10), grandMrp: num(offerForm.grandMrp, 99), grandPrice: num(offerForm.grandPrice, 49), moduleMrp: num(offerForm.moduleMrp, 599), modulePrice: num(offerForm.modulePrice, 299), allMrp: num(offerForm.allMrp, 3999), allPrice: num(offerForm.allPrice, 1999), couponCode: String(offerForm.couponCode || '').trim().toUpperCase(), couponPercent: Math.min(90, Math.max(0, Number(offerForm.couponPercent) || 0)) }
    if (value.couponEnabled && !value.couponCode) { setError('Coupon ON chesav, coupon code kuda ivvu baby.'); return }
    setOfferForm(value)
    saveSiteSetting('offer', value, 'Offer / Coupon')
  }
  async function sendBulkEmail(testOnly) {
    if (!bulkEmailForm.subject.trim() || !bulkEmailForm.message.trim()) { setError('Bulk email ki Subject + Message rendu ivvu baby.'); return }
    if (!testOnly && !window.confirm('Send this email to ' + bulkEmailForm.audience + ' users? Brevo daily limit kuda chusko baby.')) return
    setBulkEmailBusy(true); setBulkEmailResult(''); setError('')
    try {
      const { data } = await supabase.auth.getSession()
      const token = data.session?.access_token
      const res = await fetch('/api/bulk-email', { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + token }, body: JSON.stringify({ ...bulkEmailForm, audience: testOnly ? 'test' : bulkEmailForm.audience, campaignId: Date.now() }) })
      const out = await res.json().catch(() => ({}))
      if (!res.ok) throw new Error(out.error || ('Email API error ' + res.status))
      setBulkEmailResult('✅ Sent: ' + out.sent + ' • Failed: ' + out.failed + ' • Skipped (unsubscribed/no email): ' + out.skipped + ' • Total selected: ' + out.total + (out.capped ? ' • Note: one send max ' + out.capped + ' emails, migilina vallaki malli send cheyyi.' : ''))
      logActivity('Admin bulk email', bulkEmailForm.subject + ' • audience ' + (testOnly ? 'test' : bulkEmailForm.audience) + ' • sent ' + out.sent)
    } catch (err) {
      setError('Bulk email failed: ' + err.message)
    }
    setBulkEmailBusy(false)
  }
  async function loadAdminData() {
    if (!supabase) return
    try {
      const p = await supabase.from('profiles').select('*').order('created_at', { ascending: false }); if (p.data) setAdminProfiles(p.data)
      const a = await supabase.from('attempts').select('*').order('created_at', { ascending: false }); if (a.data) setAdminAttempts(a.data)
      const pr = await supabase.from('user_progress').select('*'); if (pr.data) setAdminProgress(pr.data)
      const ac = await supabase.from('activities').select('*').order('created_at', { ascending: false }).limit(500); if (ac.data) setAdminActivities(ac.data)
      const un = await supabase.from('unlocks').select('*').order('created_at', { ascending: false }); if (un.data) setAdminUnlocks(un.data)
      const pay = await supabase.from('payments').select('*').order('created_at', { ascending: false }); if (pay.data) setAdminPayments(pay.data)
      const fb = await supabase.from('feedback').select('*').order('created_at', { ascending: false }).limit(1000)
      if (!fb.error) { setAdminFeedback(fb.data || []); setFeedbackTableError('') }
      else setFeedbackTableError('Feedback table is not ready. Run supabase-update-v8-feedback-unlock.sql in Supabase SQL Editor, then refresh Admin.')
      const grants = await supabase.from('unlock_grants').select('*').order('created_at', { ascending: false }).limit(200)
      if (!grants.error) { setAdminUnlockGrants(grants.data || []); setUnlockAuditError('') }
      else setUnlockAuditError('Unlock audit table is not ready. Run supabase-update-v8-feedback-unlock.sql in Supabase SQL Editor.')
      await loadContent()
      await refreshUploadHistory()
    } catch {}
  }

  async function refreshUploadHistory() {
    if (!supabase) return []
    const { data, error: err } = await supabase
      .from('upload_history')
      .select('id,module_id,resource_type,file_name,item_count,counts,status,action,storage_path,uploaded_by,has_snapshot,created_at,updated_at,deleted_at,notes')
      .order('created_at', { ascending: false })
      .limit(500)
    if (err) {
      setUploadHistoryError('Upload History table is not ready. Run supabase-update-v7-multi-grand-tests.sql in Supabase SQL Editor, then refresh Admin.')
      return []
    }
    setUploadHistoryError('')
    setUploadHistory(data || [])
    return data || []
  }
  function rawQuestionSets(moduleId) {
    return [...(questionSets[moduleId] || [])].sort((a, b) => Number(a.set_no) - Number(b.set_no))
  }
  function activeQuestionSets(moduleId, includeSample = false) {
    const raw = rawQuestionSets(moduleId)
    const rows = raw.filter(row => row.status !== 'deleted' && row.status !== 'renumbering' && Array.isArray(row.questions) && row.questions.length)
      .map(row => ({ ...row, set_no: Number(row.set_no), title: row.title || 'Grand Test ' + row.set_no }))
    if (!rows.some(row => row.set_no === 1) && !raw.some(row => Number(row.set_no) === 1) && bank[moduleId]?.length) {
      rows.push({ module_id: moduleId, set_no: 1, title: 'Grand Test 1', file_name: 'Existing Questions CSV', questions: bank[moduleId], question_count: bank[moduleId].length, status: 'active', updated_at: contentMeta.questions[moduleId] || null, legacy: true })
    }
    rows.sort((a, b) => a.set_no - b.set_no)
    if (!rows.length && includeSample) {
      const mod = MODULES.find(m => m.id === moduleId)
      return [{ module_id: moduleId, set_no: 1, title: 'Grand Test 1', file_name: 'Sample Questions', questions: sampleQuestions(mod), question_count: 100, status: 'active', sample: true }]
    }
    return rows
  }
  function smallestMissingSetNo(nums) {
    const used = new Set((nums || []).map(n => Number(n)).filter(n => n > 0))
    let next = 1
    while (used.has(next)) next += 1
    return next
  }
  function nextQuestionSetNo(moduleId) {
    // Deleted placeholders must not push the next upload forward.
    // Example: active GT2-GT6 + GT8, missing GT1/GT7 -> generic next upload fills GT1.
    return smallestMissingSetNo(activeQuestionSets(moduleId).map(row => row.set_no))
  }
  function plannedNewSetNo(moduleId, declaredSetNo, usedNums = null) {
    const used = new Set(usedNums || activeQuestionSets(moduleId).map(row => row.set_no))
    const declared = Number(declaredSetNo) || 0
    // Respect the Set number in the file name / CSV when that GT number is free.
    // This is the root fix: M5_Set1_Questions.csv must become GT1, never GT8.
    if (declared > 0 && !used.has(declared)) return declared
    return smallestMissingSetNo([...used])
  }
  function grandTestNumberPlan(moduleId, sets = activeQuestionSets(moduleId)) {
    const sorted = [...(sets || [])].sort((a, b) => Number(a.set_no) - Number(b.set_no))
    const count = sorted.length
    const currentNos = sorted.map(set => Number(set.set_no))
    const fileNos = sorted.map(set => detectFileSetNo(set.file_name))
    const fileNosUsable = count > 0 && fileNos.every(n => n >= 1 && n <= count) && new Set(fileNos).size === count
    const targets = fileNosUsable ? fileNos : sorted.map((set, index) => index + 1)
    const moves = sorted.map((set, index) => ({ set, from: Number(set.set_no), to: targets[index], fileName: set.file_name || '' })).filter(move => move.from !== move.to)
    const maxNo = Math.max(count, ...currentNos, 0)
    const missingNos = []
    for (let n = 1; n <= maxNo; n++) if (!currentNos.includes(n)) missingNos.push(n)
    return { moduleId, sets: sorted, count, currentNos, targets, moves, missingNos, uneven: moves.length > 0, nextNo: smallestMissingSetNo(currentNos), finalNextNo: count + 1 }
  }
  function questionSetFor(moduleId, setNo) {
    return activeQuestionSets(moduleId, true).find(row => row.set_no === Number(setNo)) || activeQuestionSets(moduleId, true)[0]
  }
  function allModuleQuestions(moduleId) {
    const sets = activeQuestionSets(moduleId, true)
    return sets.flatMap(set => set.questions.map((q, i) => ({ ...q, moduleId, setNo: set.set_no, topic: questionTopic(q, moduleId, i), questionKey: questionKey(moduleId, q) })))
  }
  function upsertQuestionSetState(row) {
    setQuestionSets(prev => {
      const rows = [...(prev[row.module_id] || []).filter(x => Number(x.set_no) !== Number(row.set_no)), row]
        .sort((a, b) => Number(a.set_no) - Number(b.set_no))
      return { ...prev, [row.module_id]: rows }
    })
  }
  function mergeQuestionSetRows(rows) {
    setQuestionSets(prev => {
      const next = { ...prev }
      ;(rows || []).forEach(row => {
        const current = [...(next[row.module_id] || [])].filter(x => Number(x.set_no) !== Number(row.set_no))
        current.push(row)
        current.sort((a, b) => Number(a.set_no) - Number(b.set_no))
        next[row.module_id] = current
      })
      return next
    })
  }

  async function fixGrandTestNumbers(moduleId, options = {}) {
    if (!supabase) throw new Error('Supabase is not configured. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in Vercel.')
    const selectCols = 'module_id,set_no,title,file_name,questions,question_count,status,created_at,updated_at'
    let latest = await supabase.from('module_question_sets').select(selectCols).eq('module_id', moduleId)
    if (latest.error) throw new Error('Grand Test number check failed: ' + latest.error.message + ' Please run supabase-update-v7-multi-grand-tests.sql and check admin email.')
    let rawRows = latest.data || []
    // Resume a previous interrupted renumber, if any temporary rows remain.
    const renumberingRows = rawRows.filter(row => row.status === 'renumbering')
    for (const row of renumberingRows) {
      const match = String(row.title || '').match(/GT(\d+)\s+to\s+GT(\d+)/i)
      const to = match ? Number(match[2]) : Number(row.set_no) - 900
      if (!to || to < 1) continue
      const resumed = await supabase.from('module_question_sets').upsert({ module_id: moduleId, set_no: to, title: 'Grand Test ' + to, file_name: row.file_name, questions: row.questions, question_count: row.question_count || row.questions?.length || 0, status: 'active', updated_at: new Date().toISOString(), updated_by: user?.email || '' }, { onConflict: 'module_id,set_no' })
      if (resumed.error) throw new Error('Previous Grand Test renumber resume failed: ' + resumed.error.message)
      const cleaned = await supabase.from('module_question_sets').delete().eq('module_id', moduleId).eq('set_no', row.set_no)
      if (cleaned.error) throw new Error('Previous Grand Test renumber cleanup failed: ' + cleaned.error.message)
    }
    if (renumberingRows.length) {
      latest = await supabase.from('module_question_sets').select(selectCols).eq('module_id', moduleId)
      if (latest.error) throw new Error('Grand Test number recheck failed: ' + latest.error.message)
      rawRows = latest.data || []
    }
    let sets = rawRows
      .filter(row => row.status !== 'deleted' && row.status !== 'renumbering' && Array.isArray(row.questions) && row.questions.length)
      .map(row => ({ ...row, set_no: Number(row.set_no), title: row.title || 'Grand Test ' + row.set_no }))
    if (!sets.some(row => row.set_no === 1) && !rawRows.some(row => Number(row.set_no) === 1) && bank[moduleId]?.length) {
      sets.push({ module_id: moduleId, set_no: 1, title: 'Grand Test 1', file_name: 'Existing Questions CSV', questions: bank[moduleId], question_count: bank[moduleId].length, status: 'active', updated_at: contentMeta.questions[moduleId] || null, legacy: true })
    }
    sets.sort((a, b) => a.set_no - b.set_no)
    const plan = grandTestNumberPlan(moduleId, sets)
    const deletedRows = rawRows.filter(row => row.status === 'deleted')
    if (!plan.moves.length && !deletedRows.length) {
      if (!options.quiet) setMessage('Module ' + moduleId + ' Grand Test numbers are already in sequence: ' + (plan.count ? 'GT1 to GT' + plan.count : 'no Grand Tests yet') + '. Next new upload = Grand Test ' + plan.finalNextNo + '.')
      return { moduleId, moves: [], count: plan.count, nextNo: plan.finalNextNo }
    }
    if (!options.skipConfirm) {
      const moveText = plan.moves.length
        ? plan.moves.map(move => 'GT' + move.from + ' → GT' + move.to + ' (' + (move.fileName || 'Questions CSV') + ', Practice Quiz ' + practiceRange(move.from).join('-') + ' → ' + practiceRange(move.to).join('-') + ')').join('\n')
        : 'No active Grand Test will move. Only old deleted placeholder number(s) will be cleaned: GT' + deletedRows.map(row => row.set_no).join(', GT')
      const ok = window.confirm('Fix Module ' + moduleId + ' Grand Test numbers?\n\nCurrent: ' + (plan.currentNos.length ? 'GT' + plan.currentNos.join(', GT') : 'None') + '\n' + moveText + '\n\nFinal sequence: ' + (plan.count ? 'GT1 to GT' + plan.count : 'None') + '\nNext new upload: Grand Test ' + plan.finalNextNo + '\n\nQuestions will not change. Learner attempts, unlocks, payments and Upload History for the moved Grand Test / Practice Quizzes will also move to the correct numbers.')
      if (!ok) return null
    }
    if (!options.quiet) { setRenumberBusy(true); setError(''); setMessage('') }
    const warnings = []
    try {
      const now = new Date().toISOString()
      // 1) Attempts first, so a retry can safely finish the question-set move.
      for (const move of plan.moves) {
        const swap = plan.currentNos.includes(move.to)
        const grandTarget = swap ? 9000 + move.to : move.to
        const grandUpdated = await supabase.from('attempts').update({ quiz_no: grandTarget }).eq('module_id', moduleId).eq('type', 'grand').eq('quiz_no', move.from)
        if (grandUpdated.error) throw new Error('Attempts update failed: ' + grandUpdated.error.message)
        const oldRange = practiceRange(move.from)
        const newRange = practiceRange(move.to)
        for (let offset = 0; offset < 5; offset++) {
          const quizTarget = swap ? 9000 + newRange[0] + offset : newRange[0] + offset
          const quizUpdated = await supabase.from('attempts').update({ quiz_no: quizTarget }).eq('module_id', moduleId).eq('type', 'quiz').eq('quiz_no', oldRange[0] + offset)
          if (quizUpdated.error) throw new Error('Practice Quiz attempts update failed: ' + quizUpdated.error.message)
        }
      }
      for (const move of plan.moves.filter(move => plan.currentNos.includes(move.to))) {
        const grandUpdated = await supabase.from('attempts').update({ quiz_no: move.to }).eq('module_id', moduleId).eq('type', 'grand').eq('quiz_no', 9000 + move.to)
        if (grandUpdated.error) throw new Error('Attempts final update failed: ' + grandUpdated.error.message)
        const newRange = practiceRange(move.to)
        for (let offset = 0; offset < 5; offset++) {
          const quizUpdated = await supabase.from('attempts').update({ quiz_no: newRange[0] + offset }).eq('module_id', moduleId).eq('type', 'quiz').eq('quiz_no', 9000 + newRange[0] + offset)
          if (quizUpdated.error) throw new Error('Practice Quiz attempts final update failed: ' + quizUpdated.error.message)
        }
      }
      // 2) Unlock keys: grand + its 5 practice quizzes.
      const keyMappings = []
      plan.moves.forEach(move => {
        keyMappings.push({ oldKey: grandUnlockKey(moduleId, move.from), newKey: grandUnlockKey(moduleId, move.to), tempKey: moduleId + '-renumber-grand-' + move.to, oldNo: move.from, newNo: move.to, kind: 'grand' })
        const oldRange = practiceRange(move.from)
        const newRange = practiceRange(move.to)
        for (let offset = 0; offset < 5; offset++) {
          keyMappings.push({ oldKey: moduleId + '-quiz' + (oldRange[0] + offset), newKey: moduleId + '-quiz' + (newRange[0] + offset), tempKey: moduleId + '-renumber-quiz-' + (newRange[0] + offset), oldNo: oldRange[0] + offset, newNo: newRange[0] + offset, kind: 'quiz' })
        }
      })
      if (keyMappings.length) {
        const unlockRes = await supabase.from('unlocks').select('user_id,unlock_key').like('unlock_key', moduleId + '-%')
        if (unlockRes.error) warnings.push('Unlocks: ' + unlockRes.error.message)
        else {
          const rows = unlockRes.data || []
          const existing = new Set(rows.map(row => row.user_id + '|' + row.unlock_key))
          for (const map of keyMappings) {
            for (const row of rows.filter(item => item.unlock_key === map.oldKey)) {
              const tempId = row.user_id + '|' + map.tempKey
              if (existing.has(tempId)) {
                const removed = await supabase.from('unlocks').delete().eq('user_id', row.user_id).eq('unlock_key', map.oldKey)
                if (removed.error) throw new Error('Unlock cleanup failed: ' + removed.error.message)
              } else {
                const moved = await supabase.from('unlocks').update({ unlock_key: map.tempKey }).eq('user_id', row.user_id).eq('unlock_key', map.oldKey)
                if (moved.error) throw new Error('Unlock update failed: ' + moved.error.message)
                existing.add(tempId)
              }
              existing.delete(row.user_id + '|' + map.oldKey)
            }
          }
          for (const map of keyMappings) {
            const tempRows = rows.filter(item => item.unlock_key === map.oldKey)
            for (const row of tempRows) {
              const finalId = row.user_id + '|' + map.newKey
              if (existing.has(finalId)) {
                const removed = await supabase.from('unlocks').delete().eq('user_id', row.user_id).eq('unlock_key', map.tempKey)
                if (removed.error) throw new Error('Unlock merge failed: ' + removed.error.message)
              } else {
                const moved = await supabase.from('unlocks').update({ unlock_key: map.newKey }).eq('user_id', row.user_id).eq('unlock_key', map.tempKey)
                if (moved.error) throw new Error('Unlock final update failed: ' + moved.error.message)
                existing.add(finalId)
              }
              existing.delete(row.user_id + '|' + map.tempKey)
            }
          }
        }
        const paymentRes = await supabase.from('payments').select('id,plan_key,title').eq('module_id', moduleId)
        if (!paymentRes.error) {
          const paymentRows = paymentRes.data || []
          for (const map of keyMappings) {
            for (const row of paymentRows.filter(item => item.plan_key === map.oldKey)) {
              const moved = await supabase.from('payments').update({ plan_key: map.tempKey }).eq('id', row.id)
              if (moved.error) warnings.push('Payment key: ' + moved.error.message)
            }
          }
          for (const map of keyMappings) {
            for (const row of paymentRows.filter(item => item.plan_key === map.oldKey)) {
              let title = row.title || ''
              if (map.kind === 'grand') title = title.replace(new RegExp('Grand Test ' + map.oldNo + '\\b'), 'Grand Test ' + map.newNo)
              else title = title.replace(new RegExp('(Practice )?Quiz ' + map.oldNo + '\\b'), '$1Quiz ' + map.newNo)
              const moved = await supabase.from('payments').update({ plan_key: map.newKey, title }).eq('id', row.id)
              if (moved.error) warnings.push('Payment final key: ' + moved.error.message)
            }
          }
        }
      }
      // 3) Upload History active row + old versions of the same file.
      if (plan.moves.length) {
        const historyRes = await supabase.from('upload_history').select('id,file_name,counts,status').eq('module_id', moduleId).eq('resource_type', 'questions').limit(1000)
        if (historyRes.error) warnings.push('Upload History: ' + historyRes.error.message)
        else {
          const historyRows = historyRes.data || []
          const selected = []
          plan.moves.forEach(move => {
            historyRows.forEach(row => {
              const sameSet = historySetNo(row) === move.from
              const sameFile = txt(row.file_name).toLowerCase() === txt(move.fileName).toLowerCase()
              if ((row.status === 'active' && sameSet) || (row.status !== 'active' && sameSet && sameFile)) selected.push({ row, move })
            })
          })
          for (const item of selected) {
            const range = practiceRange(item.move.to)
            const targetSetNo = item.row.status === 'active' ? 900 + item.move.to : item.move.to
            const updated = await supabase.from('upload_history').update({ counts: { ...(item.row.counts || {}), GrandTest: targetSetNo, SetNo: targetSetNo, PracticeQuizzes: range[0] + '-' + range[1], RenumberedFrom: item.move.from }, updated_at: now }).eq('id', item.row.id)
            if (updated.error) warnings.push('Upload History: ' + updated.error.message)
          }
          for (const item of selected.filter(item => item.row.status === 'active')) {
            const range = practiceRange(item.move.to)
            const updated = await supabase.from('upload_history').update({ counts: { ...(item.row.counts || {}), GrandTest: item.move.to, SetNo: item.move.to, PracticeQuizzes: range[0] + '-' + range[1], RenumberedFrom: item.move.from }, updated_at: now }).eq('id', item.row.id)
            if (updated.error) warnings.push('Upload History final: ' + updated.error.message)
          }
        }
      }
      // 4) Question sets. Direct move when target is missing; temporary row only for swaps.
      for (const move of plan.moves) {
        const swap = plan.currentNos.includes(move.to)
        const row = swap
          ? { module_id: moduleId, set_no: 900 + move.to, title: 'Renumbering GT' + move.from + ' to GT' + move.to, file_name: move.set.file_name, questions: move.set.questions, question_count: move.set.questions.length, status: 'renumbering', updated_at: now, updated_by: user?.email || '' }
          : { module_id: moduleId, set_no: move.to, title: 'Grand Test ' + move.to, file_name: move.set.file_name, questions: move.set.questions, question_count: move.set.questions.length, status: 'active', updated_at: now, updated_by: user?.email || '' }
        const saved = await supabase.from('module_question_sets').upsert(row, { onConflict: 'module_id,set_no' })
        if (saved.error) throw new Error('Grand Test move failed: ' + saved.error.message)
      }
      for (const move of plan.moves) {
        if (move.set.legacy) continue
        const removed = await supabase.from('module_question_sets').delete().eq('module_id', moduleId).eq('set_no', move.from)
        if (removed.error) throw new Error('Old Grand Test number cleanup failed: ' + removed.error.message)
      }
      for (const move of plan.moves.filter(move => plan.currentNos.includes(move.to))) {
        const saved = await supabase.from('module_question_sets').upsert({ module_id: moduleId, set_no: move.to, title: 'Grand Test ' + move.to, file_name: move.set.file_name, questions: move.set.questions, question_count: move.set.questions.length, status: 'active', updated_at: now, updated_by: user?.email || '' }, { onConflict: 'module_id,set_no' })
        if (saved.error) throw new Error('Grand Test final move failed: ' + saved.error.message)
        const cleaned = await supabase.from('module_question_sets').delete().eq('module_id', moduleId).eq('set_no', 900 + move.to)
        if (cleaned.error) warnings.push('Temporary renumber row cleanup: ' + cleaned.error.message)
      }
      const deletedCleanup = await supabase.from('module_question_sets').delete().eq('module_id', moduleId).eq('status', 'deleted')
      if (deletedCleanup.error) warnings.push('Deleted placeholder cleanup: ' + deletedCleanup.error.message)
      const finalSets = plan.sets.map((set, index) => ({ ...set, set_no: plan.targets[index] }))
      const gt1 = finalSets.find(set => set.set_no === 1)
      if (gt1) {
        const mirror = await supabase.from('module_questions').upsert({ module_id: moduleId, questions: gt1.questions, updated_at: now, updated_by: user?.email || '' })
        if (mirror.error) warnings.push('Grand Test 1 mirror: ' + mirror.error.message)
        else {
          setBank(prev => ({ ...prev, [moduleId]: gt1.questions }))
          setContentMeta(prev => ({ ...prev, questions: { ...prev.questions, [moduleId]: now } }))
        }
      } else {
        const mirror = await supabase.from('module_questions').delete().eq('module_id', moduleId)
        if (mirror.error) warnings.push('Grand Test 1 mirror cleanup: ' + mirror.error.message)
      }
      await loadAdminData()
      const result = { moduleId, moves: plan.moves, count: plan.count, nextNo: plan.finalNextNo }
      if (!options.quiet) {
        const moveText = plan.moves.length ? plan.moves.map(move => 'GT' + move.from + ' → GT' + move.to).join(', ') : 'deleted placeholder cleaned'
        setMessage('Module ' + moduleId + ' Grand Test numbers fixed successfully: ' + moveText + '. Final sequence: ' + (plan.count ? 'GT1 to GT' + plan.count + ', Practice Quiz 1 to ' + (plan.count * 5) : 'no Grand Tests') + '. Next new upload = Grand Test ' + plan.finalNextNo + '.' + (warnings.length ? ' Warning: ' + warnings.join(' | ') : ' Attempts, unlocks and Upload History also updated.'))
        logActivity('Grand Test numbers fixed', 'Module ' + moduleId + ': ' + moveText)
      }
      return result
    } catch (err) {
      if (!options.quiet) setError('Grand Test number fix failed: ' + (err.message || err) + ' Refresh Admin and click Fix again; the fix is safe to retry.')
      throw err
    } finally {
      if (!options.quiet) setRenumberBusy(false)
    }
  }
  async function fixAllGrandTestNumbers() {
    const uneven = MODULES.map(mod => ({ moduleId: mod.id, plan: grandTestNumberPlan(mod.id) })).filter(item => item.plan.uneven)
    if (!uneven.length) { setMessage('All modules Grand Test numbers are already in sequence.'); return }
    const summary = uneven.map(item => 'Module ' + item.moduleId + ': GT' + item.plan.currentNos.join(', GT') + ' → GT1-' + item.plan.count + ' (' + item.plan.moves.map(move => 'GT' + move.from + '→GT' + move.to).join(', ') + ')').join('\n')
    if (!window.confirm('Fix uneven Grand Test numbers in all modules?\n\n' + summary + '\n\nQuestions will not change. Attempts, unlocks, payments and Upload History will move with each Grand Test.')) return
    setRenumberBusy(true); setError(''); setMessage('')
    try {
      const results = []
      for (const item of uneven) results.push(await fixGrandTestNumbers(item.moduleId, { skipConfirm: true, quiet: true }))
      setMessage('All uneven Grand Test numbers fixed successfully. ' + results.map(result => 'Module ' + result.moduleId + ': GT1-' + result.count + ', next GT' + result.nextNo).join(' • ') + '.')
      logActivity('All Grand Test numbers fixed', summary.replace(/\n/g, ' | '))
    } catch (err) {
      setError('Fix all Grand Test numbers failed: ' + (err.message || err) + ' Refresh Admin and click Fix again; completed modules will stay fixed.')
    } finally {
      setRenumberBusy(false)
    }
  }
  function questionKeySet(moduleId, questions) {
    return new Set((questions || []).map(q => exactQuestionKey(moduleId, q)))
  }
  function commonKeyCount(first, second) {
    let common = 0
    const small = first.size <= second.size ? first : second
    const large = small === first ? second : first
    small.forEach(key => { if (large.has(key)) common++ })
    return common
  }
  function withBulkDuplicateErrors(items) {
    const next = (items || []).map(item => ({ ...item, errors: [...(item.baseErrors || item.errors || [])], warnings: [...(item.baseWarnings || item.warnings || [])] }))
    const seenNames = new Set()
    const seenTargets = new Set()
    next.forEach(item => {
      const nameKey = item.fileName.toLowerCase()
      if (seenNames.has(nameKey)) item.errors.push('Same file name selected more than once: ' + item.fileName + '. Keep only one copy.')
      else seenNames.add(nameKey)
      if (item.targetSetNo) {
        const targetKey = item.moduleId + '-' + item.targetSetNo
        if (seenTargets.has(targetKey)) item.errors.push('Module ' + item.moduleId + ' Grand Test ' + item.targetSetNo + ' is selected more than once for Bulk Replace. Keep only one CSV for this Grand Test.')
        else seenTargets.add(targetKey)
      }
    })
    for (let i = 0; i < next.length; i++) {
      for (let j = i + 1; j < next.length; j++) {
        if (next[i].moduleId !== next[j].moduleId) continue
        const common = commonKeyCount(next[i].keySet, next[j].keySet)
        if (common >= 90) next[j].errors.push('This CSV has ' + common + ' questions already present in selected file ' + next[i].fileName + '. Remove one duplicate file.')
      }
    }
    next.forEach(item => { item.errors = item.errors.slice(0, 20) })
    return next
  }
  function removeBulkItem(id) {
    if (bulkBusy) return
    setBulkPending(prev => {
      if (!prev) return null
      const items = withBulkDuplicateErrors(prev.items.filter(item => item.id !== id))
      return items.length ? { ...prev, items } : null
    })
    setBulkMismatchConfirm(false)
  }
  function currentSnapshot(moduleId, type, setNo = 1) {
    if (type === 'questions') return activeQuestionSets(moduleId).find(row => row.set_no === Number(setNo))?.questions || null
    if (type === 'resources') return resourceItemCount(resourcesData[moduleId]) ? resourcesData[moduleId] : null
    if (type === 'comics') return (comics[moduleId] || []).find(row => Number(row.part_no) === Number(setNo)) || null
    return podcasts[moduleId] || null
  }
  function currentCounts(moduleId, type, setNo = 1) {
    if (type === 'questions') { const range = practiceRange(setNo); return { Questions: currentSnapshot(moduleId, type, setNo)?.length || 0, GrandTest: Number(setNo), SetNo: Number(setNo), PracticeQuizzes: range[0] + '-' + range[1] } }
    if (type === 'resources') return resourceCounts(resourcesData[moduleId])
    if (type === 'comics') { const part = currentSnapshot(moduleId, type, setNo); return part ? { PartNo: Number(setNo), SetNo: Number(setNo) } : { PartNo: Number(setNo), SetNo: Number(setNo) } }
    const pod = podcasts[moduleId]
    return pod ? { Duration: formatTime(pod.duration_seconds) } : {}
  }
  function currentItemCount(moduleId, type, setNo = 1) {
    if (type === 'questions') return currentSnapshot(moduleId, type, setNo)?.length || 0
    if (type === 'resources') return resourceItemCount(resourcesData[moduleId])
    if (type === 'comics') return currentSnapshot(moduleId, type, setNo) ? 1 : 0
    return podcasts[moduleId] ? 1 : 0
  }
  function activeUploadFor(moduleId, type, rows = uploadHistory, setNo = 1) {
    const row = rows.find(x => x.module_id === moduleId && x.resource_type === type && x.status === 'active' && ((type !== 'questions' && type !== 'comics') || historySetNo(x) === Number(setNo)))
    if (row) return { ...row, set_no: historySetNo(row) }
    if (!currentSnapshot(moduleId, type, setNo)) return null
    const questionSet = type === 'questions' ? activeQuestionSets(moduleId).find(x => x.set_no === Number(setNo)) : null
    const comicPart = type === 'comics' ? currentSnapshot(moduleId, type, setNo) : null
    const updatedAt = type === 'questions' ? contentMeta.questions[moduleId] : type === 'resources' ? contentMeta.resources[moduleId] : type === 'comics' ? comicPart?.updated_at || contentMeta.comics?.[moduleId] : contentMeta.podcasts[moduleId] || podcasts[moduleId]?.updated_at
    return {
      id: 'existing-' + moduleId + '-' + type + (type === 'questions' || type === 'comics' ? '-set-' + setNo : ''),
      set_no: type === 'questions' || type === 'comics' ? Number(setNo) : undefined,
      module_id: moduleId,
      resource_type: type,
      file_name: type === 'podcast' ? (podcasts[moduleId]?.title || 'Existing podcast (before tracker)') : type === 'comics' ? (comicPart?.file_name || comicPart?.title || 'Existing Comic Part ' + setNo) : type === 'questions' ? (questionSet?.file_name || 'Existing Questions CSV') : 'Existing upload (before tracker)',
      item_count: currentItemCount(moduleId, type, setNo),
      counts: currentCounts(moduleId, type, setNo),
      status: 'active',
      action: 'existing',
      storage_path: type === 'comics' ? comicPart?.storage_path || null : podcasts[moduleId]?.storage_path || null,
      uploaded_by: '',
      has_snapshot: true,
      created_at: questionSet?.created_at || comicPart?.created_at || updatedAt || null,
      updated_at: questionSet?.updated_at || comicPart?.updated_at || updatedAt || null,
      existing: true
    }
  }
  function captureCurrentUpload(moduleId, type, setNo = 1) {
    const existing = activeUploadFor(moduleId, type, uploadHistory, setNo)
    return {
      snapshot: currentSnapshot(moduleId, type, setNo),
      file_name: existing?.file_name || 'Existing upload (before tracker)',
      item_count: currentItemCount(moduleId, type, setNo),
      counts: currentCounts(moduleId, type, setNo),
      created_at: existing?.created_at || null,
      storage_path: existing?.storage_path || null
    }
  }
  async function archiveCurrentUpload(moduleId, type, status, action, setNo = 1, captured = null) {
    if (!supabase) return ''
    const now = new Date().toISOString()
    const active = uploadHistory.find(x => x.module_id === moduleId && x.resource_type === type && x.status === 'active' && ((type !== 'questions' && type !== 'comics') || historySetNo(x) === Number(setNo)))
    if (active) {
      const { error: err } = await supabase.from('upload_history').update({ status, action, updated_at: now, deleted_at: status === 'deleted' ? now : null }).eq('id', active.id)
      return err ? err.message : ''
    }
    const snapshot = captured ? captured.snapshot : currentSnapshot(moduleId, type, setNo)
    if (!snapshot) return ''
    const existing = captured || activeUploadFor(moduleId, type, uploadHistory, setNo)
    const { error: err } = await supabase.from('upload_history').insert({
      module_id: moduleId,
      resource_type: type,
      file_name: existing?.file_name || 'Existing upload (before tracker)',
      item_count: captured ? captured.item_count : currentItemCount(moduleId, type, setNo),
      counts: captured ? captured.counts : currentCounts(moduleId, type, setNo),
      status,
      action,
      storage_path: type === 'podcast' || type === 'comics' ? existing?.storage_path || (type === 'podcast' ? podcasts[moduleId]?.storage_path : currentSnapshot(moduleId, type, setNo)?.storage_path) || null : null,
      uploaded_by: user?.email || '',
      snapshot,
      has_snapshot: true,
      created_at: existing?.created_at || now,
      updated_at: now,
      deleted_at: status === 'deleted' ? now : null,
      notes: 'Created automatically from content uploaded before V6 tracker.'
    })
    return err ? err.message : ''
  }
  async function recordNewUpload(moduleId, type, fileName, itemCount, counts, snapshot, storagePath = null) {
    if (!supabase) return ''
    const { error: err } = await supabase.from('upload_history').insert({
      module_id: moduleId,
      resource_type: type,
      file_name: fileName,
      item_count: itemCount,
      counts: counts || {},
      status: 'active',
      action: 'uploaded',
      storage_path: storagePath,
      uploaded_by: user?.email || '',
      snapshot,
      has_snapshot: Boolean(snapshot)
    })
    return err ? err.message : ''
  }
  async function deleteActiveUpload(target) {
    if (!target || !supabase) return
    setHistoryBusy(true); setError(''); setMessage('')
    try {
      const setNo = historySetNo(target)
      const captured = captureCurrentUpload(target.module_id, target.resource_type, setNo)
      if (target.resource_type === 'questions') {
        const snapshot = currentSnapshot(target.module_id, 'questions', setNo) || []
        const now = new Date().toISOString()
        const deletedSet = await supabase.from('module_question_sets').upsert({
          module_id: target.module_id, set_no: setNo, title: 'Grand Test ' + setNo,
          file_name: target.file_name, questions: snapshot, question_count: snapshot.length,
          status: 'deleted', updated_at: now, updated_by: user?.email || ''
        }, { onConflict: 'module_id,set_no' }).select().maybeSingle()
        if (deletedSet.error) throw new Error(deletedSet.error.message + ' Run supabase-update-v7-multi-grand-tests.sql first.')
        if (setNo === 1) {
          const deletedMirror = await supabase.from('module_questions').delete().eq('module_id', target.module_id)
          if (deletedMirror.error) throw deletedMirror.error
        }
        upsertQuestionSetState(deletedSet.data || { module_id: target.module_id, set_no: setNo, title: 'Grand Test ' + setNo, file_name: target.file_name, questions: snapshot, question_count: snapshot.length, status: 'deleted', updated_at: now })
      } else if (target.resource_type === 'comics') {
        const deleted = await supabase.from('module_comics').delete().eq('module_id', target.module_id).eq('part_no', setNo)
        if (deleted.error) throw new Error(deleted.error.message + ' Run supabase-update-v8-9-comics.sql first.')
      } else {
        const table = target.resource_type === 'resources' ? 'module_resources' : 'module_podcasts'
        const deleted = await supabase.from(table).delete().eq('module_id', target.module_id)
        if (deleted.error) throw deleted.error
      }
      const historyError = await archiveCurrentUpload(target.module_id, target.resource_type, 'deleted', 'deleted', setNo, captured)
      if (target.resource_type === 'questions') {
        if (setNo === 1) {
          setBank(prev => { const next = { ...prev }; delete next[target.module_id]; return next })
          setContentMeta(prev => { const questions = { ...prev.questions }; delete questions[target.module_id]; return { ...prev, questions } })
        }
      } else if (target.resource_type === 'resources') {
        setResourcesData(prev => { const next = { ...prev }; delete next[target.module_id]; return next })
        setContentMeta(prev => { const resources = { ...prev.resources }; delete resources[target.module_id]; return { ...prev, resources } })
      } else if (target.resource_type === 'comics') {
        setComics(prev => ({ ...prev, [target.module_id]: sortComicParts((prev[target.module_id] || []).filter(part => Number(part.part_no) !== setNo)) }))
      } else {
        setPodcasts(prev => { const next = { ...prev }; delete next[target.module_id]; return next })
        setContentMeta(prev => { const podcastsMeta = { ...prev.podcasts }; delete podcastsMeta[target.module_id]; return { ...prev, podcasts: podcastsMeta } })
      }
      await refreshUploadHistory()
      setDeleteTarget(null)
      setMessage('Deleted Module ' + target.module_id + (target.resource_type === 'questions' ? ' Grand Test ' + historySetNo(target) + ' only. Other Grand Tests remain active.' : target.resource_type === 'comics' ? ' Comic Part ' + historySetNo(target) + ' only. Other comic parts remain active.' : ' ' + RESOURCE_LABELS[target.resource_type]) + ' from learner side. History status: Deleted.' + (historyError ? ' History warning: ' + historyError + ' Run supabase-update-v7-multi-grand-tests.sql.' : ' You can restore it from Upload History if needed.'))
      logActivity('Upload deleted', 'Module ' + target.module_id + ' ' + target.resource_type + (target.resource_type === 'questions' ? ' Grand Test ' + historySetNo(target) : target.resource_type === 'comics' ? ' Comic Part ' + historySetNo(target) : ''))
    } catch (err) {
      setError(err.message || 'Could not delete this upload.')
    }
    setHistoryBusy(false)
  }
  async function restoreUpload(row) {
    if (!row || row.existing || !supabase) return
    if (!window.confirm('Restore this version to Module ' + row.module_id + (row.resource_type === 'questions' ? ' Grand Test ' + historySetNo(row) + ' only' : row.resource_type === 'comics' ? ' Comic Part ' + historySetNo(row) + ' only' : ' ' + RESOURCE_LABELS[row.resource_type]) + '?\n\nFile: ' + row.file_name)) return
    setHistoryBusy(true); setError(''); setMessage('')
    try {
      const found = await supabase.from('upload_history').select('snapshot').eq('id', row.id).maybeSingle()
      if (found.error) throw found.error
      if (!found.data?.snapshot) throw new Error('Snapshot is not available for this old version.')
      const snapshot = found.data.snapshot
      const now = new Date().toISOString()
      const setNo = historySetNo(row)
      const captured = captureCurrentUpload(row.module_id, row.resource_type, setNo)
      if (row.resource_type === 'questions') {
        const setRow = { module_id: row.module_id, set_no: setNo, title: 'Grand Test ' + setNo, file_name: row.file_name, questions: snapshot, question_count: Array.isArray(snapshot) ? snapshot.length : 0, status: 'active', updated_at: now, updated_by: user.email }
        const saved = await supabase.from('module_question_sets').upsert(setRow, { onConflict: 'module_id,set_no' }).select().maybeSingle()
        if (saved.error) throw new Error(saved.error.message + ' Run supabase-update-v7-multi-grand-tests.sql first.')
        if (setNo === 1) {
          const mirror = await supabase.from('module_questions').upsert({ module_id: row.module_id, questions: snapshot, updated_at: now, updated_by: user.email })
          if (mirror.error) throw mirror.error
          setBank(prev => ({ ...prev, [row.module_id]: snapshot }))
          setContentMeta(prev => ({ ...prev, questions: { ...prev.questions, [row.module_id]: now } }))
        }
        upsertQuestionSetState(saved.data || setRow)
      } else if (row.resource_type === 'resources') {
        const saved = await supabase.from('module_resources').upsert({ module_id: row.module_id, resources: snapshot, updated_at: now, updated_by: user.email })
        if (saved.error) throw saved.error
        setResourcesData(prev => ({ ...prev, [row.module_id]: snapshot }))
        setContentMeta(prev => ({ ...prev, resources: { ...prev.resources, [row.module_id]: now } }))
      } else if (row.resource_type === 'comics') {
        const comicRow = { module_id: row.module_id, part_no: setNo, title: snapshot.title || 'Module ' + row.module_id + ' Comic - Part ' + setNo, description: snapshot.description || '', file_name: snapshot.file_name || row.file_name, pdf_url: snapshot.pdf_url, storage_path: snapshot.storage_path, file_size: snapshot.file_size || 0, updated_at: now, updated_by: user.email }
        const saved = await supabase.from('module_comics').upsert(comicRow, { onConflict: 'module_id,part_no' }).select().maybeSingle()
        if (saved.error) throw new Error(saved.error.message + ' Run supabase-update-v8-9-comics.sql first.')
        setComics(prev => ({ ...prev, [row.module_id]: sortComicParts([...(prev[row.module_id] || []).filter(part => Number(part.part_no) !== setNo), saved.data || comicRow]) }))
        setContentMeta(prev => ({ ...prev, comics: { ...(prev.comics || {}), [row.module_id]: now } }))
      } else {
        const podRow = { module_id: row.module_id, title: snapshot.title, description: snapshot.description, audio_url: snapshot.audio_url, storage_path: snapshot.storage_path, duration_seconds: snapshot.duration_seconds || 0, file_size: snapshot.file_size || 0, updated_at: now }
        const saved = await supabase.from('module_podcasts').upsert(podRow)
        if (saved.error) throw saved.error
        setPodcasts(prev => ({ ...prev, [row.module_id]: podRow }))
        setContentMeta(prev => ({ ...prev, podcasts: { ...prev.podcasts, [row.module_id]: now } }))
      }
      const archiveError = await archiveCurrentUpload(row.module_id, row.resource_type, 'replaced', 'replaced', historySetNo(row), captured)
      const updated = await supabase.from('upload_history').update({ status: 'active', action: 'restored', updated_at: now, deleted_at: null }).eq('id', row.id)
      if (updated.error) throw updated.error
      await refreshUploadHistory()
      setMessage('Restored Module ' + row.module_id + (row.resource_type === 'questions' ? ' Grand Test ' + historySetNo(row) : row.resource_type === 'comics' ? ' Comic Part ' + historySetNo(row) : ' ' + RESOURCE_LABELS[row.resource_type]) + ' successfully.' + (archiveError ? ' History warning: ' + archiveError : ''))
      logActivity('Upload restored', 'Module ' + row.module_id + ' ' + row.resource_type)
    } catch (err) {
      setError(err.message || 'Could not restore this version.')
    }
    setHistoryBusy(false)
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
  async function sendEmailEvent(type, payload = {}) {
    try {
      if (!supabase) return
      const { data } = await supabase.auth.getSession()
      const token = data.session?.access_token
      if (!token) return
      await fetch('/api/email-event', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + token },
        body: JSON.stringify({ type, ...payload })
      })
    } catch {}
  }
  function saveProgress(nextFlash, nextResources) {
    cacheUser({ flashViewed: nextFlash, resourcesViewed: nextResources })
    try { if (supabase && user) supabase.from('user_progress').upsert({ user_id: user.id, flash_viewed: nextFlash, resources_viewed: nextResources, updated_at: new Date().toISOString() }).then(() => {}, () => {}) } catch {}
  }

  function openModule(mod) {
    if (!member) { setAuthOpen(true); return }
    setSelectedModule(mod); setActiveTab('MindMap'); setFlashIdx(0); setFlipped(false); setSlideIdx(0); setSlidePlaying(false); setComicIdx(comicResumeIndex(mod.id)); setComicZoom(100); setOpenBranches({}); setOpenSubs({}); setView('module'); logActivity('Opened module', 'Module ' + mod.id)
  }
  function openModuleTab(mod, tab) {
    if (!member) { setAuthOpen(true); return }
    setSelectedModule(mod); setActiveTab(tab); setFlashIdx(0); setFlipped(false); setSlideIdx(0); setSlidePlaying(tab === 'PPTs'); setComicIdx(comicResumeIndex(mod.id)); setComicZoom(100); setOpenBranches({}); setOpenSubs({}); setView('module'); logActivity('Opened ' + tab, 'Module ' + mod.id)
  }
  function chooseTab(tab) {
    setActiveTab(tab); setFlashIdx(0); setFlipped(false); setSlideIdx(0); setSlidePlaying(tab === 'PPTs')
    if (tab === 'Comics') setComicIdx(comicResumeIndex(selectedModule.id))
    if (member && ['MindMap', 'FlashCards', 'CheatSheets', 'Summary', 'PPTs', 'Podcast', 'Summary Video', 'Comics'].includes(tab)) {
      const key = selectedModule.id + ':' + tab
      const next = Array.from(new Set([...resourcesViewed, key])); setResourcesViewed(next); saveProgress(flashViewed, next)
    }
  }
  function getQuestions(moduleId, setNo = 1) {
    return questionSetFor(moduleId, setNo).questions
  }
  function startQuiz(moduleId, type, quizNo, setNo) {
    const resolvedSetNo = Number(setNo || (type === 'grand' ? (quizNo || 1) : Math.ceil((quizNo || 1) / 5)))
    const partNo = type === 'quiz' ? ((quizNo - 1) % 5) + 1 : 0
    const all = getQuestions(moduleId, resolvedSetNo)
    const questions = type === 'grand' ? all.slice(0, 100) : all.slice((partNo - 1) * 20, partNo * 20)
    if (brokenQuestionCount(questions)) { setError('This test is being updated. The question file needs to be re-uploaded by admin. Please try again after the update.'); setMessage(''); window.scrollTo(0, 0); return }
    const storedQuizNo = type === 'grand' ? resolvedSetNo : quizNo
    setQuizNow(Date.now()); setReviewFilter('all'); setQuiz({ moduleId, type, quizNo: storedQuizNo, setNo: resolvedSetNo, partNo, questions, answers: {}, revealed: {}, instantReview: type !== 'grand', submitted: false, score: 0, phase: 'ready', startedAt: null, segmentStartedAt: null, elapsedBaseSeconds: 0, allowedSeconds: quizAllowedSecondsFor(type) }); setView('quiz'); window.scrollTo(0, 0)
  }
  function hasPack(moduleId) { return Boolean(unlocks['all-modules-pack'] || unlocks['module-' + moduleId + '-pack']) }
  function requestQuiz(mod, quizNo, setNo) {
    const resolvedSetNo = Number(setNo || Math.ceil(quizNo / 5))
    const key = mod.id + '-quiz' + quizNo
    if (brokenQuestionCount(questionSetFor(mod.id, resolvedSetNo)?.questions)) { setError('This test is being updated. The question file needs to be re-uploaded by admin. Please try again after the update.'); setMessage(''); window.scrollTo(0, 0); return }
    if (quizNo === 1 || unlocks[key] || hasPack(mod.id)) startQuiz(mod.id, 'quiz', quizNo, resolvedSetNo)
    else setPayment({ moduleId: mod.id, type: 'quiz', quizNo, setNo: resolvedSetNo, amount: livePrices.quiz.offer, mrp: livePrices.quiz.mrp, key, title: 'Module ' + mod.id + ' - Practice Quiz ' + quizNo + ' (Grand Test ' + resolvedSetNo + ', 20Qs)' })
  }
  function requestGrand(mod, setNo = 1) {
    const key = grandUnlockKey(mod.id, setNo)
    if (brokenQuestionCount(questionSetFor(mod.id, setNo)?.questions)) { setError('This Grand Test is being updated. The question file needs to be re-uploaded by admin. Please try again after the update.'); setMessage(''); window.scrollTo(0, 0); return }
    if (unlocks[key] || hasPack(mod.id)) startQuiz(mod.id, 'grand', setNo, setNo)
    else setPayment({ moduleId: mod.id, type: 'grand', quizNo: setNo, setNo, amount: livePrices.grand.offer, mrp: livePrices.grand.mrp, key, title: 'Module ' + mod.id + ' - Grand Test ' + setNo + ' (100Qs)' })
  }
  function requestPack(moduleId) {
    if (!member) { setAuthOpen(true); return }
    if (moduleId) {
      if (hasPack(moduleId)) { setMessage('Module ' + moduleId + ' lifetime pack is already active. Unlimited attempts are open!'); return }
      setPayment({ moduleId, type: 'module-pack', quizNo: 0, amount: livePrices.module.offer, mrp: livePrices.module.mrp, key: 'module-' + moduleId + '-pack', title: 'Module ' + moduleId + ' Lifetime Pack - All Grand Tests, Unlimited Attempts' })
    } else {
      if (unlocks['all-modules-pack']) { setMessage('All 8 Modules lifetime pack is already active. Unlimited attempts are open!'); return }
      setPayment({ moduleId: 0, type: 'all-pack', quizNo: 0, amount: livePrices.all.offer, mrp: livePrices.all.mrp, key: 'all-modules-pack', title: 'All 8 Modules Lifetime Pack - All Grand Tests, Unlimited Attempts' })
    }
  }
  function startWeakPractice(moduleId, topic) {
    const latest = {}; const wrongKeys = new Set()
    weakAttempts.forEach(a => { if (!(a.questionKey in latest)) { latest[a.questionKey] = a.correct; if (!a.correct) wrongKeys.add(a.questionKey) } })
    const moduleIds = moduleId ? [moduleId] : MODULES.map(m => m.id)
    let pool = moduleIds.flatMap(mid => allModuleQuestions(mid))
    pool = Array.from(new Map(pool.map(q => [q.moduleId + '|' + q.questionKey, q])).values()).filter(q => isValidQuestion(q))
    pool = pool.filter(q => wrongKeys.has(q.questionKey) || (topic && q.topic === topic))
    if (topic) pool = pool.filter(q => q.topic === topic)
    pool.sort((a, b) => (wrongKeys.has(b.questionKey) ? 1 : 0) - (wrongKeys.has(a.questionKey) ? 1 : 0) || Math.random() - 0.5)
    const questions = pool.slice(0, 20)
    if (!questions.length) { setMessage('No weak questions are pending. Excellent mastery!'); return }
    setQuizNow(Date.now()); setReviewFilter('all'); setQuiz({ moduleId: moduleId || 0, type: 'weak', quizNo: 0, topic: topic || '', questions, answers: {}, revealed: {}, instantReview: true, submitted: false, score: 0, phase: 'ready', startedAt: null, segmentStartedAt: null, elapsedBaseSeconds: 0, allowedSeconds: quizAllowedSecondsFor('weak') }); setView('quiz'); window.scrollTo(0, 0)
  }
  function unlockPayment() {
    if (!payment || !user) return
    const next = { ...unlocks, [payment.key]: true }; setUnlocks(next); cacheUser({ unlocks: next })
    try { supabase.from('unlocks').upsert({ user_id: user.id, unlock_key: payment.key }).then(() => {}, () => {}) } catch {}
    try { supabase.from('payments').insert({ user_id: user.id, email: user.email, plan_key: payment.key, module_id: payment.moduleId || null, amount: paymentPayable(payment), title: payment.title + (paymentDiscount(payment) ? ' (Coupon ' + couponInput.trim().toUpperCase() + ')' : ''), status: 'claimed_paid' }).then(() => {}, () => {}) } catch {}
    logActivity('Unlocked', payment.title + ' • Rs.' + paymentPayable(payment) + (paymentDiscount(payment) ? ' • Coupon ' + couponInput.trim().toUpperCase() : ''))
    if (payment.type === 'module-pack' || payment.type === 'all-pack') {
      sendEmailEvent('pack-activated', { key: payment.key, title: payment.title, amount: payment.amount, mrp: payment.mrp })
    }
    const p = payment; setPayment(null)
    if (p.type === 'quiz' || p.type === 'grand') startQuiz(p.moduleId, p.type, p.quizNo, p.setNo)
    else { setMessage(p.title + ' activated successfully. Lifetime validity and unlimited attempts are now open!'); setView(p.moduleId ? 'module' : 'dashboard'); if (p.moduleId) setSelectedModule(MODULES.find(m => m.id === p.moduleId)) }
  }
  function beginQuiz() {
    if (!quiz || quiz.submitted || quiz.phase === 'running') return
    const now = Date.now(); setQuizNow(now)
    setQuiz({ ...quiz, phase: 'running', startedAt: quiz.startedAt || now, segmentStartedAt: now })
  }
  function pauseQuiz() {
    if (!quiz || quiz.submitted || quiz.phase !== 'running') return
    const now = Date.now()
    const elapsed = Math.max(0, Number(quiz.elapsedBaseSeconds || 0) + (quiz.segmentStartedAt ? Math.floor((now - quiz.segmentStartedAt) / 1000) : 0))
    setQuizNow(now)
    setQuiz({ ...quiz, phase: 'paused', elapsedBaseSeconds: elapsed, segmentStartedAt: null, pausedAt: now })
  }
  function leaveQuiz() {
    if (quiz && !quiz.submitted && (quiz.phase === 'running' || quiz.phase === 'paused') && (quizAnsweredCount > 0 || quizElapsedSeconds > 0)) {
      if (!window.confirm('Leave this test? Your current answers and timer progress will be lost.')) return
    }
    setView(quiz?.type === 'weak' ? 'dashboard' : 'module')
  }
  function answerQuizQuestion(i, oi) {
    if (!quiz || quiz.submitted || quiz.phase !== 'running' || quiz.revealed?.[i]) return
    const instant = Boolean(quiz.instantReview && quiz.type !== 'grand')
    setQuiz({ ...quiz, answers: { ...quiz.answers, [i]: oi }, revealed: instant ? { ...(quiz.revealed || {}), [i]: true } : (quiz.revealed || {}) })
  }
  function toggleInstantReview() {
    if (!quiz || quiz.submitted || quiz.phase !== 'running' || quiz.type === 'grand') return
    const nextOn = !quiz.instantReview
    const revealed = { ...(quiz.revealed || {}) }
    if (nextOn) Object.keys(quiz.answers || {}).forEach(k => { revealed[k] = true })
    setQuiz({ ...quiz, instantReview: nextOn, revealed })
  }
  function submitQuiz() {
    if (!quiz || !user || quiz.submitted || quiz.phase === 'ready') return
    const score = quiz.questions.reduce((s, q, i) => s + (quiz.answers[i] === q.answer ? 1 : 0), 0)
    const submittedAt = Date.now()
    const allowedSeconds = quiz.allowedSeconds || quizAllowedSecondsFor(quiz.type)
    const durationSeconds = Math.max(0, Number(quiz.elapsedBaseSeconds || 0) + (quiz.phase === 'running' && quiz.segmentStartedAt ? Math.floor((submittedAt - quiz.segmentStartedAt) / 1000) : 0))
    const extraSeconds = Math.max(0, durationSeconds - allowedSeconds)
    setQuizNow(submittedAt)
    setReviewFilter('all')
    setQuiz({ ...quiz, submitted: true, phase: 'submitted', segmentStartedAt: null, elapsedBaseSeconds: durationSeconds, score, submittedAt, allowedSeconds, durationSeconds, extraSeconds })
    const attempt = { moduleId: quiz.moduleId, type: quiz.type, quizNo: quiz.quizNo, setNo: quiz.setNo || (quiz.type === 'grand' ? quiz.quizNo || 1 : Math.ceil((quiz.quizNo || 1) / 5)), score, total: quiz.questions.length, date: new Date(submittedAt).toISOString(), durationSeconds, allowedSeconds, extraSeconds }
    const next = [attempt, ...attempts]; setAttempts(next)
    const rows = quiz.questions.map((q, i) => {
      const mid = q.moduleId || quiz.moduleId || selectedModule.id
      return { moduleId: mid, topic: q.topic || questionTopic(q, mid, i), questionKey: q.questionKey || questionKey(mid, q), question: q.q, correct: quiz.answers[i] === q.answer, date: new Date().toISOString() }
    })
    const nextWeak = [...rows, ...weakAttempts].slice(0, 3000); setWeakAttempts(nextWeak)
    cacheUser({ attempts: next, weakAttempts: nextWeak })
    try {
      const baseAttemptRow = { user_id: user.id, module_id: quiz.moduleId, type: quiz.type, quiz_no: quiz.quizNo, score, total: quiz.questions.length }
      const timedAttemptRow = { ...baseAttemptRow, duration_seconds: durationSeconds, allowed_seconds: allowedSeconds, extra_seconds: extraSeconds }
      supabase.from('attempts').insert(timedAttemptRow).then(async ({ error }) => { if (error) await supabase.from('attempts').insert(baseAttemptRow) }, async () => { await supabase.from('attempts').insert(baseAttemptRow) })
    } catch {}
    try { supabase.from('question_attempts').insert(rows.map(r => ({ user_id: user.id, module_id: r.moduleId, topic: r.topic, question_key: r.questionKey, question: r.question, correct: r.correct }))).then(() => {}, () => {}) } catch {}
    logActivity('Quiz submitted', 'Module ' + quiz.moduleId + ' ' + (quiz.type === 'grand' ? 'Grand Test ' + (quiz.setNo || quiz.quizNo || 1) : quiz.type + ' ' + quiz.quizNo) + ' score ' + score + '/' + quiz.questions.length + ' time ' + formatTime(durationSeconds) + (extraSeconds ? ' extra +' + formatTime(extraSeconds) : ''))
    if (quiz.type === 'grand') {
      const weakCounts = {}
      rows.forEach(r => { if (!r.correct && r.topic) weakCounts[r.topic] = (weakCounts[r.topic] || 0) + 1 })
      const weakTopics = Object.entries(weakCounts).sort((a, b) => b[1] - a[1]).slice(0, 5).map(([topic]) => topic)
      const progressData = { ...(member || {}), attempts: next, flashViewed, resourcesViewed }
      const overallProgress = Math.round(MODULES.reduce((sum, mod) => sum + moduleProgress(progressData, mod.id), 0) / 8)
      sendEmailEvent('grand-result', {
        moduleId: quiz.moduleId,
        setNo: quiz.setNo || quiz.quizNo || 1,
        quizNo: quiz.quizNo,
        score,
        total: quiz.questions.length,
        durationSeconds,
        allowedSeconds,
        extraSeconds,
        weakTopics,
        overallProgress,
        submittedAt
      })
    }
    window.scrollTo(0, 0)
  }
  useEffect(() => { window.scrollTo(0, 0) }, [view])
  useEffect(() => {
    if (view === 'profile' && member) setProfileForm({ name: member.name, mobile: member.mobile, nittt_id: member.nitttId, dept: member.dept, college: member.college, city: member.city, state: member.state, exp: member.exp })
  }, [view, user?.id])
  async function saveProfile() {
    if (!user) return
    const data = { id: user.id, email: user.email, ...profileForm, updated_at: new Date().toISOString() }
    let { data: saved, error: err } = await supabase.from('profiles').upsert(data).select().maybeSingle()
    if (err && String(err.message || '').includes('nittt_id')) {
      const fallback = { ...data }; delete fallback.nittt_id
      const retry = await supabase.from('profiles').upsert(fallback).select().maybeSingle(); saved = retry.data; err = retry.error
      if (!err) setMessage('Profile saved. Run supabase-update-v8-9-18-nittt-id.sql once in Supabase to save your NITTT ID.')
    }
    if (err) { setError(err.message); return }
    if (saved) setProfile(saved); setError(''); setMessage('Profile updated successfully.')
  }

  async function loadMyFeedback() {
    if (!supabase || !user) return
    const { data, error: err } = await supabase.from('feedback').select('*').eq('user_id', user.id).order('created_at', { ascending: false }).limit(10)
    if (!err) setMyFeedback(data || [])
  }
  useEffect(() => { if (view === 'profile' && user) loadMyFeedback() }, [view, user?.id])

  function openFeedback(prefill = {}) {
    if (!member) { setAuthOpen(true); return }
    setFeedbackError('')
    setFeedbackForm({
      category: prefill.category || 'Content',
      moduleId: prefill.moduleId ?? (view === 'module' ? selectedModule.id : ''),
      rating: prefill.rating || 5,
      subject: prefill.subject || '',
      message: prefill.message || '',
      mobile: member.mobile || '',
      context: prefill.context || (view === 'module' ? 'Module ' + selectedModule.id + ' - ' + activeTab : view)
    })
    setFeedbackOpen(true)
  }
  async function submitFeedback() {
    if (!user || !member) { setAuthOpen(true); return }
    const messageText = txt(feedbackForm.message)
    if (messageText.length < 5) { setFeedbackError('Please write your feedback / issue in a few words.'); return }
    if (!supabase) { setFeedbackError('Supabase is not configured.'); return }
    setFeedbackSubmitting(true); setFeedbackError('')
    const row = {
      user_id: user.id,
      email: user.email,
      name: member.name || '',
      mobile: txt(feedbackForm.mobile),
      category: feedbackForm.category,
      module_id: feedbackForm.moduleId ? Number(feedbackForm.moduleId) : null,
      rating: Number(feedbackForm.rating) || null,
      subject: txt(feedbackForm.subject) || feedbackCategoryLabel(feedbackForm.category),
      message: messageText,
      page_context: txt(feedbackForm.context),
      status: 'new'
    }
    const { data, error: err } = await supabase.from('feedback').insert(row).select().maybeSingle()
    setFeedbackSubmitting(false)
    if (err) {
      setFeedbackError(err.message + ' If feedback table is missing, admin should run supabase-update-v8-feedback-unlock.sql.')
      return
    }
    if (data) setMyFeedback(prev => [data, ...prev])
    setFeedbackOpen(false)
    setMessage('Thank you! Your feedback has been submitted successfully. We will review it soon. 💬')
    logActivity('Feedback submitted', feedbackForm.category + (row.module_id ? ' - Module ' + row.module_id : '') + ' - ' + row.subject)
  }
  async function refreshAdminFeedback() {
    if (!supabase) return
    const fb = await supabase.from('feedback').select('*').order('created_at', { ascending: false }).limit(1000)
    if (!fb.error) { setAdminFeedback(fb.data || []); setFeedbackTableError(''); setMessage('Feedback refreshed. Total feedbacks: ' + (fb.data || []).length) }
    else setFeedbackTableError('Feedback table is not ready. Run supabase-update-v8-feedback-unlock.sql in Supabase SQL Editor, then refresh Admin.')
  }
  async function updateFeedbackStatus(row, status) {
    if (!supabase || !row?.id) return
    setFeedbackBusyId(row.id); setError('')
    const { data, error: err } = await supabase.from('feedback').update({ status, updated_at: new Date().toISOString() }).eq('id', row.id).select().maybeSingle()
    setFeedbackBusyId(null)
    if (err) { setError(err.message); return }
    setAdminFeedback(prev => prev.map(x => x.id === row.id ? (data || { ...x, status }) : x))
    setMessage('Feedback marked as ' + feedbackStatusLabel(status) + '.')
  }
  async function saveFeedbackAdminNote(row) {
    if (!supabase || !row?.id) return
    const note = feedbackNotes[row.id] ?? row.admin_note ?? ''
    setFeedbackBusyId(row.id); setError('')
    const { data, error: err } = await supabase.from('feedback').update({ admin_note: note, updated_at: new Date().toISOString() }).eq('id', row.id).select().maybeSingle()
    setFeedbackBusyId(null)
    if (err) { setError(err.message); return }
    setAdminFeedback(prev => prev.map(x => x.id === row.id ? (data || { ...x, admin_note: note }) : x))
    setMessage('Admin note saved for feedback.')
  }
  async function deleteFeedback(row) {
    if (!supabase || !row?.id) return
    if (!window.confirm('Delete this feedback permanently?')) return
    setFeedbackBusyId(row.id); setError('')
    const { error: err } = await supabase.from('feedback').delete().eq('id', row.id)
    setFeedbackBusyId(null)
    if (err) { setError(err.message); return }
    setAdminFeedback(prev => prev.filter(x => x.id !== row.id))
    setMessage('Feedback deleted.')
  }
  function exportFeedback() {
    const rows = [['Date', 'Category', 'Status', 'Module', 'Rating', 'Subject', 'Message', 'Name', 'Email', 'Mobile', 'Context', 'Admin Note'], ...adminFeedback.map(x => [x.created_at || '', x.category || '', x.status || '', x.module_id || '', x.rating || '', x.subject || '', x.message || '', x.name || '', x.email || '', x.mobile || '', x.page_context || '', x.admin_note || ''])]
    const csv = rows.map(r => r.map(c => '"' + String(c).replace(/"/g, '""') + '"').join(',')).join('\n')
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv' })); a.download = 'pronittt-feedback.csv'; a.click()
  }
  function selectedUnlockKey() {
    if (unlockType === 'all-pack') return 'all-modules-pack'
    if (unlockType === 'module-pack') return 'module-' + unlockModule + '-pack'
    if (unlockType === 'quiz') return unlockModule + '-quiz' + unlockQuizNo
    return grandUnlockKey(unlockModule, unlockSetNo)
  }
  function unlockTitleForKey(key) {
    if (key === 'all-modules-pack') return 'All 8 Modules Lifetime Pack'
    const pack = String(key || '').match(/^module-(\d+)-pack$/); if (pack) return 'Module ' + pack[1] + ' Lifetime Pack'
    const grand = String(key || '').match(/^(\d+)-grand(\d+)?$/); if (grand) return 'Module ' + grand[1] + ' Grand Test ' + (grand[2] || 1)
    const quiz = String(key || '').match(/^(\d+)-quiz(\d+)$/); if (quiz) return 'Module ' + quiz[1] + ' Practice Quiz ' + quiz[2]
    return planLabel(key)
  }
  async function recordUnlockGrant(profileRow, unlockKey, action, reason, note) {
    if (!supabase) return false
    const audit = {
      user_id: profileRow?.id || unlockUserId,
      email: profileRow?.email || '',
      unlock_key: unlockKey,
      title: unlockTitleForKey(unlockKey),
      action,
      reason: reason || '',
      note: note || '',
      granted_by: user?.email || ''
    }
    const { data, error: err } = await supabase.from('unlock_grants').insert(audit).select().maybeSingle()
    if (err) { setUnlockAuditError('Unlock saved, but audit history table is not ready. Run supabase-update-v8-feedback-unlock.sql.'); return false }
    if (data) setAdminUnlockGrants(prev => [data, ...prev])
    setUnlockAuditError('')
    return true
  }
  async function grantSelectedUnlock() {
    const feedbackProfile = adminFeedback.find(x => x.user_id === unlockUserId)
    const profileRow = adminProfiles.find(m => m.id === unlockUserId) || (feedbackProfile ? { id: unlockUserId, email: feedbackProfile.email, name: feedbackProfile.name, mobile: feedbackProfile.mobile } : null)
    if (!profileRow) { setError('Please select a learner first.'); return }
    if (!supabase) { setError('Supabase is not configured.'); return }
    const key = selectedUnlockKey()
    const title = unlockTitleForKey(key)
    if (adminUnlocks.some(x => x.user_id === profileRow.id && x.unlock_key === key)) { setMessage(title + ' already unlocked for ' + (profileRow.email || profileRow.name) + '.'); return }
    setUnlockBusy(true); setError(''); setMessage('')
    const { data, error: err } = await supabase.from('unlocks').upsert({ user_id: profileRow.id, unlock_key: key }, { onConflict: 'user_id,unlock_key' }).select().maybeSingle()
    if (err) { setUnlockBusy(false); setError(err.message); return }
    const saved = data || { user_id: profileRow.id, unlock_key: key, created_at: new Date().toISOString() }
    setAdminUnlocks(prev => [saved, ...prev.filter(x => !(x.user_id === profileRow.id && x.unlock_key === key))])
    await recordUnlockGrant(profileRow, key, 'grant', unlockReason, unlockNote)
    setUnlockBusy(false)
    setMessage('✅ ' + title + ' unlocked for ' + (profileRow.name || profileRow.email) + '. The learner can refresh the page or sign in again to see the access.')
    logActivity('Admin unlocked access', title + ' for ' + (profileRow.email || profileRow.id) + ' - ' + unlockReason)
  }
  async function revokeUnlockAccess(profileRow, unlockKey) {
    if (!supabase || !profileRow?.id || !unlockKey) return
    const title = unlockTitleForKey(unlockKey)
    if (!window.confirm('Remove ' + title + ' access for ' + (profileRow.email || profileRow.name) + '?')) return
    setUnlockBusy(true); setError(''); setMessage('')
    const { error: err } = await supabase.from('unlocks').delete().eq('user_id', profileRow.id).eq('unlock_key', unlockKey)
    if (err) { setUnlockBusy(false); setError(err.message); return }
    setAdminUnlocks(prev => prev.filter(x => !(x.user_id === profileRow.id && x.unlock_key === unlockKey)))
    await recordUnlockGrant(profileRow, unlockKey, 'revoke', unlockReason, unlockNote)
    setUnlockBusy(false)
    setMessage(title + ' access removed for ' + (profileRow.name || profileRow.email) + '.')
  }
  function openUnlockManager(profileRow, prefill = {}) {
    if (profileRow?.id) { setUnlockUserId(profileRow.id); setUnlockSearch(profileRow.email || profileRow.name || '') }
    if (prefill.moduleId) setUnlockModule(Number(prefill.moduleId))
    if (prefill.type) setUnlockType(prefill.type)
    if (prefill.setNo) setUnlockSetNo(Number(prefill.setNo))
    if (prefill.quizNo) setUnlockQuizNo(Number(prefill.quizNo))
    if (prefill.reason) setUnlockReason(prefill.reason)
    if (prefill.note !== undefined) setUnlockNote(prefill.note)
    setAdminTab('Unlock Access')
    window.scrollTo(0, 0)
  }
  function openUnlockFromFeedback(row) {
    const profileRow = adminProfiles.find(m => m.id === row.user_id) || { id: row.user_id, email: row.email, name: row.name }
    const text = ((row.subject || '') + ' ' + (row.page_context || '') + ' ' + (row.message || '')).toLowerCase()
    const grandMatch = text.match(/grand test\s*(\d+)/)
    const quizMatch = text.match(/practice quiz\s*(\d+)|quiz\s*(\d+)/)
    let type = 'grand'
    if (text.includes('all 8') || text.includes('all modules')) type = 'all-pack'
    else if (text.includes('lifetime pack') || text.includes('module pack')) type = 'module-pack'
    else if (quizMatch && !grandMatch) type = 'quiz'
    openUnlockManager(profileRow, {
      moduleId: row.module_id || 1,
      type,
      setNo: grandMatch ? Number(grandMatch[1]) : 1,
      quizNo: quizMatch ? Number(quizMatch[1] || quizMatch[2]) : 1,
      reason: row.category === 'Payment Error' ? 'Payment error resolved' : 'Support / correction',
      note: 'Feedback: ' + (row.subject || row.category || '') + (row.message ? ' - ' + String(row.message).slice(0, 180) : '')
    })
  }

  function selectPodcastFile(file) {
    setError(''); setMessage('')
    const ext = (file.name.split('.').pop() || '').toLowerCase()
    if (!['mp3', 'm4a', 'wav', 'ogg'].includes(ext)) { setError('Please select an MP3, M4A, WAV or OGG podcast audio file.'); return }
    if (file.size > 50 * 1024 * 1024) { setError('Podcast file is above 50 MB. Please compress it to MP3 64-96 kbps and upload again.'); return }
    setPodcastFile(file); setPodcastDuration(0); setPodcastMismatchConfirm(false)
    const url = URL.createObjectURL(file); const audio = new Audio()
    audio.preload = 'metadata'; audio.src = url
    audio.onloadedmetadata = () => { setPodcastDuration(Math.round(audio.duration || 0)); URL.revokeObjectURL(url) }
    audio.onerror = () => URL.revokeObjectURL(url)
  }
  async function publishPodcast() {
    setError(''); setMessage('')
    if (!supabase) { setError('Supabase is not configured.'); return }
    const current = podcasts[adminModule]
    if (!podcastFile && !current) { setError('Please select a podcast audio file first.'); return }
    const detectedModule = podcastFile ? detectFileModule(podcastFile.name) : null
    if (detectedModule && detectedModule !== adminModule && !podcastMismatchConfirm) { setError('Warning: file name looks like Module ' + detectedModule + ', but selected module is Module ' + adminModule + '. Tick the confirmation checkbox only if this is correct.'); return }
    setPodcastUploading(true)
    try {
      let audioUrl = current?.audio_url || ''; let storagePath = current?.storage_path || ''
      let duration = podcastDuration || current?.duration_seconds || 0; let fileSize = current?.file_size || 0
      if (podcastFile) {
        const ext = (podcastFile.name.split('.').pop() || 'mp3').toLowerCase()
        storagePath = 'module-' + adminModule + '/podcast-' + Date.now() + '.' + ext
        const uploaded = await supabase.storage.from('podcasts').upload(storagePath, podcastFile, { contentType: podcastFile.type || 'audio/mpeg', upsert: false })
        if (uploaded.error) throw uploaded.error
        audioUrl = supabase.storage.from('podcasts').getPublicUrl(storagePath).data.publicUrl
        fileSize = podcastFile.size
      }
      const row = { module_id: adminModule, title: podcastTitle.trim() || 'Module ' + adminModule + ' Podcast', description: podcastDesc.trim(), audio_url: audioUrl, storage_path: storagePath, duration_seconds: duration, file_size: fileSize, updated_at: new Date().toISOString() }
      const saved = await supabase.from('module_podcasts').upsert(row).select().maybeSingle()
      if (saved.error) throw saved.error
      let historyWarning = ''
      if (podcastFile) {
        const archiveError = await archiveCurrentUpload(adminModule, 'podcast', 'replaced', 'replaced')
        const recordError = await recordNewUpload(adminModule, 'podcast', podcastFile.name, 1, { Duration: formatTime(duration) }, saved.data || row, storagePath)
        historyWarning = archiveError || recordError
        await refreshUploadHistory()
      }
      setPodcasts(prev => ({ ...prev, [adminModule]: saved.data || row }))
      setContentMeta(prev => ({ ...prev, podcasts: { ...prev.podcasts, [adminModule]: row.updated_at } }))
      setPodcastFile(null); setPodcastMismatchConfirm(false)
      setMessage('Module ' + adminModule + ' podcast published successfully. Learners can now listen from the Podcast tab.' + (historyWarning ? ' History warning: ' + historyWarning + ' Run supabase-update-v7-multi-grand-tests.sql.' : ' Upload History updated.'))
      logActivity('Podcast published', 'Module ' + adminModule)
    } catch (err) {
      setError((err.message || 'Podcast upload failed.') + ' If this is the first podcast upload, run supabase-update-v5-podcast.sql in Supabase SQL Editor.')
    }
    setPodcastUploading(false)
  }
  function removePodcast() {
    const target = activeUploadFor(adminModule, 'podcast')
    if (target) setDeleteTarget(target)
  }
  async function publishSummaryVideo() {
    setError(''); setMessage('')
    if (!supabase) { setError('Supabase is not configured.'); return }
    const videoId = youtubeVideoId(videoLink)
    if (!videoId) { setError('Please paste a correct YouTube link. Examples: https://www.youtube.com/watch?v=VIDEO_ID or https://youtu.be/VIDEO_ID'); return }
    setVideoUploading(true)
    try {
      const auto = summaryVideoAutoMeta(adminModule)
      const row = { module_id: adminModule, title: auto.title, description: auto.description, youtube_url: 'https://www.youtube.com/watch?v=' + videoId, video_id: videoId, updated_at: new Date().toISOString(), updated_by: user?.email || '' }
      const saved = await supabase.from('module_summary_videos').upsert(row).select().maybeSingle()
      if (saved.error) throw saved.error
      setSummaryVideos(prev => ({ ...prev, [adminModule]: saved.data || row })); setSummaryVideosError('')
      setMessage('Module ' + adminModule + ' Summary Video published successfully. Learners can now watch it from the Summary Video tab.')
      logActivity('Summary Video published', 'Module ' + adminModule)
    } catch (err) {
      setError((err.message || 'Summary Video publish failed.') + ' If this is the first Summary Video, run supabase-update-v8-9-9-summary-video.sql in Supabase SQL Editor.')
    }
    setVideoUploading(false)
  }
  async function removeSummaryVideo() {
    if (!summaryVideos[adminModule]) return
    if (!window.confirm('Remove Module ' + adminModule + ' Summary Video from the learner side?\n\nThe YouTube video will not be deleted. Only the link in Pro-NITTT will be removed.')) return
    setError(''); setMessage(''); setVideoUploading(true)
    try {
      const deleted = await supabase.from('module_summary_videos').delete().eq('module_id', adminModule)
      if (deleted.error) throw deleted.error
      setSummaryVideos(prev => { const next = { ...prev }; delete next[adminModule]; return next })
      setVideoLink(''); setMessage('Module ' + adminModule + ' Summary Video removed from the learner side.')
      logActivity('Summary Video removed', 'Module ' + adminModule)
    } catch (err) {
      setError((err.message || 'Summary Video remove failed.') + ' Run supabase-update-v8-9-9-summary-video.sql in Supabase SQL Editor.')
    }
    setVideoUploading(false)
  }
  function podcastPositionKey(moduleId) { return 'pronittt_podcast_' + (user?.id || 'guest') + '_' + moduleId }
  function onPodcastLoaded() {
    const audio = audioRef.current; if (!audio) return
    const dur = audio.duration || selectedPodcast?.duration_seconds || 0
    setPodcastDur(dur); audio.playbackRate = podcastRate
    const saved = Number(load(podcastPositionKey(selectedModule.id), 0)) || 0
    const limit = canFullPodcast ? dur : Math.min(600, dur)
    if (saved > 5 && saved < limit - 3) { audio.currentTime = saved; setPodcastPos(saved) } else setPodcastPos(0)
  }
  function onPodcastTime() {
    const audio = audioRef.current; if (!audio) return
    const limit = canFullPodcast ? (podcastDur || audio.duration || 0) : 600
    if (!canFullPodcast && audio.currentTime >= limit) {
      audio.pause(); audio.currentTime = limit; setPodcastPos(limit)
      setMessage('Free preview completed. Unlock the Module Pack or All 8 Modules Pack to listen to the full podcast.')
      return
    }
    setPodcastPos(audio.currentTime)
    if (Math.floor(audio.currentTime) % 5 === 0) save(podcastPositionKey(selectedModule.id), audio.currentTime)
  }
  function changePodcastRate(rate) { setPodcastRate(rate); if (audioRef.current) audioRef.current.playbackRate = rate }
  function restartPodcast() { if (audioRef.current) { audioRef.current.currentTime = 0; setPodcastPos(0); save(podcastPositionKey(selectedModule.id), 0); audioRef.current.play() } }

  function selectComicFiles(fileList) {
    setError(''); setMessage('')
    const files = Array.from(fileList || [])
    if (!files.length) return
    const bad = files.find(file => !file.name.toLowerCase().endsWith('.pdf') && file.type !== 'application/pdf')
    if (bad) { setError('Please select PDF comic files only. Wrong file: ' + bad.name); return }
    const big = files.find(file => file.size > 50 * 1024 * 1024)
    if (big) { setError('Comic PDF is above 50 MB: ' + big.name + '. Please compress the PDF and upload again.'); return }
    const sorted = [...files].sort((a, b) => (detectComicPart(a.name) || 999) - (detectComicPart(b.name) || 999) || a.name.localeCompare(b.name))
    setComicFiles(sorted); setComicMismatchConfirm(false)
    const firstPart = detectComicPart(sorted[0].name)
    if (firstPart) setComicPartNo(firstPart)
  }
  async function publishComics() {
    setError(''); setMessage('')
    if (!supabase) { setError('Supabase is not configured.'); return }
    const existingParts = comics[adminModule] || []
    if (!comicFiles.length) {
      const current = existingParts.find(part => Number(part.part_no) === Number(comicPartNo))
      if (!current) { setError('Please select a comic PDF first. Example file name: Module' + adminModule + '-Part1-Comic.pdf'); return }
      setComicUploading(true)
      try {
        const auto = comicAutoMeta(adminModule, comicPartNo)
        const row = { ...current, title: auto.title, description: auto.description, updated_at: new Date().toISOString(), updated_by: user?.email || '' }
        const saved = await supabase.from('module_comics').upsert(row, { onConflict: 'module_id,part_no' }).select().maybeSingle()
        if (saved.error) throw saved.error
        setComics(prev => ({ ...prev, [adminModule]: sortComicParts((prev[adminModule] || []).map(part => Number(part.part_no) === Number(comicPartNo) ? (saved.data || row) : part)) }))
        setMessage('Module ' + adminModule + ' Comic Part ' + comicPartNo + ' auto title and description updated successfully.')
      } catch (err) {
        setError((err.message || 'Comic update failed.') + ' Run supabase-update-v8-9-comics.sql in Supabase SQL Editor, then try again.')
      }
      setComicUploading(false); return
    }
    const planned = comicFiles.map(file => ({ file, partNo: detectComicPart(file.name) || (comicFiles.length === 1 ? Number(comicPartNo) : null), detectedModule: detectFileModule(file.name) }))
    if (planned.some(item => item.partNo && (item.partNo < 1 || item.partNo > 99))) { setError('Comic Part number must be between 1 and 99.'); return }
    if (planned.some(item => !item.partNo)) { setError('Part number was not found in one file name. Rename files like Module' + adminModule + '-Part1-Comic.pdf, Module' + adminModule + '-Part2-Comic.pdf, or upload one PDF at a time and select the Part number.'); return }
    const seenParts = new Set(); const duplicateParts = []
    planned.forEach(item => { if (seenParts.has(item.partNo)) duplicateParts.push(item.partNo); seenParts.add(item.partNo) })
    if (duplicateParts.length) { setError('Comic Part ' + Array.from(new Set(duplicateParts)).join(', ') + ' is selected more than once. Keep only one PDF for each Part.'); return }
    const mismatched = planned.filter(item => item.detectedModule && item.detectedModule !== adminModule)
    if (mismatched.length && !comicMismatchConfirm) { setError('Warning: ' + mismatched.map(item => item.file.name + ' looks like Module ' + item.detectedModule).join('; ') + ', but selected module is Module ' + adminModule + '. Tick the confirmation checkbox only if this is correct.'); return }
    const replacing = planned.filter(item => existingParts.some(part => Number(part.part_no) === item.partNo))
    if (replacing.length && !window.confirm('Replace existing Module ' + adminModule + ' Comic Part ' + replacing.map(item => item.partNo).join(', ') + '?\n\nOld version will move to Upload History as Replaced. Other comic parts will not change.')) return
    setComicUploading(true)
    try {
      const savedRows = []; const warnings = []
      for (const item of planned) {
        const storagePath = 'module-' + adminModule + '/part-' + item.partNo + '-' + Date.now() + '-' + Math.random().toString(36).slice(2, 8) + '.pdf'
        const uploaded = await supabase.storage.from('comics').upload(storagePath, item.file, { contentType: 'application/pdf', upsert: false })
        if (uploaded.error) throw uploaded.error
        const pdfUrl = supabase.storage.from('comics').getPublicUrl(storagePath).data.publicUrl
        const auto = comicAutoMeta(adminModule, item.partNo)
        const row = { module_id: adminModule, part_no: item.partNo, title: auto.title, description: auto.description, file_name: item.file.name, pdf_url: pdfUrl, storage_path: storagePath, file_size: item.file.size, updated_at: new Date().toISOString(), updated_by: user?.email || '' }
        const saved = await supabase.from('module_comics').upsert(row, { onConflict: 'module_id,part_no' }).select().maybeSingle()
        if (saved.error) throw saved.error
        const archiveError = await archiveCurrentUpload(adminModule, 'comics', 'replaced', 'replaced', item.partNo)
        const recordError = await recordNewUpload(adminModule, 'comics', item.file.name, 1, { PartNo: item.partNo, SetNo: item.partNo }, saved.data || row, storagePath)
        if (archiveError || recordError) warnings.push('Part ' + item.partNo + ': ' + (archiveError || recordError))
        savedRows.push(saved.data || row)
      }
      setComics(prev => {
        const map = new Map((prev[adminModule] || []).map(part => [Number(part.part_no), part]))
        savedRows.forEach(row => map.set(Number(row.part_no), row))
        return { ...prev, [adminModule]: sortComicParts(Array.from(map.values())) }
      })
      setContentMeta(prev => ({ ...prev, comics: { ...(prev.comics || {}), [adminModule]: new Date().toISOString() } }))
      await refreshUploadHistory()
      setComicFiles([]); setComicMismatchConfirm(false); setComicsError('')
      setMessage('Module ' + adminModule + ' Comic Part ' + planned.map(item => item.partNo).join(', ') + ' published successfully. Learners can now read from the Comics tab.' + (warnings.length ? ' History warning: ' + warnings.join(' | ') + ' Run supabase-update-v8-9-comics.sql.' : ' Upload History updated.'))
      logActivity('Comic published', 'Module ' + adminModule + ' Part ' + planned.map(item => item.partNo).join(', '))
    } catch (err) {
      setError((err.message || 'Comic upload failed.') + ' If this is the first comic upload, run supabase-update-v8-9-comics.sql in Supabase SQL Editor.')
    }
    setComicUploading(false)
  }
  function removeComicPart(partNo) {
    const target = activeUploadFor(adminModule, 'comics', uploadHistory, partNo)
    if (target) setDeleteTarget(target)
  }
  function comicResumeIndex(moduleId) {
    const parts = sortComicParts(comics[moduleId] || [])
    const saved = Number(load(comicResumeKey(moduleId), 0)) || 0
    const index = parts.findIndex(part => Number(part.part_no) === saved)
    return index >= 0 ? index : 0
  }
  async function toggleComicFullscreen() {
    const reader = comicReaderRef.current
    if (!reader) return
    try {
      if (document.fullscreenElement) { await document.exitFullscreen(); return }
      if (comicExpanded) { setComicExpanded(false); setComicZoom(100); setComicFsControls(false); return }
      setComicZoom(100); setComicFsControls(true)
      if (reader.requestFullscreen) {
        try { await reader.requestFullscreen({ navigationUI: 'hide' }) }
        catch { await reader.requestFullscreen() }
      } else {
        setComicExpanded(true)
      }
    } catch {
      setComicExpanded(true)
    }
  }
  async function toggleImmersive(kind) {
    const el = kind === 'flash' ? flashStageRef.current : slideStageRef.current
    try {
      if (document.fullscreenElement) { await document.exitFullscreen(); return }
      if (immersiveExpanded && immersiveKind === kind) { setImmersiveExpanded(false); setImmersiveKind(null); return }
      if (!el) return
      setImmersiveKind(kind)
      if (el.requestFullscreen) {
        try { await el.requestFullscreen({ navigationUI: 'hide' }) }
        catch { await el.requestFullscreen() }
      } else {
        setImmersiveExpanded(true)
      }
    } catch {
      setImmersiveExpanded(true)
    }
  }
  function moveFlash(dir) {
    if (!flashcards.length) return
    setFlashIdx(i => (i + dir + flashcards.length) % flashcards.length)
    setFlipped(false)
  }
  function moveSlide(dir) {
    setSlidePlaying(false)
    setSlideIdx(i => Math.max(0, Math.min(slides.length - 1, i + dir)))
  }
  function onStageTouchStart(e) { stageTouchXRef.current = e.touches[0]?.clientX ?? null }
  function onStageTouchEnd(kind, e) {
    const startX = stageTouchXRef.current
    stageTouchXRef.current = null
    if (startX === null) return
    const endX = e.changedTouches[0]?.clientX ?? startX
    if (Math.abs(startX - endX) <= 55) return
    stageSwipeAtRef.current = Date.now()
    const dir = startX - endX > 55 ? 1 : -1
    if (kind === 'flash') moveFlash(dir)
    else moveSlide(dir)
  }
  function openComicIndex(index) {
    const parts = sortComicParts(comics[selectedModule.id] || [])
    if (!parts.length) return
    const safe = Math.max(0, Math.min(index, parts.length - 1))
    setComicIdx(safe); setComicPage(1); setComicZoom(100); save(comicResumeKey(selectedModule.id), parts[safe].part_no)
  }
  function comicTouchDistance(touches) {
    const dx = touches[0].clientX - touches[1].clientX
    const dy = touches[0].clientY - touches[1].clientY
    return Math.hypot(dx, dy)
  }
  function onComicTouchStart(e) {
    comicLastTouchRef.current = Date.now()
    if (e.touches.length === 2) {
      comicGestureRef.current = { type: 'pinch', distance: comicTouchDistance(e.touches), zoom: comicZoom }
      return
    }
    const t = e.touches[0]
    if (t) comicGestureRef.current = { type: 'touch', x: t.clientX, y: t.clientY, time: Date.now(), scrollLeft: comicPageScrollRef.current?.scrollLeft || 0, scrollTop: comicPageScrollRef.current?.scrollTop || 0 }
  }
  function onComicTouchMove(e) {
    const g = comicGestureRef.current
    if (!g) return
    if (g.type === 'pinch' && e.touches.length === 2) {
      if (g.distance > 0) setComicZoom(Math.max(50, Math.min(300, Math.round(g.zoom * comicTouchDistance(e.touches) / g.distance / 5) * 5)))
      return
    }
    if (g.type === 'touch' && e.touches.length === 1 && comicZoom > 100 && (comicFullscreen || comicExpanded)) {
      const t = e.touches[0]
      const el = comicPageScrollRef.current
      if (t && el) { el.scrollLeft = g.scrollLeft - (t.clientX - g.x); el.scrollTop = g.scrollTop - (t.clientY - g.y) }
    }
  }
  function onComicTouchEnd(e) {
    comicLastTouchRef.current = Date.now()
    const g = comicGestureRef.current
    if (!g) return
    if (g.type === 'pinch') { if (e.touches.length === 0) comicGestureRef.current = null; return }
    comicGestureRef.current = null
    const t = e.changedTouches[0]
    if (!t) return
    const dx = t.clientX - g.x
    const dy = t.clientY - g.y
    if (Math.abs(dx) < 12 && Math.abs(dy) < 12 && Date.now() - g.time < 350) {
      if (comicFullscreen || comicExpanded) setComicFsControls(v => !v)
      return
    }
    if (comicZoom <= 100 && Math.abs(dx) > 55 && Math.abs(dx) > Math.abs(dy) * 1.4) {
      if (dx < 0) setComicPage(page => Math.min(comicPageCount || page, page + 1))
      else setComicPage(page => Math.max(1, page - 1))
    }
  }

  async function readQuestionCsv(file, options = {}) {
    const fallbackModuleId = options.fallbackModuleId || adminModule
    const forceModuleId = options.forceModuleId || null
    const rows = parseCSV(await file.text())
    const detected = detectQuestionColumns(rows)
    const errors = []; const warnings = []; const questions = []; const seen = new Map()
    const detectedModule = detectFileModule(file.name)
    const fileSetNo = detectFileSetNo(file.name)
    let csvModule = null
    let csvSetNo = null
    let legacyPracticeSetNo = false
    let moduleId = forceModuleId || detectedModule || fallbackModuleId
    if (!detected.map) {
      errors.push('CSV header not recognized. Detected columns: ' + (detected.headers || []).join(', ') + '. Required columns: Question, Option_A, Option_B, Option_C, Option_D, Answer. Question_ID, Module, Unit and Topic columns are also supported.')
    } else {
      const map = detected.map
      const start = detected.headerIndex + 1
      const moduleCounts = {}
      if (map.module >= 0) {
        rows.slice(start).forEach(r => {
          const match = txt(r[map.module]).match(/(?:^|\D)([1-8])(?:\D|$)/)
          if (match) moduleCounts[Number(match[1])] = (moduleCounts[Number(match[1])] || 0) + 1
        })
      }
      const csvModules = Object.entries(moduleCounts)
        .map(([id, count]) => ({ id: Number(id), count }))
        .sort((a, b) => b.count - a.count || a.id - b.id)
      csvModule = csvModules[0]?.id || null
      moduleId = forceModuleId || csvModule || detectedModule || fallbackModuleId
      if (!forceModuleId && csvModule && detectedModule && csvModule !== detectedModule) {
        errors.push('File name looks like Module ' + detectedModule + ', but CSV Module column shows Module ' + csvModule + '. Correct the file name or CSV Module column before bulk publishing.')
      }
      if (csvModules.length > 1) {
        errors.push('CSV Module column contains more than one module (' + csvModules.map(x => 'Module ' + x.id + ': ' + x.count + ' rows').join(', ') + '). One CSV must contain only one module.')
      }
      const setCounts = {}
      if (map.setNo >= 0) {
        rows.slice(start).forEach(r => {
          const match = txt(r[map.setNo]).match(/\d+/)
          if (match) setCounts[Number(match[0])] = (setCounts[Number(match[0])] || 0) + 1
        })
      }
      const csvSets = Object.entries(setCounts)
        .map(([id, count]) => ({ id: Number(id), count }))
        .sort((a, b) => b.count - a.count || a.id - b.id)
      csvSetNo = csvSets[0]?.id || null
      legacyPracticeSetNo = !fileSetNo && csvSets.length === 5 && csvSets.every((x, index) => x.id === index + 1 && x.count === 20)
      if (legacyPracticeSetNo) {
        csvSetNo = null
        warnings.push('Legacy Module-Quiz CSV: SetNo 1-5 means five 20-question practice groups inside one 100-question Grand Test. It is not five Grand Tests. Bulk Replace will match this file by its existing file name.')
      } else if (csvSets.length > 1) {
        errors.push('CSV SetNo column contains more than one Grand Test set (' + csvSets.map(x => 'Set ' + x.id + ': ' + x.count + ' rows').join(', ') + '). One CSV must contain only one Grand Test set.')
      }
      if (fileSetNo && csvSetNo && fileSetNo !== csvSetNo) {
        errors.push('File name shows Set ' + fileSetNo + ', but CSV SetNo column shows Set ' + csvSetNo + '. Correct the file name or CSV SetNo column before publishing.')
      }
      let moduleMismatch = 0
      rows.slice(start).forEach((r, idx) => {
        const rowNo = idx + start + 1
        const cell = index => index >= 0 ? txt(r[index]) : ''
        const options = [cell(map.optionA), cell(map.optionB), cell(map.optionC), cell(map.optionD)]
        const answer = parseAnswerIndex(cell(map.answer), options)
        const unit = cell(map.unit)
        const q = {
          id: cell(map.id), q: cell(map.question), options, answer,
          explanation: cell(map.explanation), topic: cell(map.topic) || formatUnitLabel(unit), unit
        }
        const moduleMatch = cell(map.module).match(/(?:^|\D)([1-8])(?:\D|$)/)
        if (moduleMatch && Number(moduleMatch[1]) !== moduleId) moduleMismatch++
        if (!isValidQuestion(q)) errors.push('Row ' + rowNo + ': actual question, 4 options and answer A-D are required. Check the Question, Option_A-D and Answer columns.')
        else if (new Set(options.map(o => o.toLowerCase())).size !== 4) errors.push('Row ' + rowNo + ': duplicate options found. All 4 options must be different.')
        else {
          const key = exactQuestionKey(moduleId, q)
          if (seen.has(key)) warnings.push('Row ' + rowNo + ': duplicate question already in row ' + seen.get(key) + '. This row is kept so the Grand Test remains 100 questions; correct this duplicate row later for best quality.')
          else seen.set(key, rowNo)
          questions.push(q)
        }
      })
      if (moduleMismatch && forceModuleId) errors.push('CSV Module column shows Module ' + csvModule + ' in ' + moduleMismatch + ' rows, but Module ' + moduleId + ' is selected. Select the correct module before publishing.')
    }
    if (questions.length !== 100) errors.push('Exactly 100 valid questions required for one Grand Test. Found ' + questions.length + '. Each CSV must be one complete 100Qs set covering all module topics.')
    const newKeys = questionKeySet(moduleId, questions)
    const overlaps = options.skipOverlap ? [] : activeQuestionSets(moduleId).map(set => ({
      setNo: set.set_no,
      common: commonKeyCount(newKeys, questionKeySet(moduleId, set.questions))
    })).sort((a, b) => b.common - a.common)
    const overlap = overlaps[0] || { setNo: 0, common: 0 }
    const topicsCovered = new Set(questions.map((q, i) => q.topic || questionTopic(q, moduleId, i))).size
    return {
      moduleId, fileName: file.name, fileSize: file.size, detectedModule, csvModule, fileSetNo, csvSetNo, legacyPracticeSetNo,
      data: questions, csvFormat: detected.label, overlap, overlaps, topicsCovered,
      errors: errors.slice(0, 20), warnings: warnings.slice(0, 20)
    }
  }
  async function parseQuestionsFile(file, moduleId = adminModule, openPreview = false, replaceSetNo = null) {
    setError(''); setMessage(''); setBulkPending(null); setBulkMismatchConfirm(false)
    const parsed = await readQuestionCsv(file, { forceModuleId: moduleId })
    const errors = [...parsed.errors]
    const fileSetNo = detectFileSetNo(file.name)
    const declaredSetNo = fileSetNo || parsed.csvSetNo || null
    const setNo = replaceSetNo ? Number(replaceSetNo) : plannedNewSetNo(moduleId, declaredSetNo)
    const existingSameSet = declaredSetNo ? activeQuestionSets(moduleId).find(set => set.set_no === declaredSetNo) : null
    const sameNameSets = activeQuestionSets(moduleId).filter(set => normalizeFileNameKey(set.file_name) === normalizeFileNameKey(file.name))
    const sameNameBroken = sameNameSets.find(set => brokenQuestionCount(set.questions))
    if (!replaceSetNo && sameNameBroken) {
      errors.push('This CSV matches existing Module ' + moduleId + ' Grand Test ' + sameNameBroken.set_no + ' by file name, which is in Error status. Do not upload it as a new Grand Test. Use Replace This Set on Grand Test ' + sameNameBroken.set_no + ', or use Bulk Replace Error GTs.')
    } else if (!replaceSetNo && parsed.legacyPracticeSetNo && sameNameSets.length) {
      errors.push('This legacy Module-Quiz CSV already matches existing Module ' + moduleId + ' Grand Test ' + sameNameSets[0].set_no + ' by file name. For a new Grand Test, use a new set file name and one SetNo value in all 100 rows.')
    }
    if (replaceSetNo && declaredSetNo && declaredSetNo !== Number(replaceSetNo)) errors.push('This CSV shows Set ' + declaredSetNo + ', but you are replacing Grand Test ' + replaceSetNo + '. Select the correct CSV for Grand Test ' + replaceSetNo + '.')
    if (!replaceSetNo && existingSameSet) {
      const existingBroken = brokenQuestionCount(existingSameSet.questions)
      errors.push(existingBroken
        ? 'This CSV matches existing Module ' + moduleId + ' Grand Test ' + declaredSetNo + ', which is in Error status. Do not upload it as a new Grand Test. Use Replace This Set on that Grand Test, or use Bulk Replace Error GTs for many files.'
        : 'This CSV matches existing Module ' + moduleId + ' Grand Test ' + declaredSetNo + '. For a new Grand Test, use the next set number in the file name and CSV SetNo column, for example M' + moduleId + '_Set' + nextQuestionSetNo(moduleId) + '_Questions.csv.')
    }
    if (parsed.overlap.common >= 90 && parsed.overlap.setNo !== setNo) errors.push('This CSV has ' + parsed.overlap.common + ' questions already present in Grand Test ' + parsed.overlap.setNo + '. A duplicate Grand Test cannot be created. Please upload a new 100-question set.')
    const range = practiceRange(setNo)
    setPendingMismatchConfirm(false)
    setPending({
      type: 'questions', moduleId, fileName: parsed.fileName, detectedModule: parsed.detectedModule,
      data: parsed.data, csvFormat: parsed.csvFormat, setNo, declaredSetNo, replaceSetNo: replaceSetNo ? Number(replaceSetNo) : null, overlap: parsed.overlap,
      counts: { Questions: parsed.data.length, GrandTest: setNo, SetNo: setNo, PracticeQuizzes: range[0] + '-' + range[1], TopicsCovered: parsed.topicsCovered },
      errors: errors.slice(0, 20), warnings: (parsed.warnings || []).slice(0, 20), legacyPracticeSetNo: parsed.legacyPracticeSetNo
    })
    if (openPreview) setAdminTab('Upload Content')
  }
  async function parseBulkQuestionFiles(fileList, fallbackModuleId = adminModule, mode = 'new') {
    const files = Array.from(fileList || [])
      .filter(file => /\.csv$/i.test(file.name))
      .sort((a, b) => a.name.localeCompare(b.name, undefined, { numeric: true, sensitivity: 'base' }))
    if (!files.length) { setError('Please select one or more Grand Test CSV files.'); return }
    setError(''); setMessage(''); setPending(null); setPendingMismatchConfirm(false); setBulkMismatchConfirm(false); setBulkBusy(true)
    const items = []
    const existingByModule = {}
    const existingSetsFor = moduleId => {
      if (!existingByModule[moduleId]) {
        existingByModule[moduleId] = activeQuestionSets(moduleId).map(set => ({ setNo: set.set_no, fileName: set.file_name || '', broken: brokenQuestionCount(set.questions), questionCount: set.questions.length, keySet: questionKeySet(moduleId, set.questions) }))
      }
      return existingByModule[moduleId]
    }
    try {
      for (let i = 0; i < files.length; i++) {
        const file = files[i]
        setBulkProgress({ done: i, total: files.length, text: 'Reading and checking ' + (i + 1) + ' of ' + files.length + ': ' + file.name })
        const parsed = await readQuestionCsv(file, { fallbackModuleId, skipOverlap: true })
        const baseErrors = [...parsed.errors]
        const baseWarnings = [...(parsed.warnings || [])]
        const keySet = questionKeySet(parsed.moduleId, parsed.data)
        const overlaps = existingSetsFor(parsed.moduleId)
          .map(set => ({ setNo: set.setNo, common: commonKeyCount(keySet, set.keySet) }))
          .sort((a, b) => b.common - a.common)
        const overlap = overlaps[0] || { setNo: 0, common: 0 }
        const fileSetNo = detectFileSetNo(file.name)
        const existingSets = existingSetsFor(parsed.moduleId)
        let targetSetNo = null
        let currentBroken = 0
        let currentFileName = ''
        const declaredSetNo = fileSetNo || parsed.csvSetNo || null
        const sameNameSets = existingSets.filter(set => normalizeFileNameKey(set.fileName) === normalizeFileNameKey(file.name))
        if (mode === 'replace') {
          targetSetNo = declaredSetNo
          if (!targetSetNo && sameNameSets.length === 1) targetSetNo = sameNameSets[0].setNo
          if (!targetSetNo && sameNameSets.length > 1) {
            const brokenSameName = sameNameSets.filter(set => set.broken)
            if (brokenSameName.length === 1) targetSetNo = brokenSameName[0].setNo
            else baseErrors.push('This file name matches more than one existing Module ' + parsed.moduleId + ' Grand Test (' + sameNameSets.map(set => 'Grand Test ' + set.setNo).join(', ') + '). Rename it like M' + parsed.moduleId + '_Set<Error GT number>_Questions.csv and select it again.')
          }
          if (targetSetNo && parsed.legacyPracticeSetNo) baseWarnings.push('Matched existing Module ' + parsed.moduleId + ' Grand Test ' + targetSetNo + ' by file name. Same Grand Test number will replace; no new Grand Test will be created.')
          if (!targetSetNo && !sameNameSets.length) baseErrors.push(parsed.legacyPracticeSetNo
            ? 'Legacy Module-Quiz file: SetNo 1-5 is practice grouping, not the Grand Test number, and this file name does not match an existing Grand Test. Rename it like M' + parsed.moduleId + '_Set<Error GT number>_Questions.csv, or use Replace This Set on the correct Error Grand Test.'
            : 'Grand Test number is missing in the file name and CSV SetNo column. Rename it like M' + parsed.moduleId + '_Set1_Questions.csv so Bulk Replace can match the existing Error Grand Test.')
          const target = targetSetNo ? existingSets.find(set => set.setNo === targetSetNo) : null
          if (targetSetNo && !target) baseErrors.push('Module ' + parsed.moduleId + ' Grand Test ' + targetSetNo + ' is not present now. Bulk Replace works only for existing Error Grand Tests. Check the Set number in the file name, or use Bulk New Upload for a new Grand Test.')
          if (target) {
            currentBroken = target.broken
            currentFileName = target.fileName || ''
            if (!target.broken) baseErrors.push('Module ' + parsed.moduleId + ' Grand Test ' + targetSetNo + ' is already correct and active, not in Error status. Remove this file from Bulk Replace. Use Replace This Set only if you intentionally want to change that one Grand Test.')
          }
          const otherOverlap = overlaps.find(set => set.setNo !== targetSetNo && set.common >= 90)
          if (otherOverlap) baseErrors.push('This CSV has ' + otherOverlap.common + ' questions already present in Module ' + parsed.moduleId + ' Grand Test ' + otherOverlap.setNo + '. It cannot replace Grand Test ' + (targetSetNo || '?') + '. Remove this file or select the correct CSV.')
        } else {
          const existingSameSet = declaredSetNo ? existingSets.find(set => set.setNo === declaredSetNo) : null
          const sameNameBroken = sameNameSets.find(set => set.broken)
          if (sameNameBroken) baseErrors.push('This CSV matches existing Module ' + parsed.moduleId + ' Grand Test ' + sameNameBroken.setNo + ' by file name, which is in Error status. Bulk New Upload would create a new Grand Test and leave the Error Grand Test unchanged. Use Bulk Replace Error GTs for this file.')
          else if (parsed.legacyPracticeSetNo && sameNameSets.length) baseErrors.push('This legacy Module-Quiz CSV already matches existing Module ' + parsed.moduleId + ' Grand Test ' + sameNameSets[0].setNo + ' by file name. For Bulk New Upload, use a new set file name and one SetNo value in all 100 rows.')
          else if (existingSameSet && existingSameSet.broken) baseErrors.push('This CSV matches existing Module ' + parsed.moduleId + ' Grand Test ' + declaredSetNo + ', which is in Error status. Bulk New Upload would create a new Grand Test and leave the Error Grand Test unchanged. Use Bulk Replace Error GTs for this file.')
          else if (existingSameSet) baseErrors.push('This CSV matches existing Module ' + parsed.moduleId + ' Grand Test ' + declaredSetNo + '. For Bulk New Upload, use the next set numbers in file names and CSV SetNo columns so old and new Grand Tests do not get mixed.')
          else if (overlap.common >= 90) baseErrors.push('This CSV has ' + overlap.common + ' questions already present in Module ' + parsed.moduleId + ' Grand Test ' + overlap.setNo + '. Remove this duplicate file from bulk upload.')
        }
        items.push({ ...parsed, id: Date.now() + '-' + i + '-' + file.name, mode, fileSetNo, targetSetNo, currentBroken, currentFileName, overlap, overlaps, baseErrors: baseErrors.slice(0, 20), errors: baseErrors.slice(0, 20), baseWarnings: baseWarnings.slice(0, 20), warnings: baseWarnings.slice(0, 20), keySet })
      }
      items.sort((a, b) => a.moduleId - b.moduleId || (mode === 'replace' ? (a.targetSetNo || 999) - (b.targetSetNo || 999) : 0) || a.fileName.localeCompare(b.fileName, undefined, { numeric: true, sensitivity: 'base' }))
      const checkedItems = withBulkDuplicateErrors(items)
      setBulkPending({ fallbackModuleId, mode, items: checkedItems, createdAt: new Date().toISOString() })
      const ready = checkedItems.filter(item => !item.errors.length).length
      setMessage(checkedItems.length + ' Grand Test CSV files checked for ' + (mode === 'replace' ? 'Bulk Replace Error GTs' : 'Bulk New Upload') + '. ' + ready + ' ready' + (ready < checkedItems.length ? ', ' + (checkedItems.length - ready) + ' with errors. Fix or remove error files before ' + (mode === 'replace' ? 'replacing.' : 'publishing.') : mode === 'replace' ? '. Check the Module + Grand Test mapping and Replace All. Same GT numbers will remain; no new Grand Tests will be created.' : '. Check planned Grand Test numbers and publish all.'))
    } catch (err) {
      setError('Could not read bulk CSV files: ' + (err.message || err))
    }
    setBulkProgress(null); setBulkBusy(false)
  }
  async function publishBulkPending() {
    if (!bulkPending || bulkBusy) return
    const items = bulkPending.items || []
    const mode = bulkPending.mode || 'new'
    if (!items.length || items.some(item => item.errors.length)) { setError(mode === 'replace' ? 'Bulk Replace cannot start. Fix or remove every file with an error first.' : 'Bulk publish cannot start. Fix or remove every file with an error first.'); return }
    const otherModuleFiles = items.filter(item => item.moduleId !== bulkPending.fallbackModuleId)
    if (otherModuleFiles.length && !bulkMismatchConfirm) { setError('Warning: ' + otherModuleFiles.length + ' files belong to other modules. Tick the confirmation checkbox in Bulk Preview only if each file should ' + (mode === 'replace' ? 'replace the Grand Test shown for its own module.' : 'be published to the module shown beside it.')); return }
    if (!supabase) { setError('Supabase is not configured. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in Vercel.'); return }
    setBulkBusy(true); setError(''); setMessage('')
    const publishedIds = new Set()
    const historyWarnings = []
    const moduleRanges = {}
    try {
      const moduleIds = Array.from(new Set(items.map(item => item.moduleId)))
      setBulkProgress({ done: 0, total: items.length, text: mode === 'replace' ? 'Checking latest Error Grand Tests in Supabase...' : 'Checking latest Grand Test numbers in Supabase...' })
      const latest = await supabase.from('module_question_sets').select('module_id,set_no,title,file_name,questions,question_count,status,created_at,updated_at').in('module_id', moduleIds)
      if (latest.error) throw new Error('Supabase check failed: ' + latest.error.message + ' Please run supabase-update-v7-multi-grand-tests.sql and check admin email.')
      const latestRows = latest.data || []
      const latestActiveRows = latestRows.filter(row => row.status !== 'deleted' && Array.isArray(row.questions) && row.questions.length)
      moduleIds.forEach(moduleId => {
        if (bank[moduleId]?.length && !latestRows.some(row => row.module_id === moduleId && Number(row.set_no) === 1)) {
          latestActiveRows.push({ module_id: moduleId, set_no: 1, title: 'Grand Test 1', file_name: 'Existing Questions CSV', questions: bank[moduleId], question_count: bank[moduleId].length, status: 'active', updated_at: contentMeta.questions[moduleId] || null, legacy: true })
        }
      })
      const latestActiveByModule = {}
      moduleIds.forEach(moduleId => {
        latestActiveByModule[moduleId] = latestActiveRows.filter(row => row.module_id === moduleId).map(row => ({ setNo: Number(row.set_no), fileName: row.file_name || '', questions: row.questions, broken: brokenQuestionCount(row.questions), keySet: questionKeySet(moduleId, row.questions), row }))
      })
      let planned = []
      let activeHistoryByTarget = {}
      if (mode === 'replace') {
        const problems = []
        items.forEach(item => {
          const targetSetNo = Number(item.targetSetNo)
          const target = latestActiveByModule[item.moduleId].find(set => set.setNo === targetSetNo)
          if (!target) problems.push({ item, error: 'Module ' + item.moduleId + ' Grand Test ' + targetSetNo + ' is not present now. Bulk Replace works only for existing Error Grand Tests. Remove this file or check the Set number.' })
          else if (!target.broken) problems.push({ item, error: 'Module ' + item.moduleId + ' Grand Test ' + targetSetNo + ' is already correct and active, not in Error status. Remove this file from Bulk Replace.' })
          const otherOverlap = latestActiveByModule[item.moduleId]
            .filter(set => set.setNo !== targetSetNo)
            .map(set => ({ setNo: set.setNo, common: commonKeyCount(item.keySet, set.keySet) }))
            .sort((a, b) => b.common - a.common)[0]
          if (otherOverlap && otherOverlap.common >= 90) problems.push({ item, error: 'Latest Supabase check: this CSV has ' + otherOverlap.common + ' questions already present in Module ' + item.moduleId + ' Grand Test ' + otherOverlap.setNo + '. It cannot replace Grand Test ' + targetSetNo + '. Remove this file.' })
        })
        if (problems.length) {
          setBulkPending(prev => prev ? { ...prev, items: withBulkDuplicateErrors(prev.items.map(item => {
            const found = problems.filter(problem => problem.item.id === item.id)
            return found.length ? { ...item, baseErrors: [...item.baseErrors, ...found.map(problem => problem.error)] } : item
          })) } : prev)
          throw new Error(problems.length + ' file(s) cannot be used for Bulk Replace after the latest Supabase check. Remove the marked files and try again. No new Grand Tests were created.')
        }
        planned = items.map(item => {
          const targetSetNo = Number(item.targetSetNo)
          const target = latestActiveByModule[item.moduleId].find(set => set.setNo === targetSetNo)
          if (!moduleRanges[item.moduleId]) moduleRanges[item.moduleId] = { start: targetSetNo, end: targetSetNo, count: 0, setNos: [] }
          moduleRanges[item.moduleId].start = Math.min(moduleRanges[item.moduleId].start, targetSetNo)
          moduleRanges[item.moduleId].end = Math.max(moduleRanges[item.moduleId].end, targetSetNo)
          moduleRanges[item.moduleId].count += 1
          moduleRanges[item.moduleId].setNos.push(targetSetNo)
          return { ...item, setNo: targetSetNo, currentBroken: target.broken, currentFileName: target.fileName, currentQuestions: target.questions, currentUpdatedAt: target.row.updated_at || target.row.created_at || null }
        })
        const historyCheck = await supabase.from('upload_history').select('id,module_id,resource_type,file_name,item_count,counts,status,action,created_at,updated_at').eq('resource_type', 'questions').eq('status', 'active').in('module_id', moduleIds).limit(1000)
        if (historyCheck.error) historyWarnings.push('Upload History check: ' + historyCheck.error.message)
        else (historyCheck.data || []).forEach(row => { activeHistoryByTarget[row.module_id + '-' + historySetNo(row)] = row })
      } else {
        const usedByModule = {}
        moduleIds.forEach(moduleId => {
          usedByModule[moduleId] = new Set((latestActiveByModule[moduleId] || []).map(set => set.setNo))
        })
        const latestDuplicates = []
        items.forEach(item => {
          const overlap = latestActiveByModule[item.moduleId]
            .map(set => ({ setNo: set.setNo, common: commonKeyCount(item.keySet, set.keySet) }))
            .sort((a, b) => b.common - a.common)[0]
          if (overlap && overlap.common >= 90) latestDuplicates.push({ item, overlap })
        })
        if (latestDuplicates.length) {
          setBulkPending(prev => prev ? { ...prev, items: withBulkDuplicateErrors(prev.items.map(item => {
            const found = latestDuplicates.find(duplicate => duplicate.item.id === item.id)
            return found ? { ...item, baseErrors: [...item.baseErrors, 'Latest Supabase check: this CSV has ' + found.overlap.common + ' questions already present in Module ' + item.moduleId + ' Grand Test ' + found.overlap.setNo + '. Remove this duplicate file.'] } : item
          })) } : prev)
          throw new Error(latestDuplicates.length + ' duplicate file(s) found in the latest Supabase check. Remove the marked files and publish again. No existing Grand Test was overwritten.')
        }
        planned = items.map(item => {
          const declaredSetNo = item.fileSetNo || item.csvSetNo || null
          const setNo = plannedNewSetNo(item.moduleId, declaredSetNo, [...usedByModule[item.moduleId]])
          usedByModule[item.moduleId].add(setNo)
          if (!moduleRanges[item.moduleId]) moduleRanges[item.moduleId] = { start: setNo, end: setNo, count: 0, setNos: [] }
          moduleRanges[item.moduleId].start = Math.min(moduleRanges[item.moduleId].start, setNo)
          moduleRanges[item.moduleId].end = Math.max(moduleRanges[item.moduleId].end, setNo)
          moduleRanges[item.moduleId].count += 1
          moduleRanges[item.moduleId].setNos.push(setNo)
          return { ...item, setNo }
        })
      }
      const now = new Date().toISOString()
      const chunkSize = 4
      for (let start = 0; start < planned.length; start += chunkSize) {
        const chunk = planned.slice(start, start + chunkSize)
        setBulkProgress({ done: publishedIds.size, total: planned.length, text: (mode === 'replace' ? 'Replacing' : 'Publishing') + ' Grand Tests ' + (start + 1) + ' to ' + (start + chunk.length) + ' of ' + planned.length + '...' })
        const rows = chunk.map(item => ({
          module_id: item.moduleId,
          set_no: item.setNo,
          title: 'Grand Test ' + item.setNo,
          file_name: item.fileName,
          questions: item.data,
          question_count: item.data.length,
          status: 'active',
          updated_at: now,
          updated_by: user.email
        }))
        const saved = await supabase.from('module_question_sets').upsert(rows, { onConflict: 'module_id,set_no' }).select('module_id,set_no,title,file_name,questions,question_count,status,created_at,updated_at')
        if (saved.error) throw new Error('Supabase ' + (mode === 'replace' ? 'replace' : 'publish') + ' failed: ' + saved.error.message + ' Please run supabase-update-v7-multi-grand-tests.sql and check admin email.')
        chunk.forEach(item => publishedIds.add(item.id))
        ;(saved.data || rows).forEach(row => upsertQuestionSetState(row))
        setQuestionSetsError('')
        for (const item of chunk.filter(x => x.setNo === 1)) {
          const mirror = await supabase.from('module_questions').upsert({ module_id: item.moduleId, questions: item.data, updated_at: now, updated_by: user.email })
          if (mirror.error) historyWarnings.push('Module ' + item.moduleId + ' Grand Test 1 legacy mirror: ' + mirror.error.message)
          else {
            setBank(prev => ({ ...prev, [item.moduleId]: item.data }))
            setContentMeta(prev => ({ ...prev, questions: { ...prev.questions, [item.moduleId]: now } }))
          }
        }
        if (mode === 'replace') {
          for (const item of chunk) {
            const activeHistory = activeHistoryByTarget[item.moduleId + '-' + item.setNo]
            if (activeHistory) {
              const archived = await supabase.from('upload_history').update({ status: 'replaced', action: 'replaced', updated_at: now, deleted_at: null }).eq('id', activeHistory.id)
              if (archived.error) historyWarnings.push('Module ' + item.moduleId + ' Grand Test ' + item.setNo + ' history archive: ' + archived.error.message)
            } else {
              const range = practiceRange(item.setNo)
              const archived = await supabase.from('upload_history').insert({
                module_id: item.moduleId,
                resource_type: 'questions',
                file_name: item.currentFileName || 'Existing Questions CSV',
                item_count: item.currentQuestions?.length || 0,
                counts: { Questions: item.currentQuestions?.length || 0, GrandTest: item.setNo, SetNo: item.setNo, PracticeQuizzes: range[0] + '-' + range[1], BrokenQuestions: item.currentBroken },
                status: 'replaced',
                action: 'replaced',
                storage_path: null,
                uploaded_by: user.email,
                snapshot: item.currentQuestions || [],
                has_snapshot: Boolean(item.currentQuestions?.length),
                created_at: item.currentUpdatedAt || now,
                updated_at: now,
                deleted_at: null,
                notes: 'Old Error Grand Test archived automatically during Bulk Replace.'
              })
              if (archived.error) historyWarnings.push('Module ' + item.moduleId + ' Grand Test ' + item.setNo + ' history archive: ' + archived.error.message)
            }
          }
        }
        const historyRows = chunk.map(item => {
          const range = practiceRange(item.setNo)
          return {
            module_id: item.moduleId,
            resource_type: 'questions',
            file_name: item.fileName,
            item_count: item.data.length,
            counts: mode === 'replace'
              ? { ...item.counts, GrandTest: item.setNo, SetNo: item.setNo, PracticeQuizzes: range[0] + '-' + range[1], BulkReplace: planned.length, ReplacedBrokenQuestions: item.currentBroken }
              : { ...item.counts, GrandTest: item.setNo, SetNo: item.setNo, PracticeQuizzes: range[0] + '-' + range[1], BulkUpload: planned.length },
            status: 'active',
            action: 'uploaded',
            storage_path: null,
            uploaded_by: user.email,
            snapshot: item.data,
            has_snapshot: true
          }
        })
        const historySaved = await supabase.from('upload_history').insert(historyRows)
        if (historySaved.error) historyWarnings.push('Upload History: ' + historySaved.error.message)
        setBulkProgress({ done: publishedIds.size, total: planned.length, text: (mode === 'replace' ? 'Replaced ' : 'Published ') + publishedIds.size + ' of ' + planned.length + ' Grand Tests...' })
      }
      await refreshUploadHistory()
      const rangeText = mode === 'replace'
        ? Object.entries(moduleRanges).map(([moduleId, range]) => 'Module ' + moduleId + ': Grand Test ' + range.setNos.join(', ') + ' replaced (' + range.count + ')').join(' • ')
        : Object.entries(moduleRanges).map(([moduleId, range]) => 'Module ' + moduleId + ': Grand Test ' + [...range.setNos].sort((a, b) => a - b).join(', ') + ' (' + range.count + ')').join(' • ')
      setMessage(mode === 'replace'
        ? planned.length + ' Error Grand Tests replaced successfully. ' + rangeText + '. Same Grand Test numbers are retained and no new Grand Tests were created. Total ' + (planned.length * 100) + ' correct questions are now active.' + (historyWarnings.length ? ' History warning: ' + historyWarnings.join(' | ') + ' Run supabase-update-v7-multi-grand-tests.sql.' : ' Upload History updated: old Error versions are marked Replaced.')
        : planned.length + ' Grand Tests published successfully. ' + rangeText + '. Total ' + (planned.length * 100) + ' questions added. Previous Grand Tests remain active and were not replaced.' + (historyWarnings.length ? ' History warning: ' + historyWarnings.join(' | ') + ' Run supabase-update-v7-multi-grand-tests.sql.' : ' Upload History updated for every file.'))
      logActivity(mode === 'replace' ? 'Bulk Error Grand Tests replaced' : 'Bulk Grand Tests published', rangeText)
      setBulkPending(null); setBulkMismatchConfirm(false)
    } catch (err) {
      if (publishedIds.size) {
        setBulkPending(prev => prev ? { ...prev, items: withBulkDuplicateErrors(prev.items.filter(item => !publishedIds.has(item.id))) } : prev)
        setBulkMismatchConfirm(false)
        await refreshUploadHistory()
        setError(publishedIds.size + ' Grand Tests were ' + (mode === 'replace' ? 'replaced' : 'published') + ' successfully. Remaining files are still in Bulk Preview. ' + (err.message || 'Please try the remaining files again.'))
      } else setError(err.message || (mode === 'replace' ? 'Could not replace the Error Grand Tests.' : 'Could not publish the Grand Test CSV files.'))
    }
    setBulkBusy(false)
    setBulkProgress(null)
  }

  async function parseResourcesFile(file, moduleId = adminModule, openPreview = false) {
    setError(''); setMessage(''); setBulkPending(null); setBulkMismatchConfirm(false)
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
    setPendingMismatchConfirm(false)
    setPending({ type: 'resources', moduleId, fileName: file.name, detectedModule: detectFileModule(file.name), data, counts, errors: errors.slice(0, 20) })
    if (openPreview) setAdminTab('Upload Content')
  }
  async function publishPending() {
    if (!pending || pending.errors.length) return
    if (pending.detectedModule && pending.detectedModule !== pending.moduleId && !pendingMismatchConfirm) {
      setError('Warning: file name looks like Module ' + pending.detectedModule + ', but selected module is Module ' + pending.moduleId + '. Tick the confirmation checkbox only if this is correct.')
      return
    }
    setError(''); setMessage('')
    const now = new Date().toISOString()
    const type = pending.type
    let publishedSetNo = pending.setNo || 1
    let publishCounts = pending.counts
    const captured = captureCurrentUpload(pending.moduleId, type, pending.replaceSetNo || pending.setNo || 1)
    if (type === 'questions') {
      publishedSetNo = pending.replaceSetNo ? Number(pending.replaceSetNo) : plannedNewSetNo(pending.moduleId, pending.declaredSetNo)
      const range = practiceRange(publishedSetNo)
      publishCounts = { ...pending.counts, GrandTest: publishedSetNo, SetNo: publishedSetNo, PracticeQuizzes: range[0] + '-' + range[1] }
      const setRow = {
        module_id: pending.moduleId, set_no: publishedSetNo, title: 'Grand Test ' + publishedSetNo,
        file_name: pending.fileName, questions: pending.data, question_count: pending.data.length,
        status: 'active', updated_at: now, updated_by: user.email
      }
      const saved = await supabase.from('module_question_sets').upsert(setRow, { onConflict: 'module_id,set_no' }).select().maybeSingle()
      if (saved.error) { setError('Supabase publish failed: ' + saved.error.message + ' Please run supabase-update-v7-multi-grand-tests.sql and check admin email.'); return }
      if (publishedSetNo === 1) {
        const mirror = await supabase.from('module_questions').upsert({ module_id: pending.moduleId, questions: pending.data, updated_at: now, updated_by: user.email })
        if (mirror.error) { setError('Grand Test 1 saved, but legacy mirror failed: ' + mirror.error.message); return }
        setBank(prev => ({ ...prev, [pending.moduleId]: pending.data }))
        setContentMeta(prev => ({ ...prev, questions: { ...prev.questions, [pending.moduleId]: now } }))
      }
      upsertQuestionSetState(saved.data || setRow)
      setQuestionSetsError('')
    } else {
      const { error: err } = await supabase.from('module_resources').upsert({ module_id: pending.moduleId, resources: pending.data, updated_at: now, updated_by: user.email })
      if (err) { setError('Supabase publish failed: ' + err.message + ' Please run supabase-schema.sql and check admin email.'); return }
      setResourcesData(prev => ({ ...prev, [pending.moduleId]: pending.data }))
      setContentMeta(prev => ({ ...prev, resources: { ...prev.resources, [pending.moduleId]: now } }))
    }
    const archiveError = type === 'questions' && !pending.replaceSetNo
      ? ''
      : await archiveCurrentUpload(pending.moduleId, type, 'replaced', 'replaced', publishedSetNo, captured)
    const itemCount = type === 'questions' ? pending.data.length : Object.values(pending.counts).reduce((sum, n) => sum + n, 0)
    const recordError = await recordNewUpload(pending.moduleId, type, pending.fileName, itemCount, publishCounts, pending.data)
    await refreshUploadHistory()
    const historyWarning = archiveError || recordError
    if (type === 'questions') {
      const range = practiceRange(publishedSetNo)
      setMessage('Module ' + pending.moduleId + ' Grand Test ' + publishedSetNo + ' published successfully. Practice Quiz ' + range[0] + ' to ' + range[1] + ' created. Previous Grand Tests remain active and were not replaced.' + (historyWarning ? ' History warning: ' + historyWarning + ' Run supabase-update-v7-multi-grand-tests.sql.' : ' Upload History updated.'))
      logActivity('Grand Test published', 'Module ' + pending.moduleId + ' Grand Test ' + publishedSetNo)
    } else {
      setMessage('Module ' + pending.moduleId + ' ' + RESOURCE_LABELS[type] + ' published successfully.' + (historyWarning ? ' History warning: ' + historyWarning + ' Run supabase-update-v7-multi-grand-tests.sql.' : ' Upload History updated.'))
    }
    setPending(null); setPendingMismatchConfirm(false); setError('')
  }

  const banner = liveBanners[bannerIdx % liveBanners.length]
  function goBanner(dir) { setBannerIdx(i => (i + dir + liveBanners.length) % liveBanners.length) }
  function bannerSwipeStart(e) {
    if (e.target.closest('button, a, .table-scroll')) { bannerSwipeRef.current = null; return }
    const t = e.touches ? e.touches[0] : e
    bannerSwipeRef.current = { x: t.clientX, y: t.clientY }
  }
  function bannerSwipeEnd(e) {
    const start = bannerSwipeRef.current; bannerSwipeRef.current = null
    if (!start) return
    const t = e.changedTouches ? e.changedTouches[0] : e
    const dx = t.clientX - start.x; const dy = t.clientY - start.y
    if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy) * 1.4) goBanner(dx < 0 ? 1 : -1)
  }
  const focusModule = MODULES.find(m => m.id === attempts[0]?.moduleId) || MODULES[0]
  const overall = member ? Math.round(MODULES.reduce((s, m) => s + moduleProgress(member, m.id), 0) / 8) : 0
  const weakTopicStats = useMemo(() => {
    const map = {}
    weakAttempts.forEach(a => {
      const key = a.moduleId + '|' + a.topic
      if (!map[key]) map[key] = { moduleId: a.moduleId, topic: a.topic, attempts: 0, correct: 0, wrong: 0, latestCorrect: a.correct, lastDate: a.date }
      map[key].attempts += 1; if (a.correct) map[key].correct += 1; else map[key].wrong += 1
    })
    return Object.values(map).map(x => {
      const accuracy = x.attempts ? Math.round(x.correct / x.attempts * 100) : 0
      const mastered = x.attempts >= 3 && accuracy >= 80 && x.latestCorrect
      return { ...x, accuracy, mastered, needsPractice: x.wrong > 0 && !mastered }
    }).sort((a, b) => Number(b.needsPractice) - Number(a.needsPractice) || b.wrong - a.wrong || a.accuracy - b.accuracy)
  }, [weakAttempts])
  const weakTopics = weakTopicStats.filter(x => x.needsPractice)
  const masteredTopics = weakTopicStats.filter(x => x.mastered)
  const topicMastery = weakTopicStats.length ? Math.round(masteredTopics.length / weakTopicStats.length * 100) : 0
  const selectedWeakTopics = weakTopics.filter(x => x.moduleId === selectedModule.id)
  const grandAttemptCount = new Set(attempts.filter(a => a.type === 'grand').map(a => a.moduleId + '-' + (a.setNo || a.quizNo || 1))).size
  const selectedPodcast = podcasts[selectedModule.id]
  const selectedSummaryVideo = summaryVideos[selectedModule.id]
  const selectedQuestionSets = activeQuestionSets(selectedModule.id, true)
  const selectedRealQuestionSets = activeQuestionSets(selectedModule.id)
  const canFullPodcast = selectedModule.id === 1 || hasPack(selectedModule.id)
  const podcastPreviewLimit = canFullPodcast ? (podcastDur || selectedPodcast?.duration_seconds || 0) : Math.min(600, podcastDur || selectedPodcast?.duration_seconds || 600)
  const selectedComics = sortComicParts(comics[selectedModule.id] || [])
  const selectedComic = selectedComics[Math.min(comicIdx, Math.max(0, selectedComics.length - 1))] || null
  const canFullComics = hasPack(selectedModule.id)
  const comicLocked = Boolean(selectedComic && Number(selectedComic.part_no) > 1 && !canFullComics)
  const modResources = resourcesData[selectedModule.id] || {}
  const flashcards = modResources.flashcards?.length ? modResources.flashcards : selectedModule.topics.map(t => ({ topic: t, front: t, back: 'Understand, apply and reflect on ' + t + ' in technical teaching. Important concept for Module ' + selectedModule.id + ' final exam.', example: '' }))
  const card = flashcards[Math.min(flashIdx, flashcards.length - 1)]
  const slides = modResources.slides?.length ? [...modResources.slides].sort((a, b) => (a.slideNo || 0) - (b.slideNo || 0)) : selectedModule.topics.map(t => ({ deck: 'Module ' + selectedModule.id + ' - ' + selectedModule.name, title: t, bullets: ['Understand the meaning and purpose of ' + t + '.', 'Connect ' + t + ' with classroom teaching and student learning.', 'Remember one practical example for the final exam.'], examPoint: 'Focus on definition, purpose, application and example of ' + t + '.' }))
  const slide = slides[Math.min(slideIdx, slides.length - 1)]
  const mindTree = modResources.mindmap?.length ? Object.entries(modResources.mindmap.reduce((acc, r) => {
    const branch = r.branch || 'Main Branch'; const sub = r.sub || 'Key Point'
    acc[branch] = acc[branch] || {}; acc[branch][sub] = acc[branch][sub] || []
    if (r.point) acc[branch][sub].push(r.point)
    return acc
  }, {})).map(([branch, subs]) => ({ branch, subs: Object.entries(subs).map(([sub, points]) => ({ sub, points })) }))
    : selectedModule.topics.map(t => ({ branch: t, subs: [
      { sub: 'Definition', points: ['Understand the clear meaning of ' + t + '.'] },
      { sub: 'Purpose', points: ['Know why ' + t + ' is important for technical teachers.'] },
      { sub: 'Application', points: ['Apply ' + t + ' in classroom teaching and student learning.'] },
      { sub: 'Exam Focus', points: ['Remember definition, purpose, application and one example.'] }
    ] }))

  useEffect(() => {
    if (activeTab !== 'PPTs' || view !== 'module' || !slidePlaying) return
    if (slideIdx >= slides.length - 1) { setSlidePlaying(false); return }
    const t = setTimeout(() => setSlideIdx(i => Math.min(i + 1, slides.length - 1)), 6000)
    return () => clearTimeout(t)
  }, [activeTab, view, slidePlaying, slideIdx, slides.length])

  useEffect(() => {
    let cancelled = false
    let task = null
    const url = activeTab === 'Comics' && view === 'module' && selectedComic && !comicLocked ? selectedComic.pdf_url : ''
    if (!url) { comicDocRef.current = null; setComicPageCount(0); setComicPdfLoading(false); return }
    setComicPdfLoading(true); setComicPdfError(''); setComicPage(1); setComicPageCount(0)
    const loadComicPdf = async () => {
      try {
        const pdfjsLib = await import('pdfjs-dist')
        if (cancelled) return
        pdfjsLib.GlobalWorkerOptions.workerSrc = pdfWorkerUrl
        task = pdfjsLib.getDocument({ url, withCredentials: false })
        const doc = await task.promise
        if (cancelled) { try { doc.destroy() } catch {} return }
        comicDocRef.current = doc
        setComicPageCount(doc.numPages)
        setComicPdfLoading(false)
      } catch (err) {
        if (!cancelled) { setComicPdfLoading(false); setComicPdfError('Comic pages load avvaledu. Internet check chesi, Comics tab malli open cheyyandi.') }
      }
    }
    loadComicPdf()
    return () => {
      cancelled = true
      if (comicRenderTaskRef.current) { try { comicRenderTaskRef.current.cancel() } catch {} }
      if (task) { try { task.destroy() } catch {} }
      if (comicDocRef.current) { try { comicDocRef.current.destroy() } catch {} comicDocRef.current = null }
    }
  }, [activeTab, view, selectedComic?.pdf_url, comicLocked])

  useEffect(() => {
    const el = comicPageScrollRef.current
    if (!el || typeof ResizeObserver === 'undefined') return
    const update = () => { setComicReaderWidth(el.clientWidth); setComicReaderHeight(el.clientHeight) }
    update()
    const observer = new ResizeObserver(update)
    observer.observe(el)
    return () => observer.disconnect()
  }, [activeTab, comicLocked, selectedComic?.pdf_url, comicFullscreen, comicExpanded])

  useEffect(() => {
    const doc = comicDocRef.current
    const canvas = comicCanvasRef.current
    if (!doc || !canvas || !comicPageCount) return
    let cancelled = false
    const renderComicPage = async () => {
      try {
        if (comicRenderTaskRef.current) { try { comicRenderTaskRef.current.cancel() } catch {} }
        const page = await doc.getPage(Math.max(1, Math.min(comicPage, comicPageCount)))
        if (cancelled) return
        const base = page.getViewport({ scale: 1 })
        const wrapWidth = comicReaderWidth || comicPageScrollRef.current?.clientWidth || 900
        const wrapHeight = comicReaderHeight || comicPageScrollRef.current?.clientHeight || 0
        const immersive = comicFullscreen || comicExpanded
        let fitWidth = Math.max(280, wrapWidth - (immersive ? 0 : 24))
        if (immersive && wrapHeight) fitWidth = Math.min(fitWidth, wrapHeight * base.width / base.height)
        const cssWidth = fitWidth * comicZoom / 100
        const dpr = Math.min(window.devicePixelRatio || 1, 2)
        let scale = (cssWidth / base.width) * dpr
        if (base.width * scale > 2600) scale = 2600 / base.width
        const viewport = page.getViewport({ scale })
        canvas.width = Math.floor(viewport.width)
        canvas.height = Math.floor(viewport.height)
        canvas.style.width = cssWidth + 'px'
        canvas.style.height = (cssWidth * base.height / base.width) + 'px'
        const renderTask = page.render({ canvasContext: canvas.getContext('2d'), viewport })
        comicRenderTaskRef.current = renderTask
        await renderTask.promise
      } catch (err) {
        if (!cancelled && err?.name !== 'RenderingCancelledException') setComicPdfError('Ee comic page open avvaledu. Next Page / Previous Page try cheyyandi.')
      }
    }
    renderComicPage()
    return () => { cancelled = true; if (comicRenderTaskRef.current) { try { comicRenderTaskRef.current.cancel() } catch {} } }
  }, [comicPage, comicPageCount, comicZoom, comicReaderWidth, comicReaderHeight, comicFullscreen, comicExpanded, selectedComic?.pdf_url])

  function playMusicTone(ctx, destination, freq, start, duration, volume, type = 'sine') {
    const osc = ctx.createOscillator(); const gain = ctx.createGain(); const filter = ctx.createBiquadFilter()
    osc.type = type; osc.frequency.value = freq; filter.type = 'lowpass'; filter.frequency.value = 1800
    gain.gain.setValueAtTime(0.0001, start)
    gain.gain.exponentialRampToValueAtTime(volume, start + 0.45)
    gain.gain.exponentialRampToValueAtTime(0.0001, start + duration)
    osc.connect(filter); filter.connect(gain); gain.connect(destination)
    osc.start(start); osc.stop(start + duration + 0.1)
  }
  async function startMusic() {
    if (musicRef.current) { try { await musicRef.current.ctx.resume() } catch {} setMusicPlaying(true); return }
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext
      if (!AudioCtx) return
      const ctx = new AudioCtx(); await ctx.resume()
      const master = ctx.createGain(); master.gain.value = 0; master.connect(ctx.destination)
      master.gain.linearRampToValueAtTime(0.55, ctx.currentTime + 1.2)
      const delay = ctx.createDelay(); delay.delayTime.value = 0.32
      const feedback = ctx.createGain(); feedback.gain.value = 0.24
      const wet = ctx.createGain(); wet.gain.value = 0.16
      master.connect(delay); delay.connect(feedback); feedback.connect(delay); delay.connect(wet); wet.connect(ctx.destination)
      const chords = [[261.63, 329.63, 392.0, 587.33], [220.0, 261.63, 329.63, 392.0], [174.61, 220.0, 261.63, 329.63], [196.0, 246.94, 293.66, 392.0]]
      const melody = [659.25, 783.99, 880.0, 783.99, 587.33, 659.25, 523.25, 587.33]
      let step = 0
      const schedule = () => {
        const now = ctx.currentTime + 0.08
        chords[step % chords.length].forEach(freq => playMusicTone(ctx, master, freq, now, 4.6, 0.026, 'triangle'))
        playMusicTone(ctx, master, melody[step % melody.length], now + 0.7, 2.4, 0.038, 'sine')
        playMusicTone(ctx, master, melody[(step + 3) % melody.length], now + 2.25, 2.1, 0.028, 'sine')
        step += 1
      }
      schedule(); const timer = setInterval(schedule, 4000)
      musicRef.current = { ctx, master, timer }; setMusicPlaying(true)
    } catch { setMusicPlaying(false) }
  }
  function stopMusic() {
    const current = musicRef.current; musicRef.current = null; setMusicPlaying(false)
    if (!current) return
    clearInterval(current.timer)
    try { current.master.gain.linearRampToValueAtTime(0.0001, current.ctx.currentTime + 0.5) } catch {}
    setTimeout(() => { try { current.ctx.close() } catch {} }, 650)
  }
  async function toggleMusic() {
    if (musicPlaying) { stopMusic(); setMusicOn(false); save('pronittt_music', false) }
    else { setMusicOn(true); save('pronittt_music', true); await startMusic() }
  }
  useEffect(() => {
    if (!musicOn || musicPlaying) return
    const startOnTap = () => startMusic()
    window.addEventListener('pointerdown', startOnTap, { once: true })
    return () => window.removeEventListener('pointerdown', startOnTap)
  }, [musicOn, musicPlaying])
  useEffect(() => () => { if (musicRef.current) { clearInterval(musicRef.current.timer); try { musicRef.current.ctx.close() } catch {} } }, [])
  const musicButton = <button className={'music-toggle' + (musicPlaying ? ' playing' : '')} onClick={toggleMusic} aria-label={musicPlaying ? 'Turn background music off' : 'Turn background music on'}>{musicPlaying ? '🎵 Music On' : '🔇 Music Off'}</button>

  const leaderboardSection = (
    <section className="leaderboard-banner">
      <div className="leaderboard-head"><div><span className="banner-tag">🏆 SPECIAL LEADERBOARD</span><h2>Top Learners of Pro-NITTT</h2><p>Best quiz and Grand Test scores earn points. Practice more, improve more, climb higher!</p></div><div className="trophy">🏆</div></div>
      {leaderboard.length ? (<>
        <div className="podium">{[leaderboard[1], leaderboard[0], leaderboard[2]].map((row, i) => row && <div className={'podium-card rank-' + (i === 1 ? 1 : i === 0 ? 2 : 3)} key={row.user_id || i}><span>{i === 1 ? '🥇' : i === 0 ? '🥈' : '🥉'}</span><strong>{row.display_name || 'Technical Teacher'}</strong><small>{row.dept || 'Technical Teacher'}</small><b>{row.points || 0} pts</b><small>{row.attempts_count || 0} attempts • Grand best {row.grand_best || 0}/100</small></div>)}</div>
        {leaderboard.length > 3 && <div className="leader-list">{leaderboard.slice(3).map((row, i) => <div key={row.user_id || i}><span>#{i + 4}</span><strong>{row.display_name || 'Technical Teacher'}</strong><small>{row.dept || ''}</small><b>{row.points || 0} pts</b></div>)}</div>}
      </>) : <div className="leader-empty"><span>🌟</span><div><strong>Leaderboard is warming up!</strong><p>Start the free quiz, practice a Grand Test and become the first Top Learner.</p></div>{!member && <button className="btn primary" onClick={() => setAuthOpen(true)}>Start Free</button>}</div>}
    </section>
  )
  const launchOfferStrip = liveOffer.enabled && (!member || !unlocks['all-modules-pack']) && (
    <section className="pack-offer launch-offer-main">
      <div>
        <strong>🔥 {liveOffer.label} • Hurry Up!</strong>
        <span>One Module <s>{money(livePrices.module.mrp)}</s> <b>{money(livePrices.module.offer)}</b> • All 8 Modules <s>{money(livePrices.all.mrp)}</s> <b>{money(livePrices.all.offer)}</b> • Save up to {money(Math.max(0, livePrices.all.mrp - livePrices.all.offer))}</span>
        <span>Lifetime validity • Unlimited attempts • All current + future Grand Tests</span>
      </div>
      <div className="row">
        <button className="btn primary" onClick={() => member ? requestPack(focusModule.id) : setAuthOpen(true)}>Module Pack {money(livePrices.module.offer)}</button>
        <button className="btn indigo" onClick={() => member ? requestPack(0) : setAuthOpen(true)}>All 8 Modules {money(livePrices.all.offer)}</button>
      </div>
    </section>
  )
  const pricingSection = (
    <section className="pricing-section">
      <h2 className="section-title">🔥 {liveOffer.enabled ? liveOffer.label : 'Lifetime Subscription'} • Lifetime Subscription</h2>
      <p className="muted">Hurry Up! One payment. Lifetime validity. Unlimited attempts to Practice Quizzes and Grand Tests.{liveOffer.couponEnabled && liveOffer.couponCode ? ' 🎟️ Coupon available: ' + liveOffer.couponPercent + '% extra off with code ' + liveOffer.couponCode : ''}</p>
      <div className="offer-strip">
        <div><span>📝 Practice Quiz</span><OfferPrice item="quiz" price={livePrices.quiz} /><small>You save {money(Math.max(0, livePrices.quiz.mrp - livePrices.quiz.offer))}</small></div>
        <div><span>🏆 Grand Test</span><OfferPrice item="grand" price={livePrices.grand} /><small>You save {money(Math.max(0, livePrices.grand.mrp - livePrices.grand.offer))}</small></div>
        <div><span>⭐ Module Pack</span><OfferPrice item="module" price={livePrices.module} /><small>You save {money(Math.max(0, livePrices.module.mrp - livePrices.module.offer))}</small></div>
        <div><span>👑 All 8 Modules</span><OfferPrice item="all" price={livePrices.all} /><small>You save {money(Math.max(0, livePrices.all.mrp - livePrices.all.offer))}</small></div>
      </div>
      <div className="pricing-grid">
        <div className="price-card color-2"><span>🌱 FREE START</span><h3>₹0</h3><ul><li>Practice Quiz 1 free in every module</li><li>MindMaps, FlashCards and CheatSheets</li><li>Summaries and PPT slideshows</li><li>Weak-topic identification</li><li>Podcast free preview</li><li>Comic Part 1 free in every module</li><li>Instant Review with explanations in Practice Quizzes</li></ul><button className="btn indigo" onClick={() => member ? setView('dashboard') : setAuthOpen(true)}>{member ? 'Continue Learning' : 'Start Free with Google'}</button></div>
        <div className="price-card featured color-5"><span>⭐ SINGLE MODULE PACK{liveOffer.enabled ? ' • ' + liveOffer.label : ''}</span><h3><OfferPrice item="module" price={livePrices.module} /></h3><p className="save-line">🔥 {liveOffer.label}: You save {money(Math.max(0, livePrices.module.mrp - livePrices.module.offer))}</p><label>Select Module</label><select value={packModule} onChange={e => setPackModule(Number(e.target.value))}>{MODULES.map(m => <option key={m.id} value={m.id}>Module {m.id} - {m.name}</option>)}</select><ul><li>All Practice Quizzes unlocked (5 per Grand Test set)</li><li>All current + future 5+ Grand Tests unlocked</li><li>Unlimited attempts</li><li>Full module podcast</li><li>All Comic Parts in the module</li><li>Lifetime validity</li></ul><button className="btn primary" onClick={() => requestPack(packModule)}>{member && hasPack(packModule) ? '✅ Pack Active' : 'Unlock Module ' + packModule + ' Pack'}</button></div>
        <div className="price-card best color-7"><span>👑 BEST VALUE{liveOffer.enabled ? ' • ' + liveOffer.label : ''}</span><h3><OfferPrice item="all" price={livePrices.all} /></h3><p className="save-line">🔥 {liveOffer.label}: You save {money(Math.max(0, livePrices.all.mrp - livePrices.all.offer))}</p><p><strong>All 8 Modules Pack</strong></p><ul><li>All modules, quizzes and all current + future Grand Tests</li><li>Unlimited attempts in every module</li><li>All module podcasts</li><li>Weak-topic practice again and again</li><li>Lifetime validity</li></ul><button className="btn indigo" onClick={() => requestPack(0)}>{member && unlocks['all-modules-pack'] ? '✅ All Modules Active' : 'Unlock All 8 Modules'}</button></div>
      </div>
    </section>
  )
  const weakTopicsSection = (
    <section className="weak-section">
      <div className="resource-head"><div><h2>🎯 My Weak Topics</h2><p>These topics will keep coming back until you answer correctly and master them.</p></div><span className="count-badge">{masteredTopics.length}/{weakTopicStats.length} topics mastered • {topicMastery}%</span></div>
      {weakTopics.length ? <div className="weak-grid">{weakTopics.slice(0, 6).map((x, i) => <div className={'weak-card color-' + x.moduleId} key={x.moduleId + x.topic}><span>Module {x.moduleId} • Accuracy {x.accuracy}%</span><h3>{x.topic}</h3><div className="progress"><div style={{ width: x.accuracy + '%' }} /></div><p>{x.correct} correct • {x.wrong} wrong • {x.attempts} questions attempted</p><button className="btn primary" onClick={() => startWeakPractice(x.moduleId, x.topic)}>Practice This Topic →</button></div>)}</div>
        : <div className="card mastery-card"><span>{attempts.length ? '🌟' : '🚀'}</span><div><h3>{attempts.length ? 'No weak topics pending!' : 'Your weak-topic tracker is ready'}</h3><p>{attempts.length ? 'Excellent. Keep practicing Grand Tests to stay exam-ready.' : 'Attempt a free quiz or Grand Test. Wrong topics will appear here for repeated practice.'}</p></div>{!attempts.length && <button className="btn primary" onClick={() => requestQuiz(focusModule, 1)}>Start Free Quiz</button>}</div>}
      {weakTopics.length > 0 && <button className="btn indigo" style={{ marginTop: 16 }} onClick={() => startWeakPractice(0, '')}>🎯 Practice All Weak Topics (20Qs)</button>}
    </section>
  )

  const installHelpModal = installHelpOpen && (
    <div className="modal-bg" onClick={() => setInstallHelpOpen(false)}><div className="modal install-modal" onClick={e => e.stopPropagation()}>
      <button className="modal-close" onClick={() => setInstallHelpOpen(false)} aria-label="Close install help">×</button>
      <div className="install-app-icon">📱</div>
      <h2>Install Pro-NITTT App</h2>
      <p className="muted">Add Pro-NITTT to your mobile home screen. It will open like a regular app, without the browser address bar.</p>
      <div className="install-steps">
        <section><h3>Android Chrome</h3><ol><li>Tap the <strong>⋮ menu</strong> in Chrome.</li><li>Tap <strong>Install app</strong> or <strong>Add to Home screen</strong>.</li><li>Tap <strong>Install</strong> or <strong>Add</strong>.</li></ol></section>
        <section><h3>iPhone Safari</h3><ol><li>Tap the <strong>Share</strong> button.</li><li>Select <strong>Add to Home Screen</strong>.</li><li>Tap <strong>Add</strong>.</li></ol></section>
      </div>
      <p className="install-note">Internet is required for Google sign-in, tests, payments and the latest module content.</p>
      <button className="btn indigo" style={{ width: '100%' }} onClick={() => setInstallHelpOpen(false)}>Got It</button>
    </div></div>
  )
  const authModal = authOpen && !user && (
    <div className="modal-bg"><div className="modal">
      <button className="close" onClick={() => setAuthOpen(false)}>x</button>
      <h2>Welcome to Pro-NITTT</h2>
      <p className="muted">Sign in with your Google account. Your Pro-NITTT account will be created automatically the first time.</p>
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
      <h2>{payment.type.includes('pack') ? '👑 Lifetime Pack' : 'Unlock ' + (payment.type === 'grand' ? 'Grand Test ' + (payment.setNo || payment.quizNo || 1) : 'Practice Quiz ' + payment.quizNo)}</h2>
      <p className="muted">{payment.title}</p>
      <div className="payment-offer">
        <span>🔥 {liveOffer.enabled ? liveOffer.label : 'PRO-NITTT PACK'}</span>
        <div><s>Rs.{Number(payment.mrp || payment.amount).toLocaleString('en-IN')}/-</s><strong>Rs.{paymentPayable(payment).toLocaleString('en-IN')}/-</strong></div>
        <small>You save Rs.{Math.max(0, Number(payment.mrp || payment.amount) - paymentPayable(payment)).toLocaleString('en-IN')}/-{paymentDiscount(payment) ? ' (includes coupon discount Rs.' + paymentDiscount(payment).toLocaleString('en-IN') + ')' : ''}</small>
      </div>
      {payment.type.includes('pack') && <div className="success">Lifetime validity • Unlimited quiz attempts • No extra payment for re-attempts</div>}
      {liveOffer.couponEnabled && liveOffer.couponCode && <div className="coupon-box"><label>🎟️ Have a coupon code?</label><input value={couponInput} onChange={e => setCouponInput(e.target.value.toUpperCase())} placeholder="Enter coupon code" />{couponInput.trim() && (paymentDiscount(payment) ? <p className="success">✅ Coupon applied: {liveOffer.couponPercent}% off, you pay Rs.{paymentPayable(payment).toLocaleString('en-IN')}/- only</p> : <p className="muted">Coupon not valid for this plan.</p>)}</div>}
      <p className="muted">Pay using any UPI app to:</p><p data-allow-copy style={{ fontWeight: 900, fontSize: 18 }}>{UPI_ID}</p>
      <a className="btn indigo" style={{ display: 'block', textAlign: 'center', textDecoration: 'none', marginTop: 16 }} href={'upi://pay?pa=' + UPI_ID + '&pn=Pro-NITTT&am=' + paymentPayable(payment) + '&cu=INR'}>Pay with UPI App</a>
      <button className="btn primary" style={{ width: '100%', marginTop: 12 }} onClick={unlockPayment}>{payment.type.includes('pack') ? 'I Have Paid - Activate Lifetime Pack' : 'I Have Paid - Unlock & Start'}</button>
      <button className="btn feedback-payment-btn" style={{ width: '100%', marginTop: 10 }} onClick={() => { const p = payment; setPayment(null); openFeedback({ category: 'Payment Error', moduleId: p.moduleId || '', subject: 'Payment issue - ' + p.title, message: 'Payment plan: ' + p.title + '\nAmount: Rs.' + paymentPayable(p) + '/-' + (paymentDiscount(p) ? '\nCoupon: ' + couponInput.trim().toUpperCase() : '') + '\nUPI transaction / UTR details: \nIssue details: ', context: 'Payment modal - ' + p.title }) }}>💳 Payment Issue? Give Feedback</button>
      <button className="btn" style={{ width: '100%', marginTop: 10 }} onClick={() => setPayment(null)}>Cancel</button>
    </div></div>
  )

  const feedbackModal = feedbackOpen && member && (
    <div className="modal-bg"><div className="modal feedback-modal">
      <button className="close" onClick={() => setFeedbackOpen(false)}>x</button>
      <span className="banner-tag">LEARNER FEEDBACK</span>
      <h2>💬 Give Feedback</h2>
      <p className="muted">Submit a content correction, test issue, payment error, technical issue or suggestion. Your feedback will appear directly in the Admin Dashboard.</p>
      <label>Feedback Type</label>
      <div className="feedback-category-grid">{FEEDBACK_CATEGORIES.map(c => <button type="button" key={c.value} className={'feedback-category' + (feedbackForm.category === c.value ? ' active' : '')} onClick={() => setFeedbackForm({ ...feedbackForm, category: c.value })}>{c.label}</button>)}</div>
      <div className="feedback-form-grid">
        <div><label>Module (optional)</label><select value={feedbackForm.moduleId} onChange={e => setFeedbackForm({ ...feedbackForm, moduleId: e.target.value })}><option value="">General / All Modules</option>{MODULES.map(m => <option key={m.id} value={m.id}>Module {m.id} - {m.name}</option>)}</select></div>
        <div><label>Mobile / WhatsApp (optional)</label><input value={feedbackForm.mobile} onChange={e => setFeedbackForm({ ...feedbackForm, mobile: e.target.value })} placeholder="For quick support" /></div>
      </div>
      <label>Your Rating</label>
      <div className="feedback-rating">{[1, 2, 3, 4, 5].map(n => <button type="button" key={n} className={feedbackForm.rating >= n ? 'active' : ''} onClick={() => setFeedbackForm({ ...feedbackForm, rating: n })} aria-label={n + ' star'}>★</button>)}<span>{feedbackForm.rating}/5</span></div>
      <label>Subject</label>
      <input value={feedbackForm.subject} onChange={e => setFeedbackForm({ ...feedbackForm, subject: e.target.value })} placeholder="Example: Module 4 Grand Test 2 question correction" />
      <label>Feedback / Issue Details *</label>
      <textarea rows="6" value={feedbackForm.message} onChange={e => setFeedbackForm({ ...feedbackForm, message: e.target.value })} placeholder={feedbackForm.category === 'Payment Error' ? 'Enter the payment amount, UPI transaction ID / UTR, date, time and issue details...' : 'Write your feedback clearly here...'} />
      <p className="muted feedback-context">Submitting as <strong>{member.name || member.email}</strong> • {member.email}{feedbackForm.context ? ' • ' + feedbackForm.context : ''}</p>
      {feedbackError && <div className="error">{feedbackError}</div>}
      {feedbackTableError && <div className="warning-box">{feedbackTableError}</div>}
      <div className="row" style={{ marginTop: 16 }}>
        <button className="btn primary" disabled={feedbackSubmitting} onClick={submitFeedback}>{feedbackSubmitting ? 'Submitting...' : 'Submit Feedback'}</button>
        <button className="btn" disabled={feedbackSubmitting} onClick={() => setFeedbackOpen(false)}>Cancel</button>
      </div>
    </div></div>
  )

  if (isAdminRoute) {
    const resCounts = m => { const r = resourcesData[m] || {}; return 'FlashCards ' + (r.flashcards?.length || 0) + ', Slides ' + (r.slides?.length || 0) + ', Summary ' + (r.summary?.length || 0) + ', CheatSheet ' + (r.cheatsheet?.length || 0) + ', MindMap ' + (r.mindmap?.length || 0) }
    function exportMembers() {
      const rows = [['Email', 'Name', 'Mobile', 'Department', 'College', 'City', 'State', 'Experience'], ...adminProfiles.map(m => [m.email || '', m.name || '', m.mobile || '', m.dept || '', m.college || '', m.city || '', m.state || '', m.exp || ''])]
      const csv = rows.map(r => r.map(c => '"' + String(c).replace(/"/g, '""') + '"').join(',')).join('\n')
      const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv' })); a.download = 'pronittt-members.csv'; a.click()
    }
    const nowMs = Date.now()
    const newToday = adminProfiles.filter(m => m.created_at && nowMs - new Date(m.created_at).getTime() < 86400000).length
    const newWeek = adminProfiles.filter(m => m.created_at && nowMs - new Date(m.created_at).getTime() < 7 * 86400000).length
    const activeUsers = new Set(adminAttempts.map(a => a.user_id)).size
    const paidUsers = new Set(adminUnlocks.map(u => u.user_id)).size
    const recordedRevenue = adminPayments.reduce((sum, x) => sum + Number(x.amount || 0), 0)
    const unlockValue = adminUnlocks.reduce((sum, x) => sum + unlockAmount(x.unlock_key), 0)
    const totalScore = adminAttempts.reduce((sum, a) => sum + Number(a.score || 0), 0)
    const totalQuestions = adminAttempts.reduce((sum, a) => sum + Number(a.total || 0), 0)
    const avgScore = totalQuestions ? Math.round(totalScore / totalQuestions * 100) : 0
    const grandAttempts = adminAttempts.filter(a => a.type === 'grand').length
    const allPackUsers = new Set(adminUnlocks.filter(u => u.unlock_key === 'all-modules-pack').map(u => u.user_id)).size
    const moduleStats = MODULES.map(mod => {
      const at = adminAttempts.filter(a => a.module_id === mod.id)
      const un = adminUnlocks.filter(u => u.unlock_key === 'all-modules-pack' || u.unlock_key === 'module-' + mod.id + '-pack' || u.unlock_key.startsWith(mod.id + '-'))
      const paid = new Set(un.map(u => u.user_id)).size
      const revenue = adminUnlocks.filter(u => u.unlock_key === 'module-' + mod.id + '-pack' || u.unlock_key.startsWith(mod.id + '-')).reduce((sum, u) => sum + unlockAmount(u.unlock_key), 0)
      const score = at.reduce((sum, a) => sum + Number(a.score || 0), 0); const total = at.reduce((sum, a) => sum + Number(a.total || 0), 0)
      return { mod, users: new Set(at.map(a => a.user_id)).size, paid, quizUnlocks: un.filter(u => /-quiz\d+$/.test(u.unlock_key)).length, grandSets: activeQuestionSets(mod.id).length, grandUnlocks: un.filter(u => new RegExp('^' + mod.id + '-grand\\d*$').test(u.unlock_key)).length, packs: un.filter(u => u.unlock_key === 'module-' + mod.id + '-pack').length, revenue, attempts: at.length, avg: total ? Math.round(score / total * 100) : 0 }
    })
    const profileEmail = id => adminProfiles.find(m => m.id === id)?.email || id || '-'

    const feedbackNewCount = adminFeedback.filter(x => (x.status || 'new') === 'new').length
    const feedbackPaymentCount = adminFeedback.filter(x => x.category === 'Payment Error' && x.status !== 'resolved' && x.status !== 'closed').length
    const feedbackAvgRating = adminFeedback.filter(x => x.rating).length ? (adminFeedback.reduce((sum, x) => sum + Number(x.rating || 0), 0) / adminFeedback.filter(x => x.rating).length).toFixed(1) : '-'
    const filteredFeedback = adminFeedback.filter(x => {
      const search = feedbackSearch.trim().toLowerCase()
      return (feedbackCategoryFilter === 'all' || x.category === feedbackCategoryFilter) &&
        (feedbackStatusFilter === 'all' || (x.status || 'new') === feedbackStatusFilter) &&
        (feedbackModuleFilter === 'all' || x.module_id === Number(feedbackModuleFilter)) &&
        (!search || [x.subject, x.message, x.name, x.email, x.mobile, x.page_context].join(' ').toLowerCase().includes(search))
    })
    const unlockFeedbackProfile = adminFeedback.find(x => x.user_id === unlockUserId)
    const unlockProfile = adminProfiles.find(m => m.id === unlockUserId) || (unlockUserId && unlockFeedbackProfile ? { id: unlockUserId, email: unlockFeedbackProfile.email, name: unlockFeedbackProfile.name, mobile: unlockFeedbackProfile.mobile } : null)
    const unlockProfileAccess = unlockProfile ? adminUnlocks.filter(x => x.user_id === unlockProfile.id) : []
    const unlockFilteredProfiles = adminProfiles.filter(m => {
      const search = unlockSearch.trim().toLowerCase()
      return !search || [m.name, m.email, m.mobile, m.dept, m.college].join(' ').toLowerCase().includes(search)
    })
    const unlockPreviewKey = selectedUnlockKey()
    const unlockPreviewTitle = unlockTitleForKey(unlockPreviewKey)
    const unlockAlready = Boolean(unlockProfile && adminUnlocks.some(x => x.user_id === unlockProfile.id && x.unlock_key === unlockPreviewKey))
    const feedbackSection = (<>
      <div className="history-hero feedback-admin-hero">
        <div><span className="banner-tag">V8 LEARNER FEEDBACK</span><h2>💬 Feedback Inbox</h2><p>All content, test, payment, technical and suggestion feedback appears here. For a payment error, you can unlock a Grand Test or Module Pack directly for the learner.</p></div>
        <div className="row"><button className="btn indigo" onClick={refreshAdminFeedback}>↻ Refresh Feedback</button><button className="btn" onClick={exportFeedback}>Export CSV</button></div>
      </div>
      {feedbackTableError && <div className="error">{feedbackTableError}</div>}
      <div className="grid history-stats">
        <div className="card stat-card stat-1"><span>💬</span><h3>Total Feedback</h3><p>{adminFeedback.length}</p><small>All learner submissions</small></div>
        <div className="card stat-card stat-4"><span>🆕</span><h3>New Feedback</h3><p>{feedbackNewCount}</p><small>Action pending</small></div>
        <div className="card stat-card stat-2"><span>💳</span><h3>Payment Errors</h3><p>{feedbackPaymentCount}</p><small>Open payment issues</small></div>
        <div className="card stat-card stat-3"><span>⭐</span><h3>Average Rating</h3><p>{feedbackAvgRating}</p><small>Learner rating / 5</small></div>
      </div>
      <div className="card history-filters">
        <div><label>Category</label><select value={feedbackCategoryFilter} onChange={e => setFeedbackCategoryFilter(e.target.value)}><option value="all">All Categories</option>{FEEDBACK_CATEGORIES.map(c => <option key={c.value} value={c.value}>{c.label}</option>)}</select></div>
        <div><label>Status</label><select value={feedbackStatusFilter} onChange={e => setFeedbackStatusFilter(e.target.value)}><option value="all">All Status</option>{FEEDBACK_STATUSES.map(s => <option key={s.value} value={s.value}>{s.label}</option>)}</select></div>
        <div><label>Module</label><select value={feedbackModuleFilter} onChange={e => setFeedbackModuleFilter(e.target.value)}><option value="all">All Modules</option>{MODULES.map(m => <option key={m.id} value={m.id}>Module {m.id}</option>)}</select></div>
        <div><label>Search Learner / Issue</label><input value={feedbackSearch} onChange={e => setFeedbackSearch(e.target.value)} placeholder="Email, name, payment, Grand Test..." /></div>
      </div>
      <h2 className="section-title">Feedback Messages ({filteredFeedback.length})</h2>
      {filteredFeedback.length ? <div className="feedback-admin-list">{filteredFeedback.map(row => (
        <article className={'card feedback-admin-card category-' + String(row.category || 'other').toLowerCase().replace(/[^a-z]+/g, '-')} key={row.id}>
          <div className="feedback-card-head">
            <div><span className="status-pill feedback-category-pill">{feedbackCategoryLabel(row.category)}</span> <span className={'status-pill feedback-' + (row.status || 'new')}>{feedbackStatusLabel(row.status)}</span>{row.module_id && <span className="status-pill active">Module {row.module_id}</span>}</div>
            <small>{formatDateTime(row.created_at)}</small>
          </div>
          <h3>{row.subject || feedbackCategoryLabel(row.category)}</h3>
          <p className="feedback-message">{row.message}</p>
          <div className="feedback-meta-grid">
            <p><strong>Learner:</strong> {row.name || '-'}<br /><small>{row.email || profileEmail(row.user_id)}</small></p>
            <p><strong>Mobile:</strong> {row.mobile || '-'}<br /><small>Rating: {row.rating ? '★'.repeat(row.rating) + ' ' + row.rating + '/5' : '-'}</small></p>
            <p><strong>Context:</strong> {row.page_context || '-'}<br /><small>{row.module_id ? MODULES[row.module_id - 1]?.name : 'General feedback'}</small></p>
          </div>
          <label>Admin Note</label>
          <textarea rows="2" value={feedbackNotes[row.id] ?? row.admin_note ?? ''} onChange={e => setFeedbackNotes(prev => ({ ...prev, [row.id]: e.target.value }))} placeholder="Example: Payment verified, Grand Test 2 unlocked / Question corrected" />
          <div className="feedback-admin-actions">
            <select value={row.status || 'new'} disabled={feedbackBusyId === row.id} onChange={e => updateFeedbackStatus(row, e.target.value)}>{FEEDBACK_STATUSES.map(s => <option key={s.value} value={s.value}>{s.label}</option>)}</select>
            <button className="btn indigo small-btn" disabled={feedbackBusyId === row.id} onClick={() => saveFeedbackAdminNote(row)}>Save Note</button>
            {(row.category === 'Payment Error' || row.category === 'Tests') && <button className="btn primary small-btn" onClick={() => openUnlockFromFeedback(row)}>🔓 Unlock Access</button>}
            {row.email && <a className="btn small-btn" href={'mailto:' + row.email + '?subject=' + encodeURIComponent('Re: Pro-NITTT Feedback - ' + (row.subject || row.category))}>Reply by Email</a>}
            <button className="btn danger-btn small-btn" disabled={feedbackBusyId === row.id} onClick={() => deleteFeedback(row)}>Delete</button>
          </div>
        </article>
      ))}</div> : <div className="card mastery-card"><span>💬</span><div><h3>No feedback in this filter</h3><p>Feedback submitted by signed-in learners will appear here.</p></div></div>}
    </>)
    const unlockAccessSection = (<>
      <div className="history-hero unlock-admin-hero">
        <div><span className="banner-tag">ADMIN ACCESS CONTROL</span><h2>🔓 Unlock Learner Access</h2><p>Unlock a Practice Quiz, Grand Test, Module Pack or All 8 Modules Pack directly for a learner after payment verification, a payment error or a support correction.</p></div>
        <button className="btn indigo" onClick={loadAdminData}>↻ Refresh Users & Access</button>
      </div>
      {unlockAuditError && <div className="warning-box">{unlockAuditError}</div>}
      <div className="unlock-layout">
        <section className="card unlock-panel">
          <h3>1. Select Learner</h3>
          <label>Search Name / Email / Mobile / College</label>
          <input value={unlockSearch} onChange={e => setUnlockSearch(e.target.value)} placeholder="learner@gmail.com or name" />
          <label>Learner</label>
          <select value={unlockUserId} onChange={e => setUnlockUserId(e.target.value)}>
            <option value="">Select learner ({unlockFilteredProfiles.length} found)</option>
            {unlockProfile && !unlockFilteredProfiles.some(m => m.id === unlockProfile.id) && <option value={unlockProfile.id}>{unlockProfile.name || 'Learner'} - {unlockProfile.email}</option>}
            {unlockFilteredProfiles.map(m => <option key={m.id} value={m.id}>{m.name || 'Technical Teacher'} - {m.email}{m.mobile ? ' - ' + m.mobile : ''}</option>)}
          </select>
          {unlockProfile ? <div className="unlock-learner-summary">
            <strong>{unlockProfile.name || 'Technical Teacher'}</strong>
            <span>{unlockProfile.email}</span>
            <small>{[unlockProfile.mobile, unlockProfile.dept, unlockProfile.college, unlockProfile.city, unlockProfile.state].filter(Boolean).join(' • ') || 'Profile details not completed'}</small>
          </div> : <p className="muted">Select a learner first. You can also click Manage Access from the Members tab.</p>}
          <h3 style={{ marginTop: 24 }}>Current Access ({unlockProfileAccess.length})</h3>
          {unlockProfile && unlockProfileAccess.length ? <div className="unlock-current-list">{unlockProfileAccess.map(x => (
            <div className="unlock-current-item" key={x.unlock_key}>
              <div><strong>{unlockTitleForKey(x.unlock_key)}</strong><small>{x.unlock_key}{x.created_at ? ' • ' + formatDateTime(x.created_at) : ''}</small></div>
              <button className="btn danger-btn small-btn" disabled={unlockBusy} onClick={() => revokeUnlockAccess(unlockProfile, x.unlock_key)}>Remove</button>
            </div>
          ))}</div> : <p className="muted">{unlockProfile ? 'This learner has no paid unlocks yet. Only free Practice Quiz 1 is open.' : 'Select a learner to view current unlocks here.'}</p>}
        </section>
        <section className="card unlock-panel">
          <h3>2. Choose What to Unlock</h3>
          <div className="unlock-type-grid">
            <button type="button" className={unlockType === 'grand' ? 'active' : ''} onClick={() => setUnlockType('grand')}>🏆<strong>Grand Test</strong><small>One 100Qs set</small></button>
            <button type="button" className={unlockType === 'quiz' ? 'active' : ''} onClick={() => setUnlockType('quiz')}>📝<strong>Practice Quiz</strong><small>One 20Qs quiz</small></button>
            <button type="button" className={unlockType === 'module-pack' ? 'active' : ''} onClick={() => setUnlockType('module-pack')}>👑<strong>Module Pack</strong><small>Full module lifetime</small></button>
            <button type="button" className={unlockType === 'all-pack' ? 'active' : ''} onClick={() => setUnlockType('all-pack')}>🌟<strong>All 8 Modules</strong><small>Complete lifetime pack</small></button>
          </div>
          {unlockType !== 'all-pack' && <><label>Module</label><select value={unlockModule} onChange={e => { setUnlockModule(Number(e.target.value)); setUnlockSetNo(1); setUnlockQuizNo(1) }}>{MODULES.map(m => <option key={m.id} value={m.id}>Module {m.id} - {m.name}</option>)}</select></>}
          {unlockType === 'grand' && <><label>Grand Test Set</label><select value={unlockSetNo} onChange={e => setUnlockSetNo(Number(e.target.value))}>{Array.from({ length: Math.max(5, activeQuestionSets(unlockModule).length) }, (_, i) => i + 1).map(n => <option key={n} value={n}>Grand Test {n} - 100Qs{activeQuestionSets(unlockModule).some(set => set.set_no === n) ? ' (Uploaded)' : ' (Future / Coming Soon)'}</option>)}</select></>}
          {unlockType === 'quiz' && <><label>Practice Quiz</label><select value={unlockQuizNo} onChange={e => setUnlockQuizNo(Number(e.target.value))}>{Array.from({ length: Math.max(5, activeQuestionSets(unlockModule).length * 5) }, (_, i) => i + 1).map(n => <option key={n} value={n}>Practice Quiz {n} - 20Qs (Grand Test {Math.ceil(n / 5)} Part {((n - 1) % 5) + 1})</option>)}</select></>}
          <label>Reason</label>
          <select value={unlockReason} onChange={e => setUnlockReason(e.target.value)}>
            <option>Payment verified</option><option>Payment error resolved</option><option>Support / correction</option><option>Free promotional access</option><option>Admin correction</option>
          </select>
          <label>Admin Note (optional)</label>
          <textarea rows="3" value={unlockNote} onChange={e => setUnlockNote(e.target.value)} placeholder="Example: UPI payment verified / Feedback issue resolved" />
          <div className={unlockAlready ? 'warning-box' : 'success'}>
            <strong>{unlockAlready ? 'Already unlocked: ' : 'Ready to unlock: '}{unlockPreviewTitle}</strong><br />
            <small>{unlockProfile ? 'Learner: ' + (unlockProfile.name || unlockProfile.email) : 'Select learner first'} • Access key: {unlockPreviewKey}</small>
          </div>
          <button className="btn primary unlock-grant-btn" disabled={unlockBusy || !unlockProfile || unlockAlready} onClick={grantSelectedUnlock}>{unlockBusy ? 'Unlocking...' : unlockAlready ? '✅ Already Unlocked' : '🔓 Unlock for Learner'}</button>
          <p className="muted">After unlocking, the learner can refresh the page or sign in again to access it. Module Pack and All 8 Modules Pack also apply to future Grand Tests.</p>
        </section>
      </div>
      <h2 className="section-title">Recent Admin Unlock / Remove History</h2>
      <div className="card"><div className="table-scroll"><table className="history-table"><thead><tr><th>Date</th><th>Learner</th><th>Access</th><th>Action</th><th>Reason</th><th>Note</th><th>Admin</th></tr></thead>
      <tbody>{adminUnlockGrants.slice(0, 50).map(x => <tr key={x.id}><td>{formatDateTime(x.created_at)}</td><td>{x.email || profileEmail(x.user_id)}</td><td><strong>{x.title || unlockTitleForKey(x.unlock_key)}</strong><br /><small>{x.unlock_key}</small></td><td><span className={'status-pill ' + (x.action === 'revoke' ? 'deleted' : 'active')}>{x.action}</span></td><td>{x.reason || '-'}</td><td>{x.note || '-'}</td><td>{x.granted_by || '-'}</td></tr>)}</tbody></table></div>
      {!adminUnlockGrants.length && <p className="muted">No admin unlock history yet. The first unlock will be recorded here.</p>}</div>
    </>)
    const adminStatsSection = (<>
      <div className="grid">
        <div className="card stat-card stat-1"><span>👥</span><h3>Total Users</h3><p>{adminProfiles.length}</p><small>{newToday} today • {newWeek} this week</small></div>
        <div className="card stat-card stat-2"><span>🎯</span><h3>Active Learners</h3><p>{activeUsers}</p><small>{adminAttempts.length} total attempts</small></div>
        <div className="card stat-card stat-3"><span>💳</span><h3>Paid Users</h3><p>{paidUsers}</p><small>{allPackUsers} All-8 packs</small></div>
        <div className="card stat-card stat-4"><span>💰</span><h3>Total Sales Value</h3><p>{money(unlockValue)}</p><small>Recorded payments: {money(recordedRevenue)} ({adminPayments.length})</small></div>
        <div className="card stat-card stat-2"><span>🏆</span><h3>Grand Test Attempts</h3><p>{grandAttempts}</p><small>Average score {avgScore}%</small></div>
        <div className="card stat-card stat-3"><span>🔓</span><h3>Total Unlocks</h3><p>{adminUnlocks.length}</p><small>Quizzes, Grand Tests and packs</small></div>
        <div className="card stat-card stat-4 clickable-stat" onClick={() => setAdminTab('Feedback')}><span>💬</span><h3>Learner Feedback</h3><p>{feedbackNewCount} new</p><small>{adminFeedback.length} total • {feedbackPaymentCount} open payment errors</small></div>
        <div className="card stat-card stat-1 clickable-stat" onClick={() => setAdminTab('Unlock Access')}><span>🔓</span><h3>Unlock Access</h3><p>Manage</p><small>Grand Tests, quizzes and packs</small></div>
      </div>
      <h2 className="section-title">Module-wise Statistics</h2>
      <div className="card"><div className="table-scroll"><table><thead><tr><th>Module</th><th>Active Users</th><th>Paid Users</th><th>Grand Sets</th><th>Quiz Unlocks</th><th>Grand Unlocks</th><th>Module Packs</th><th>Attempts</th><th>Avg Score</th><th>Revenue</th></tr></thead>
      <tbody>{moduleStats.map(x => <tr key={x.mod.id}><td><strong>Module {x.mod.id}</strong><br /><small>{x.mod.name}</small></td><td>{x.users}</td><td>{x.paid}</td><td>{x.grandSets} / 5+</td><td>{x.quizUnlocks}</td><td>{x.grandUnlocks}</td><td>{x.packs}</td><td>{x.attempts}</td><td>{x.avg}%</td><td><strong>{money(x.revenue)}</strong></td></tr>)}</tbody></table></div>
      <p className="muted">All-8 Modules Pack revenue is counted in Total Sales Value and not divided module-wise.</p></div>
      <h2 className="section-title">Recent Payments / Unlocks</h2>
      <div className="card">{(adminPayments.length ? adminPayments.slice(0, 20).map((x, i) => <p key={i}><strong>{money(x.amount)}</strong> - {x.title || planLabel(x.plan_key)} - {x.email || profileEmail(x.user_id)} <span className="muted">{x.created_at ? new Date(x.created_at).toLocaleString() : ''}</span></p>)
        : adminUnlocks.slice(0, 20).map((x, i) => <p key={i}><strong>{money(unlockAmount(x.unlock_key))}</strong> - {planLabel(x.unlock_key)} - {profileEmail(x.user_id)} <span className="muted">{x.created_at ? new Date(x.created_at).toLocaleString() : ''}</span></p>))}
        {!adminPayments.length && !adminUnlocks.length && <p className="muted">No payments or unlocks yet.</p>}
      </div>
    </>)

    const allActiveUploads = MODULES.flatMap(mod => [...activeQuestionSets(mod.id).map(set => activeUploadFor(mod.id, 'questions', uploadHistory, set.set_no)), activeUploadFor(mod.id, 'resources'), activeUploadFor(mod.id, 'podcast'), ...sortComicParts(comics[mod.id] || []).map(part => activeUploadFor(mod.id, 'comics', uploadHistory, part.part_no))].filter(Boolean))
    const allVersionRows = [...uploadHistory, ...allActiveUploads.filter(x => x.existing)].sort((a, b) => new Date(b.created_at || 0) - new Date(a.created_at || 0))
    const matchesHistoryFilters = row => {
      const search = historySearch.trim().toLowerCase()
      return (historyModule === 'all' || row.module_id === Number(historyModule)) &&
        (historyType === 'all' || row.resource_type === historyType) &&
        (!search || String(row.file_name || '').toLowerCase().includes(search) || String(row.uploaded_by || '').toLowerCase().includes(search) || (row.resource_type === 'questions' && ('grand test ' + historySetNo(row)).includes(search)) || (row.resource_type === 'comics' && ('comic part ' + historySetNo(row)).includes(search)))
    }
    const filteredActiveUploads = allActiveUploads.filter(row => matchesHistoryFilters(row) && (historyStatus === 'all' || historyStatus === 'active'))
    const filteredHistoryRows = allVersionRows.filter(row => matchesHistoryFilters(row) && (historyStatus === 'all' || row.status === historyStatus))
    const replacedCount = allVersionRows.filter(x => x.status === 'replaced').length
    const deletedCount = allVersionRows.filter(x => x.status === 'deleted').length
    const lastUpload = allVersionRows.find(x => x.created_at)
    const countsText = row => {
      const counts = row.counts || {}
      const parts = Object.entries(counts).filter(([, v]) => v !== '' && v !== 0).map(([k, v]) => k + ': ' + v)
      return parts.length ? parts.join(' • ') : (row.item_count ? row.item_count + ' items' : '-')
    }
    const replaceControl = row => {
      if (row.resource_type === 'comics') {
        return <button className="btn small-btn" onClick={() => { setAdminModule(row.module_id); setComicPartNo(historySetNo(row)); setComicFiles([]); setPending(null); setAdminTab('Upload Content'); setMessage('Module ' + row.module_id + ' Comic Part ' + historySetNo(row) + ' selected. Choose the correct PDF in Comic PDF Parts card and publish. Other parts will not change.') }}>Replace This Part</button>
      }
      if (row.resource_type === 'podcast') {
        return <button className="btn small-btn" onClick={() => { setAdminModule(row.module_id); setPending(null); setAdminTab('Upload Content'); setMessage('Module ' + row.module_id + ' selected. Choose the correct podcast file in Podcast Audio card and publish.') }}>Replace / Update</button>
      }
      const accept = row.resource_type === 'questions' ? '.csv' : '.xlsx,.xls'
      return <label className="btn small-btn file-btn">{row.resource_type === 'questions' ? 'Replace This Set' : 'Replace / Update'}<input type="file" accept={accept} onChange={e => { const file = e.target.files[0]; e.target.value = ''; if (!file) return; setAdminModule(row.module_id); if (row.resource_type === 'questions') parseQuestionsFile(file, row.module_id, true, historySetNo(row)); else parseResourcesFile(file, row.module_id, true) }} /></label>
    }
    const uploadHistorySection = (<>
      <div className="history-hero">
        <div><span className="banner-tag">V8.9 GRAND TESTS + COMICS</span><h2>🗂️ Upload History & Tracker</h2><p>Each 100-question CSV is one separate Grand Test and each Comic PDF is one separate Part. Deleting or replacing one Grand Test or Comic Part does not affect the others.</p></div>
        <button className="btn indigo" disabled={historyBusy} onClick={async () => { setHistoryBusy(true); await loadContent(); await refreshUploadHistory(); setHistoryBusy(false); setMessage('Upload History refreshed.') }}>{historyBusy ? 'Refreshing...' : '↻ Refresh Tracker'}</button>
      </div>
      {uploadHistoryError && <div className="error">{uploadHistoryError}</div>}{questionSetsError && <div className="error">{questionSetsError}</div>}
      <div className="grid history-stats">
        <div className="card stat-card stat-1"><span>🗂️</span><h3>Total Versions</h3><p>{allVersionRows.length}</p><small>All recorded uploads</small></div>
        <div className="card stat-card stat-3"><span>✅</span><h3>Active Uploads</h3><p>{allActiveUploads.length}</p><small>Currently visible to learners</small></div>
        <div className="card stat-card stat-4"><span>🔁</span><h3>Replaced</h3><p>{replacedCount}</p><small>Old versions can be restored</small></div>
        <div className="card stat-card stat-2"><span>🗑️</span><h3>Deleted</h3><p>{deletedCount}</p><small>Removed from the learner side</small></div>
      </div>
      <p className="muted"><strong>Last upload:</strong> {lastUpload ? 'Module ' + lastUpload.module_id + ' • ' + (lastUpload.resource_type === 'questions' ? 'Grand Test ' + historySetNo(lastUpload) : lastUpload.resource_type === 'comics' ? 'Comic Part ' + historySetNo(lastUpload) : RESOURCE_LABELS[lastUpload.resource_type]) + ' • ' + lastUpload.file_name + ' • ' + formatDateTime(lastUpload.created_at) : 'No uploads yet'}</p>
      <div className="card history-filters">
        <div><label>Module</label><select value={historyModule} onChange={e => setHistoryModule(e.target.value)}><option value="all">All Modules</option>{MODULES.map(m => <option key={m.id} value={m.id}>Module {m.id}</option>)}</select></div>
        <div><label>Resource Type</label><select value={historyType} onChange={e => setHistoryType(e.target.value)}><option value="all">All Resources</option><option value="questions">Grand Test CSV Sets</option><option value="resources">Resources Excel</option><option value="podcast">Podcast Audio</option><option value="comics">Comic PDF Parts</option></select></div>
        <div><label>Status</label><select value={historyStatus} onChange={e => setHistoryStatus(e.target.value)}><option value="all">All Status</option><option value="active">Active</option><option value="replaced">Replaced</option><option value="deleted">Deleted</option></select></div>
        <div><label>Search File / Admin</label><input value={historySearch} onChange={e => setHistorySearch(e.target.value)} placeholder="M2_Set2_Questions.csv, Grand Test 2 or Comic Part 2" /></div>
      </div>

      <h2 className="section-title">✅ Current Active Uploads ({filteredActiveUploads.length})</h2>
      <div className="card"><div className="table-scroll"><table className="history-table"><thead><tr><th>Module</th><th>Resource</th><th>File Name</th><th>Items / Counts</th><th>Uploaded</th><th>Status</th><th>Actions</th></tr></thead>
      <tbody>{filteredActiveUploads.map(row => <tr key={row.id}>
        <td><strong>Module {row.module_id}</strong><br /><small>{MODULES[row.module_id - 1]?.name}</small></td>
        <td><strong>{row.resource_type === 'questions' ? '🏆 Grand Test ' + historySetNo(row) : row.resource_type === 'comics' ? '💬 Comic Part ' + historySetNo(row) : RESOURCE_LABELS[row.resource_type]}</strong>{row.resource_type === 'questions' && <><br /><small>Practice Quiz {practiceRange(historySetNo(row))[0]}-{practiceRange(historySetNo(row))[1]}</small></>}{row.existing && <><br /><small>Existing upload</small></>}</td>
        <td className="file-name">{row.file_name}</td>
        <td>{countsText(row)}</td>
        <td>{formatDateTime(row.created_at)}{row.uploaded_by && <><br /><small>{row.uploaded_by}</small></>}</td>
        <td><span className="status-pill active">Active</span></td>
        <td><div className="history-actions">{replaceControl(row)}<button className="btn danger-btn small-btn" disabled={historyBusy} onClick={() => setDeleteTarget(row)}>Delete</button></div></td>
      </tr>)}</tbody></table></div>
      {!filteredActiveUploads.length && <p className="muted">No active uploads match this filter.</p>}</div>

      <h2 className="section-title">🕘 Full Upload History ({filteredHistoryRows.length})</h2>
      <div className="card"><div className="table-scroll"><table className="history-table"><thead><tr><th>Module</th><th>Resource</th><th>File Name</th><th>Items / Counts</th><th>Uploaded</th><th>Last Action</th><th>Status</th><th>Action</th></tr></thead>
      <tbody>{filteredHistoryRows.map(row => <tr key={row.id}>
        <td><strong>Module {row.module_id}</strong></td>
        <td><strong>{row.resource_type === 'questions' ? '🏆 Grand Test ' + historySetNo(row) : row.resource_type === 'comics' ? '💬 Comic Part ' + historySetNo(row) : RESOURCE_LABELS[row.resource_type]}</strong></td>
        <td className="file-name">{row.file_name}</td>
        <td>{countsText(row)}</td>
        <td>{formatDateTime(row.created_at)}{row.uploaded_by && <><br /><small>{row.uploaded_by}</small></>}</td>
        <td>{row.action || row.status}<br /><small>{formatDateTime(row.updated_at || row.created_at)}</small></td>
        <td><span className={'status-pill ' + row.status}>{row.status}</span></td>
        <td>{row.status !== 'active' && !row.existing && row.has_snapshot ? <button className="btn indigo small-btn" disabled={historyBusy} onClick={() => restoreUpload(row)}>Restore</button> : <span className="muted">-</span>}</td>
      </tr>)}</tbody></table></div>
      {!filteredHistoryRows.length && <p className="muted">No history records match this filter.</p>}
      <p className="muted">Deleting a Grand Test set or Comic Part removes only that item from the learner side. Other Grand Tests and Comic Parts remain active. A snapshot stays in history, so an accidental deletion can be restored.</p></div>
    </>)
    const adminQuestionSets = activeQuestionSets(adminModule)
    const adminNextSetNo = nextQuestionSetNo(adminModule)
    const adminNextRange = practiceRange(adminNextSetNo)
    const totalGrandSets = MODULES.reduce((sum, mod) => sum + activeQuestionSets(mod.id).length, 0)
    const allAdminQuestionSets = MODULES.flatMap(mod => activeQuestionSets(mod.id).map(set => ({ ...set, moduleId: mod.id, broken: brokenQuestionCount(set.questions) })))
    const brokenGrandSets = allAdminQuestionSets.filter(set => set.broken > 0)
    const brokenQuestionTotal = brokenGrandSets.reduce((sum, set) => sum + set.broken, 0)
    const brokenModuleSummary = MODULES.map(mod => {
      const count = brokenGrandSets.filter(set => set.moduleId === mod.id).length
      return count ? 'Module ' + mod.id + ': ' + count + ' Error GT' + (count === 1 ? '' : 's') : null
    }).filter(Boolean).join(' • ')
    const adminBrokenCount = adminQuestionSets.filter(set => brokenQuestionCount(set.questions) > 0).length
    const adminGtPlan = grandTestNumberPlan(adminModule, adminQuestionSets)
    const unevenGtPlans = MODULES.map(mod => ({ moduleId: mod.id, plan: grandTestNumberPlan(mod.id) })).filter(item => item.plan.uneven)
    const unevenGtSummary = unevenGtPlans.map(item => 'Module ' + item.moduleId + ': GT' + item.plan.currentNos.join(', GT')).join(' • ')
    const bulkMode = bulkPending?.mode || 'new'
    const bulkItems = bulkPending?.items || []
    const bulkReadyCount = bulkItems.filter(item => !item.errors.length).length
    const bulkErrorCount = bulkItems.length - bulkReadyCount
    const bulkOtherModuleCount = bulkItems.filter(item => item.moduleId !== adminModule).length
    const bulkPlannedById = {}
    const bulkUsedByModule = {}
    bulkItems.forEach(item => {
      if (bulkMode === 'replace') { bulkPlannedById[item.id] = item.targetSetNo || 0; return }
      if (!bulkUsedByModule[item.moduleId]) bulkUsedByModule[item.moduleId] = new Set(activeQuestionSets(item.moduleId).map(set => set.set_no))
      const declaredSetNo = item.fileSetNo || item.csvSetNo || null
      const plannedSetNo = plannedNewSetNo(item.moduleId, declaredSetNo, [...bulkUsedByModule[item.moduleId]])
      bulkUsedByModule[item.moduleId].add(plannedSetNo)
      bulkPlannedById[item.id] = plannedSetNo
    })
    const bulkModuleSummary = bulkMode === 'replace'
      ? Object.entries(bulkItems.reduce((acc, item) => {
        if (!acc[item.moduleId]) acc[item.moduleId] = []
        acc[item.moduleId].push(item.targetSetNo || '?')
        return acc
      }, {})).map(([moduleId, setNos]) => 'Module ' + moduleId + ': ' + setNos.length + ' file' + (setNos.length === 1 ? '' : 's') + ' → Replace GT ' + setNos.join(', ')).join(' • ')
      : Object.entries(bulkItems.reduce((acc, item) => {
        if (!acc[item.moduleId]) acc[item.moduleId] = []
        acc[item.moduleId].push(bulkPlannedById[item.id])
        return acc
      }, {})).map(([moduleId, setNos]) => 'Module ' + moduleId + ': ' + setNos.length + ' file' + (setNos.length === 1 ? '' : 's') + ' → Grand Test ' + [...setNos].sort((a, b) => a - b).join(', ')).join(' • ')
    const bulkProgressPercent = bulkProgress?.total ? Math.round(bulkProgress.done / bulkProgress.total * 100) : 0
    const bulkProgressSection = bulkBusy && bulkProgress ? (
      <div className="bulk-progress" role="status" aria-live="polite">
        <div className="row spread"><strong>{bulkProgress.text}</strong><span>{bulkProgressPercent}%</span></div>
        <div className="bulk-progress-track"><div style={{ width: bulkProgressPercent + '%' }} /></div>
      </div>
    ) : null

    const contentHealthRows = MODULES.map(mod => {
      const counts = resourceCounts(resourcesData[mod.id])
      const sets = activeQuestionSets(mod.id)
      const questions = sets.reduce((sum, set) => sum + (set.questions?.length || 0), 0)
      const brokenSets = sets.filter(set => brokenQuestionCount(set.questions) > 0)
      const comicParts = sortComicParts(comics[mod.id] || [])
      const missing = []
      if (!counts.FlashCards) missing.push('FlashCards')
      if (!counts.Slides) missing.push('PPT Slides')
      if (!counts.Summary) missing.push('Summary')
      if (!counts.CheatSheet) missing.push('CheatSheet')
      if (!counts.MindMap) missing.push('MindMap')
      if (sets.length < 5) missing.push((5 - sets.length) + ' more Grand Test(s)')
      if (brokenSets.length) missing.push(brokenSets.length + ' Error GT(s)')
      if (!comicParts.length) missing.push('Comics')
      if (!podcasts[mod.id]) missing.push('Podcast')
      if (!summaryVideos[mod.id]) missing.push('Summary Video')
      return { mod, counts, sets, questions, brokenSets, comicParts, missing }
    })
    const contentReadyModules = contentHealthRows.filter(row => !row.missing.length).length
    const contentMissingTotal = contentHealthRows.reduce((sum, row) => sum + row.missing.length, 0)
    const contentHealthSection = (<>
      <div className="history-hero content-health-hero">
        <div><span className="banner-tag">ADMIN CONTENT CHECK</span><h2>🩺 Content Health - All 8 Modules</h2><p>One table to see what is ready and what is missing in every module: Resources, Grand Tests, Comics, Podcast and Summary Video.</p></div>
        <button className="btn indigo" onClick={async () => { await loadContent(); setMessage('Content Health refreshed.') }}>↻ Refresh Content</button>
      </div>
      <div className="grid history-stats">
        <div className="card stat-card stat-2"><span>✅</span><h3>Modules Ready</h3><p>{contentReadyModules} / 8</p><small>All content types available</small></div>
        <div className="card stat-card stat-1"><span>🏆</span><h3>Total Grand Tests</h3><p>{totalGrandSets}</p><small>Target: 5+ in every module</small></div>
        <div className="card stat-card stat-4"><span>⚠️</span><h3>Error Grand Tests</h3><p>{brokenGrandSets.length}</p><small>{brokenQuestionTotal} broken question(s)</small></div>
        <div className="card stat-card stat-3"><span>🧩</span><h3>Missing Items</h3><p>{contentMissingTotal}</p><small>Across all 8 modules</small></div>
      </div>
      <div className="card"><div className="table-scroll"><table>
        <thead><tr><th>Module</th><th>Resources Excel</th><th>Grand Tests</th><th>Comics</th><th>Podcast</th><th>Summary Video</th><th>Status / Missing</th><th>Action</th></tr></thead>
        <tbody>{contentHealthRows.map(row => <tr key={row.mod.id}>
          <td><strong>Module {row.mod.id}</strong><br /><small>{row.mod.name}</small></td>
          <td><small>FlashCards {row.counts.FlashCards} • Slides {row.counts.Slides}<br />Summary {row.counts.Summary} • CheatSheet {row.counts.CheatSheet}<br />MindMap {row.counts.MindMap}</small></td>
          <td><strong>{row.sets.length} / 5+</strong><br /><small>{row.questions} questions{row.brokenSets.length ? ' • ' + row.brokenSets.length + ' Error GT' : ''}</small></td>
          <td>{row.comicParts.length ? '✅ ' + row.comicParts.length + ' Part(s)' : '❌ Missing'}</td>
          <td>{podcasts[row.mod.id] ? '✅ Ready' : '❌ Missing'}</td>
          <td>{summaryVideos[row.mod.id] ? '✅ Ready' : '❌ Missing'}</td>
          <td>{row.missing.length ? <span className="health-pill health-warn">⚠️ {row.missing.join(', ')}</span> : <span className="health-pill health-ok">✅ Ready</span>}</td>
          <td><button className="btn indigo small-btn" onClick={() => { setAdminModule(row.mod.id); setAdminTab('Upload Content') }}>Open Upload</button></td>
        </tr>)}</tbody>
      </table></div>
      <p className="muted">Tip: Open Upload directly opens that module in Upload Content, so missing items can be added without searching.</p></div>
    </>)


    const paidUserIds = new Set(adminUnlocks.map(u => u.user_id))
    const bulkCounts = { all: adminProfiles.filter(x => x.email).length, paid: adminProfiles.filter(x => x.email && paidUserIds.has(x.id)).length, free: adminProfiles.filter(x => x.email && !paidUserIds.has(x.id)).length }
    const announcementSection = (<>
      {settingsError && <div className="error">{settingsError}</div>}
      <div className="card">
        <h3>📢 Announcement Manager</h3>
        <p className="muted">Ikkada save cheste learner home lo first banner ga + scrolling strip lo kanipistundi. Exam date, new Grand Test, offer, maintenance - edaina update ki use cheyyi.</p>
        <label className="check-row"><input type="checkbox" checked={Boolean(announcementForm.enabled)} onChange={e => setAnnouncementForm({ ...announcementForm, enabled: e.target.checked })} /> Announcement ON (learner side chupinchu)</label>
        <div className="admin-form-grid">
          <div><label>Tag</label><input value={announcementForm.tag || ''} onChange={e => setAnnouncementForm({ ...announcementForm, tag: e.target.value })} placeholder="📢 ANNOUNCEMENT" /></div>
          <div><label>Expiry Date (optional)</label><input type="date" value={announcementForm.expiresAt || ''} onChange={e => setAnnouncementForm({ ...announcementForm, expiresAt: e.target.value })} /></div>
        </div>
        <label>Title *</label>
        <input value={announcementForm.title || ''} onChange={e => setAnnouncementForm({ ...announcementForm, title: e.target.value })} placeholder="Example: Module 2 Grand Test 6 Added!" />
        <label>Message</label>
        <textarea rows={3} value={announcementForm.message || ''} onChange={e => setAnnouncementForm({ ...announcementForm, message: e.target.value })} placeholder="Banner lo first point ga kanipinche message" />
        <label>Extra Points (one point per line)</label>
        <textarea rows={3} value={announcementForm.points || ''} onChange={e => setAnnouncementForm({ ...announcementForm, points: e.target.value })} placeholder={'100 new questions\nPYQ pattern based'} />
        <div className="admin-form-grid">
          <div><label>Button Text (optional)</label><input value={announcementForm.buttonText || ''} onChange={e => setAnnouncementForm({ ...announcementForm, buttonText: e.target.value })} placeholder="Open Now" /></div>
          <div><label>Button Link (optional)</label><input value={announcementForm.buttonUrl || ''} onChange={e => setAnnouncementForm({ ...announcementForm, buttonUrl: e.target.value })} placeholder="https://pro-nittt.in/" /></div>
          <div><label>Banner Colour</label><select value={announcementForm.color || DEFAULT_ANNOUNCEMENT.color} onChange={e => setAnnouncementForm({ ...announcementForm, color: e.target.value })}>
            <option value="linear-gradient(135deg,#312e81,#7c3aed 55%,#db2777)">Purple Pink</option>
            <option value="linear-gradient(135deg,#7c2d12,#ea580c 55%,#db2777)">Orange Pink</option>
            <option value="linear-gradient(135deg,#064e3b,#059669 55%,#0ea5e9)">Green Blue</option>
            <option value="linear-gradient(135deg,#7f1d1d,#dc2626 55%,#f59e0b)">Red Gold</option>
            <option value="linear-gradient(135deg,#0f172a,#1d4ed8 55%,#06b6d4)">Navy Blue</option>
          </select></div>
        </div>
        <div className="announcement-preview" style={{ background: announcementForm.color || DEFAULT_ANNOUNCEMENT.color }}>
          <span>{announcementForm.tag || '📢 ANNOUNCEMENT'}</span>
          <strong>{announcementForm.title || 'Announcement Title Preview'}</strong>
          <small>{announcementForm.message || 'Message preview ikkada kanipistundi.'}</small>
        </div>
        <div className="row" style={{ marginTop: 14 }}>
          <button className="btn primary" disabled={settingsBusy === 'announcement'} onClick={saveAnnouncement}>{settingsBusy === 'announcement' ? 'Saving...' : '💾 Save Announcement'}</button>
          <button className="btn" onClick={() => { const off = { ...announcementForm, enabled: false }; setAnnouncementForm(off); saveSiteSetting('announcement', off, 'Announcement OFF') }}>Turn OFF</button>
        </div>
        <p className="muted">Status ippudu: {announcementActive ? '🟢 LIVE - ' + siteSettings.announcement.title : '⚪ OFF / expired'}</p>
      </div>
    </>)
    const offerSection = (<>
      {settingsError && <div className="error">{settingsError}</div>}
      <div className="card">
        <h3>🎟️ Offer / Coupon Control</h3>
        <p className="muted">Prices ikkada marchite pricing page, banner, scrolling strip, payment modal anni chotla automatic ga marutayi. Offer OFF cheste MRP prices ye charge avutayi.</p>
        <label className="check-row"><input type="checkbox" checked={Boolean(offerForm.enabled)} onChange={e => setOfferForm({ ...offerForm, enabled: e.target.checked })} /> Offer ON</label>
        <label>Offer Label</label>
        <input value={offerForm.label || ''} onChange={e => setOfferForm({ ...offerForm, label: e.target.value })} placeholder="50% LAUNCH OFFER" />
        <div className="admin-form-grid">
          <div><label>Practice Quiz MRP ₹</label><input type="number" value={offerForm.quizMrp} onChange={e => setOfferForm({ ...offerForm, quizMrp: e.target.value })} /></div>
          <div><label>Practice Quiz Offer ₹</label><input type="number" value={offerForm.quizPrice} onChange={e => setOfferForm({ ...offerForm, quizPrice: e.target.value })} /></div>
          <div><label>Grand Test MRP ₹</label><input type="number" value={offerForm.grandMrp} onChange={e => setOfferForm({ ...offerForm, grandMrp: e.target.value })} /></div>
          <div><label>Grand Test Offer ₹</label><input type="number" value={offerForm.grandPrice} onChange={e => setOfferForm({ ...offerForm, grandPrice: e.target.value })} /></div>
          <div><label>Module Pack MRP ₹</label><input type="number" value={offerForm.moduleMrp} onChange={e => setOfferForm({ ...offerForm, moduleMrp: e.target.value })} /></div>
          <div><label>Module Pack Offer ₹</label><input type="number" value={offerForm.modulePrice} onChange={e => setOfferForm({ ...offerForm, modulePrice: e.target.value })} /></div>
          <div><label>All 8 Modules MRP ₹</label><input type="number" value={offerForm.allMrp} onChange={e => setOfferForm({ ...offerForm, allMrp: e.target.value })} /></div>
          <div><label>All 8 Modules Offer ₹</label><input type="number" value={offerForm.allPrice} onChange={e => setOfferForm({ ...offerForm, allPrice: e.target.value })} /></div>
        </div>
        <h4 style={{ marginTop: 20 }}>🎟️ Coupon</h4>
        <label className="check-row"><input type="checkbox" checked={Boolean(offerForm.couponEnabled)} onChange={e => setOfferForm({ ...offerForm, couponEnabled: e.target.checked })} /> Coupon ON (payment modal lo code adugutundi, pricing page lo code kanipistundi)</label>
        <div className="admin-form-grid">
          <div><label>Coupon Code</label><input value={offerForm.couponCode || ''} onChange={e => setOfferForm({ ...offerForm, couponCode: e.target.value.toUpperCase() })} placeholder="Example: NITTT10" /></div>
          <div><label>Extra Discount %</label><input type="number" min="0" max="90" value={offerForm.couponPercent} onChange={e => setOfferForm({ ...offerForm, couponPercent: e.target.value })} /></div>
          <div><label>Coupon Applies To</label><select value={offerForm.couponApplies || 'packs'} onChange={e => setOfferForm({ ...offerForm, couponApplies: e.target.value })}>
            <option value="packs">Module Pack + All 8 Modules</option>
            <option value="module">Module Pack only</option>
            <option value="allpack">All 8 Modules only</option>
            <option value="all">Everything (Quiz + Grand + Packs)</option>
          </select></div>
        </div>
        <p className="muted">Example: Module Pack ₹{offerForm.modulePrice} ki {offerForm.couponPercent}% coupon vaste learner ₹{Math.max(1, Number(offerForm.modulePrice || 0) - Math.round(Number(offerForm.modulePrice || 0) * Number(offerForm.couponPercent || 0) / 100))} pay chestadu. Payment record lo coupon code kuda save avutundi.</p>
        <button className="btn primary" disabled={settingsBusy === 'offer'} onClick={saveOffer}>{settingsBusy === 'offer' ? 'Saving...' : '💾 Save Offer / Coupon'}</button>
      </div>
    </>)
    const bulkEmailSection = (<>
      <div className="card">
        <h3>📧 Bulk Email to Users</h3>
        <p className="muted">Update unte users ki email pampu: new Grand Test, offer, exam reminder. Brevo nundi veltundi. Unsubscribe chesina vallaki velladu. Oka send ki max 150 emails (Brevo free daily limit ~300).</p>
        <label>Audience</label>
        <select value={bulkEmailForm.audience} onChange={e => setBulkEmailForm({ ...bulkEmailForm, audience: e.target.value })}>
          <option value="all">All Users ({bulkCounts.all})</option>
          <option value="free">Free Users only - pack leni vallu ({bulkCounts.free})</option>
          <option value="paid">Paid Users only - unlock chesina vallu ({bulkCounts.paid})</option>
        </select>
        <label>Subject *</label>
        <input value={bulkEmailForm.subject} onChange={e => setBulkEmailForm({ ...bulkEmailForm, subject: e.target.value })} placeholder="Example: 🔥 New Grand Tests Added in All Modules!" />
        <label>Message * (blank line = new paragraph)</label>
        <textarea rows={7} value={bulkEmailForm.message} onChange={e => setBulkEmailForm({ ...bulkEmailForm, message: e.target.value })} placeholder={'Dear Teacher,\n\nPro-NITTT lo kotta update vachindi...'} />
        <div className="admin-form-grid">
          <div><label>Button Text</label><input value={bulkEmailForm.ctaText} onChange={e => setBulkEmailForm({ ...bulkEmailForm, ctaText: e.target.value })} /></div>
          <div><label>Button Link (blank = home page)</label><input value={bulkEmailForm.ctaUrl} onChange={e => setBulkEmailForm({ ...bulkEmailForm, ctaUrl: e.target.value })} placeholder="https://pro-nittt.in/" /></div>
        </div>
        {bulkEmailResult && <div className="success">{bulkEmailResult}</div>}
        <div className="row" style={{ marginTop: 14 }}>
          <button className="btn indigo" disabled={bulkEmailBusy} onClick={() => sendBulkEmail(true)}>{bulkEmailBusy ? 'Sending...' : '🧪 Send Test to Me'}</button>
          <button className="btn primary" disabled={bulkEmailBusy} onClick={() => sendBulkEmail(false)}>{bulkEmailBusy ? 'Sending... wait cheyyi' : '📧 Send to ' + (bulkEmailForm.audience === 'all' ? bulkCounts.all : bulkEmailForm.audience === 'paid' ? bulkCounts.paid : bulkCounts.free) + ' Users'}</button>
        </div>
        <p className="muted">Mundu test email neeku pampinchi chusko baby, tarvate bulk send cheyyi.</p>
      </div>
    </>)

    return (<div>{musicButton}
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
          <div className="tabs">{['Statistics', 'Content Health', 'Upload Content', 'Upload History', 'Feedback', 'Unlock Access', 'Members', 'Activities', 'Announcements', 'Offer / Coupon', 'Bulk Email'].map(t => <button key={t} className={'tab' + (adminTab === t ? ' active' : '')} onClick={() => setAdminTab(t)}>{t === 'Feedback' && feedbackNewCount ? 'Feedback (' + feedbackNewCount + ' new)' : t}</button>)}</div>

          {adminTab === 'Statistics' && adminStatsSection}
          {adminTab === 'Content Health' && contentHealthSection}
          {adminTab === 'Announcements' && announcementSection}
          {adminTab === 'Offer / Coupon' && offerSection}
          {adminTab === 'Bulk Email' && bulkEmailSection}
          {adminTab === 'Upload Content' && (<>
            <div className="card">
              <label>Select Module</label>
              <select value={adminModule} disabled={bulkBusy} onChange={e => { setAdminModule(Number(e.target.value)); setPending(null); setBulkPending(null); setBulkMismatchConfirm(false); setPodcastMismatchConfirm(false); setComicFiles([]); setComicMismatchConfirm(false); setComicPartNo(1) }}>
                {MODULES.map(m => <option key={m.id} value={m.id}>Module {m.id} - {m.name}</option>)}
              </select>
            </div>
            <div className="grid" style={{ marginTop: 16 }}>
              <div className="card bulk-upload-entry">
                <h3>1. Grand Test CSV Sets (100Qs Each) - Bulk Replace / Bulk New</h3>
                {brokenGrandSets.length ? <div className="error bulk-error-summary"><strong>Current Error Grand Tests: {brokenGrandSets.length} GTs</strong> • {brokenQuestionTotal} questions were read incorrectly.<br />{brokenModuleSummary}<br />Veetini <strong>new upload cheyyaku</strong>. Same original CSVs ni <strong>Bulk Replace Error GTs</strong> lo select cheyyi. Same Module + same GT number replace avutundi, new GT create avvadu.</div> : <div className="success">No Error Grand Tests are pending now. Kotta question sets kosam Bulk New Upload use cheyyi.</div>}
                <p className="muted"><strong>Current Module {adminModule}: {adminQuestionSets.length} Grand Test{adminQuestionSets.length === 1 ? '' : 's'} • {adminQuestionSets.reduce((sum, set) => sum + set.questions.length, 0)} questions{adminBrokenCount ? ' • ' + adminBrokenCount + ' Error GT' + (adminBrokenCount === 1 ? '' : 's') : ''}</strong><br />Next <strong>new</strong> upload = <strong>Grand Test {adminNextSetNo}</strong> + Practice Quiz {adminNextRange[0]}-{adminNextRange[1]}.{adminGtPlan.uneven && <><br /><strong>⚠️ GT numbers uneven unnayi: GT{adminGtPlan.currentNos.join(', GT')}. Mundhu kindha Grand Test Sets card lo Fix GT Numbers click cheyyi.</strong></>}</p>
                <div className="bulk-mode-grid">
                  <div className="bulk-mode-box replace">
                    <h4>A. Bulk Replace Error GTs</h4>
                    <p>Ipudu Error / Update Pending unna existing GTs kosam. Original CSVs anni okesari select cheyyi: <strong>M1_Set1_Questions.csv ... M8_Set6_Questions.csv</strong>. File name nundi Module + Set number detect chesi ade GT ni replace chestundi.</p>
                    <label>Select Original CSVs to Replace Error GTs</label>
                    <input type="file" accept=".csv" multiple disabled={bulkBusy} onChange={e => { const files = Array.from(e.target.files || []); e.target.value = ''; if (files.length) parseBulkQuestionFiles(files, adminModule, 'replace') }} />
                  </div>
                  <div className="bulk-mode-box new">
                    <h4>B. Bulk New Grand Tests</h4>
                    <p>Kotta question sets kosam matrame. Next GT numbers create avutayi. Existing Error GTs alaage untayi, anduke Error files ni ikkada upload cheyyaku.</p>
                    <label>Select New Grand Test CSV File(s)</label>
                    <input type="file" accept=".csv" multiple disabled={bulkBusy} onChange={e => { const files = Array.from(e.target.files || []); e.target.value = ''; if (files.length === 1) parseQuestionsFile(files[0]); else if (files.length > 1) parseBulkQuestionFiles(files, adminModule, 'new') }} />
                  </div>
                </div>
                <p className="muted">Each CSV must contain exactly 100 questions covering all module topics. Module is detected from the CSV Module column or file name (M1, M2... M8). Bulk Replace ki file name lo <strong>Set1, Set2 ... Set6</strong> leda CSV lo <strong>SetNo</strong> column undali. Rendu unte rendu same number undali.<br /><strong>Supported CSV 1:</strong> QuestionID, ModuleNo, SetNo, Unit, Topic, Question, OptionA, OptionB, OptionC, OptionD, CorrectAnswer, Explanation<br /><strong>Supported CSV 2:</strong> question, optionA, optionB, optionC, optionD, answer, explanation, topic</p>
                {questionSetsError && <div className="error">{questionSetsError}</div>}
                <p className="muted">Tip: In the file picker, use Ctrl+A to select all CSVs in a folder. Bulk Preview lo Module + Grand Test mapping check chesaka matrame Replace All / Publish All click cheyyi.</p>
                {!bulkPending && bulkProgressSection}
              </div>
              <div className="card">
                <h3>2. Resources Excel</h3>
                <p className="muted">File name example: M{adminModule}_Resources.xlsx<br />Current: {resCounts(adminModule)}{contentMeta.resources[adminModule] ? ' - Updated ' + new Date(contentMeta.resources[adminModule]).toLocaleString() : ''}</p>
                <p className="muted">Sheets: Flashcards, Slides_PPT, Summary, CheatSheet, MindMap</p>
                <input type="file" accept=".xlsx,.xls" onChange={e => { const file = e.target.files[0]; e.target.value = ''; if (file) parseResourcesFile(file) }} />
              </div>
              <div className="card podcast-upload-card">
                <h3>3. 🎧 Podcast Audio</h3>
                <p className="muted">File name example: M{adminModule}_Podcast.mp3<br />Current: {podcasts[adminModule] ? podcasts[adminModule].title + ' - ' + formatTime(podcasts[adminModule].duration_seconds) + ' - Updated ' + new Date(podcasts[adminModule].updated_at).toLocaleString() : 'No podcast uploaded yet'}</p>
                <p className="muted">MP3, M4A, WAV or OGG. Maximum 50 MB. Best: MP3 64-96 kbps, around 30 minutes.</p>
                <label>Podcast Title</label>
                <input value={podcastTitle} onChange={e => setPodcastTitle(e.target.value)} placeholder={'Module ' + adminModule + ' Podcast - Important Points in 30 Minutes'} />
                <label>Podcast Description</label>
                <textarea rows="3" value={podcastDesc} onChange={e => setPodcastDesc(e.target.value)} placeholder="What important topics are covered in this podcast?" />
                <label>Audio File</label>
                <input type="file" accept="audio/*,.mp3,.m4a,.wav,.ogg" onChange={e => { const file = e.target.files[0]; e.target.value = ''; if (file) selectPodcastFile(file) }} />
                {podcastFile && <div className="success">Selected: {podcastFile.name}{podcastDuration ? ' - Duration ' + formatTime(podcastDuration) : ''}</div>}
                {podcastFile && detectFileModule(podcastFile.name) && detectFileModule(podcastFile.name) !== adminModule && <div className="warning-box">⚠️ <strong>Wrong module warning:</strong> The file name looks like Module {detectFileModule(podcastFile.name)}, but Module {adminModule} is selected.<label className="check-label"><input type="checkbox" checked={podcastMismatchConfirm} onChange={e => setPodcastMismatchConfirm(e.target.checked)} /> Yes, this file is correct for Module {adminModule}. Publish it.</label></div>}
                {podcasts[adminModule]?.audio_url && <audio className="admin-audio" controls controlsList="nodownload" disablePictureInPicture preload="metadata" src={podcasts[adminModule].audio_url} onContextMenu={e => e.preventDefault()} />}
                <div className="row" style={{ marginTop: 14 }}>
                  <button className="btn primary" disabled={podcastUploading} onClick={publishPodcast}>{podcastUploading ? 'Uploading Podcast...' : podcasts[adminModule] && !podcastFile ? 'Update Podcast Details' : 'Upload & Publish Podcast'}</button>
                  {podcasts[adminModule] && <button className="btn" disabled={podcastUploading} onClick={removePodcast}>Remove Podcast</button>}
                </div>
              </div>
              <div className="card comic-upload-card">
                <h3>4. 💬 Comic PDF Parts</h3>
                <p className="muted">File name examples: <strong>Module{adminModule}-Part1-Comic.pdf</strong>, <strong>Module{adminModule}-Part2-Comic.pdf</strong><br />Current: {(comics[adminModule] || []).length ? sortComicParts(comics[adminModule]).map(part => 'Part ' + part.part_no).join(', ') + ' published' : 'No comic parts uploaded yet'}{contentMeta.comics?.[adminModule] ? ' - Updated ' + new Date(contentMeta.comics[adminModule]).toLocaleString() : ''}</p>
                <p className="muted">Select one or many PDFs together. Part number is detected from each file name. A module can have any number of comic parts: 4, 5, 6, 7, 8, 9 or more, up to Part 99. Every Part stays separate; replacing Part 2 will not affect other parts. Maximum 50 MB per PDF.<br /><strong>Learner access:</strong> Part 1 free in every module, including Module 1. Part 2 onwards with Module Pack / All 8 Modules Pack.</p>
                {comicsError && <div className="error">{comicsError}</div>}
                <label>Part Number (for one PDF without Part in file name / title update)</label>
                <input type="number" min="1" max="99" value={comicPartNo} onChange={e => setComicPartNo(Math.min(99, Math.max(1, Number(e.target.value) || 1)))} />
                <div className="comic-auto-meta"><strong>✨ Auto Comic Title & Description</strong><span>{comicAutoMeta(adminModule, comicPartNo).title}</span><p>{comicAutoMeta(adminModule, comicPartNo).description}</p><small>Ready for all 8 modules, 36 comic parts. Just upload the Comic PDF, title and description are filled automatically.</small></div>
                <label>Comic PDF File(s)</label>
                <input type="file" accept="application/pdf,.pdf" multiple disabled={comicUploading} onChange={e => { const files = Array.from(e.target.files || []); e.target.value = ''; if (files.length) selectComicFiles(files) }} />
                {comicFiles.length > 0 && <div className="success"><strong>Selected {comicFiles.length} PDF{comicFiles.length === 1 ? '' : 's'}:</strong>{comicFiles.map(file => { const partNo = detectComicPart(file.name) || (comicFiles.length === 1 ? comicPartNo : null); return <div key={file.name + file.size}>💬 Part {partNo || '?'} - {file.name}{detectFileModule(file.name) ? ' - File Module ' + detectFileModule(file.name) : ''}{partNo ? <><br /><small>✨ {comicAutoMeta(adminModule, partNo).title}</small></> : null}</div> })}</div>}
                {comicFiles.some(file => detectFileModule(file.name) && detectFileModule(file.name) !== adminModule) && <div className="warning-box">⚠️ <strong>Wrong module warning:</strong> One or more file names look like another module, but Module {adminModule} is selected.<label className="check-label"><input type="checkbox" checked={comicMismatchConfirm} onChange={e => setComicMismatchConfirm(e.target.checked)} /> Yes, these PDFs are correct for Module {adminModule}. Publish them.</label></div>}
                {(comics[adminModule] || []).length > 0 && <div className="admin-comic-list">{sortComicParts(comics[adminModule]).map(part => <div className="admin-comic-row" key={part.part_no}><div><strong>💬 Part {part.part_no}</strong><span>{comicDisplayTitle(part, adminModule)}</span><small>{comicDisplayDescription(part, adminModule)}</small></div><div className="row"><a className="btn small-btn" href={part.pdf_url} target="_blank" rel="noreferrer">Open PDF</a><button className="btn small-btn" disabled={comicUploading} onClick={() => { setComicPartNo(part.part_no); setMessage('Module ' + adminModule + ' Comic Part ' + part.part_no + ' selected for replace/update. Title and description are automatic. Choose the corrected PDF and publish.') }}>Replace</button><button className="btn danger-btn small-btn" disabled={comicUploading || historyBusy} onClick={() => removeComicPart(part.part_no)}>Remove</button></div></div>)}</div>}
                <div className="row" style={{ marginTop: 14 }}>
                  <button className="btn primary" disabled={comicUploading} onClick={publishComics}>{comicUploading ? 'Uploading Comic PDF...' : comicFiles.length ? 'Upload & Publish Comic Part' + (comicFiles.length === 1 ? '' : 's') : 'Update Comic Details'}</button>
                  {comicFiles.length > 0 && <button className="btn" disabled={comicUploading} onClick={() => { setComicFiles([]); setComicMismatchConfirm(false) }}>Clear Selection</button>}
                </div>
              </div>
              <div className="card video-upload-card">
                <h3>5. 🎬 Summary Video (YouTube)</h3>
                <p className="muted">Upload the video to YouTube first (Public or Unlisted, keep <strong>embedding ON</strong>), then paste the link here. Title and description are automatic.<br />Current: {summaryVideos[adminModule] ? 'Published - Updated ' + new Date(summaryVideos[adminModule].updated_at).toLocaleString() : 'No Summary Video published yet'}<br /><strong>Learner access:</strong> Free for all learners in the Summary Video tab.</p>
                {summaryVideosError && <div className="error">{summaryVideosError}</div>}
                <div className="comic-auto-meta"><strong>✨ Auto Video Title & Description</strong><span>{summaryVideoAutoMeta(adminModule).title}</span><p>{summaryVideoAutoMeta(adminModule).description}</p><small>Just paste the YouTube link and publish.</small></div>
                <label>YouTube Video Link</label>
                <input value={videoLink} onChange={e => setVideoLink(e.target.value)} placeholder="https://www.youtube.com/watch?v=VIDEO_ID" />
                {videoLink.trim() && (youtubeVideoId(videoLink) ? <><div className="success">✅ YouTube video detected. Preview:</div><div className="video-embed-wrap" style={{ marginTop: 12 }}><iframe src={youtubeEmbedUrl(videoLink)} title={'Module ' + adminModule + ' Summary Video preview'} loading="lazy" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowFullScreen referrerPolicy="strict-origin-when-cross-origin" /></div></> : <div className="error">This does not look like a YouTube link. Paste a youtube.com/watch, youtu.be, shorts or live link.</div>)}
                <div className="row" style={{ marginTop: 14 }}>
                  <button className="btn primary" disabled={videoUploading} onClick={publishSummaryVideo}>{videoUploading ? 'Publishing...' : summaryVideos[adminModule] ? 'Update Summary Video' : 'Publish Summary Video'}</button>
                  {summaryVideos[adminModule] && <button className="btn" disabled={videoUploading} onClick={removeSummaryVideo}>Remove Summary Video</button>}
                </div>
              </div>
            </div>
            {bulkPending && <div className="card bulk-upload-card" style={{ marginTop: 16 }}>
              <div className="publish-module-banner">{bulkMode === 'replace' ? 'Bulk Replace Error Grand Tests' : 'Bulk New Grand Test Upload'}<strong>{bulkItems.length} CSV Files</strong><span>{bulkModuleSummary}</span></div>
              <div className="row spread"><h3>Bulk Preview - {bulkReadyCount} Ready, {bulkErrorCount} Error{bulkErrorCount === 1 ? '' : 's'}</h3><span className="count-badge">{bulkItems.reduce((sum, item) => sum + item.data.length, 0)} valid questions</span></div>
              <p className="muted">{bulkMode === 'replace'
                ? 'Files are matched by Module + Set number in the file name. Replace All will replace only the existing Error Grand Tests shown below, with the same Grand Test numbers. No new Grand Tests will be created. Latest Error status is checked again in Supabase before replacing. Remove an error or duplicate file, or correct it and select the files again.'
                : 'Files are sorted by module and file name. Planned Grand Test numbers use the current next numbers; latest numbers are checked again in Supabase before publishing, so existing Grand Tests are not overwritten. Publish All is enabled only when every file is ready. Remove an error or duplicate file, or correct it and select the files again.'}</p>
              {bulkOtherModuleCount > 0 && <div className="warning-box">⚠️ <strong>Other-module files included:</strong> {bulkOtherModuleCount} file{bulkOtherModuleCount === 1 ? '' : 's'} belong to modules other than selected Module {adminModule}. Check the Module column below.<label className="check-label"><input type="checkbox" checked={bulkMismatchConfirm} disabled={bulkBusy} onChange={e => setBulkMismatchConfirm(e.target.checked)} /> Yes, {bulkMode === 'replace' ? 'replace the Grand Test shown for each file in its own module.' : 'publish each file to the module shown in Bulk Preview.'}</label></div>}
              {bulkProgressSection}
              <div className="table-scroll"><table className="bulk-table"><thead><tr><th>#</th><th>Module</th><th>{bulkMode === 'replace' ? 'Replace Grand Test' : 'Planned Grand Test'}</th><th>File</th><th>Questions</th><th>Topics</th><th>Status</th><th>Action</th></tr></thead>
              <tbody>{bulkItems.map((item, index) => {
                const plannedSetNo = bulkPlannedById[item.id]
                const range = plannedSetNo ? practiceRange(plannedSetNo) : null
                return <tr key={item.id} className={item.errors.length ? 'bulk-row-error' : ''}>
                  <td><strong>{index + 1}</strong></td>
                  <td><strong>Module {item.moduleId}</strong><br /><small>{MODULES[item.moduleId - 1]?.name}</small></td>
                  <td>{plannedSetNo ? <><strong>Grand Test {plannedSetNo}</strong><br /><small>Practice Quiz {range[0]}-{range[1]}</small>{bulkMode === 'replace' && <><br /><span className="status-pill deleted">Current: Error</span><br /><small>{item.currentBroken} / 100 questions incorrect</small></>}</> : <strong>Not matched</strong>}</td>
                  <td className="file-name">{item.fileName}<br /><small>{item.csvFormat || 'CSV'}{item.csvModule ? ' • CSV Module ' + item.csvModule : ''}{item.detectedModule ? ' • File Module ' + item.detectedModule : ''}{item.fileSetNo ? ' • File Set ' + item.fileSetNo : ''}{item.csvSetNo ? ' • CSV Set ' + item.csvSetNo : ''}{item.legacyPracticeSetNo ? ' • Legacy Practice SetNo 1-5' : ''}</small>
                    {item.errors.length > 0 && <div className="bulk-file-errors">{item.errors.slice(0, 4).map((err, errorIndex) => <div key={errorIndex}>• {err}</div>)}{item.errors.length > 4 && <div>• +{item.errors.length - 4} more errors</div>}</div>}
                    {item.warnings?.length > 0 && <div className="bulk-file-warnings">{item.warnings.slice(0, 4).map((warn, warningIndex) => <div key={warningIndex}>⚠️ {warn}</div>)}{item.warnings.length > 4 && <div>⚠️ +{item.warnings.length - 4} more warnings</div>}</div>}
                  </td>
                  <td><strong>{item.data.length} / 100</strong></td>
                  <td>{item.topicsCovered}</td>
                  <td><span className={'status-pill ' + (item.errors.length ? 'deleted' : 'active')}>{item.errors.length ? 'Error' : item.warnings?.length ? 'Ready ⚠️' : 'Ready'}</span></td>
                  <td><button className="btn danger-btn small-btn" disabled={bulkBusy} onClick={() => removeBulkItem(item.id)}>Remove</button></td>
                </tr>
              })}</tbody></table></div>
              {bulkErrorCount > 0
                ? <div className="error">{bulkErrorCount} file{bulkErrorCount === 1 ? '' : 's'} must be fixed or removed before {bulkMode === 'replace' ? 'Replace All' : 'Publish All'}. No Grand Tests from this bulk selection have been {bulkMode === 'replace' ? 'replaced' : 'published'} yet.</div>
                : <div className="success">{bulkMode === 'replace'
                  ? 'All ' + bulkItems.length + ' files are ready. Replace All will replace ' + bulkItems.length + ' existing Error Grand Tests with the same numbers and ' + (bulkItems.length * 100) + ' correct questions. No new Grand Tests will be created.'
                  : 'All ' + bulkItems.length + ' files are ready. Publish All will create ' + bulkItems.length + ' separate Grand Tests with ' + (bulkItems.length * 100) + ' questions. Previous Grand Tests remain active.'}</div>}
              <div className="row" style={{ marginTop: 16 }}>
                <button className="btn primary" disabled={bulkBusy || bulkErrorCount > 0 || (bulkOtherModuleCount > 0 && !bulkMismatchConfirm)} onClick={publishBulkPending}>{bulkBusy ? (bulkMode === 'replace' ? 'Replacing...' : 'Publishing...') : bulkMode === 'replace' ? 'Replace All ' + bulkItems.length + ' Error Grand Tests' : 'Publish All ' + bulkItems.length + ' Grand Tests'}</button>
                <button className="btn" disabled={bulkBusy} onClick={() => { setBulkPending(null); setBulkMismatchConfirm(false) }}>Cancel Bulk {bulkMode === 'replace' ? 'Replace' : 'Upload'}</button>
              </div>
            </div>}
            <div className="card" style={{ marginTop: 16 }}>
              <div className="row spread"><h3>🏆 Module {adminModule} Grand Test Sets ({adminQuestionSets.length} / 5+)</h3><span className="count-badge">All modules total: {totalGrandSets} Grand Tests{brokenGrandSets.length ? ' • ' + brokenGrandSets.length + ' Error' : ' • No Error GTs'}</span></div>
              <p className="muted">Every set is separate. Replace or Delete applies only to that set. Uploading a new CSV creates the next Grand Test. Error sets ni <strong>Bulk Replace Error GTs</strong> tho anni modules okesari fix cheyyochu.</p>
              {adminGtPlan.uneven ? <div className="warning-box gt-number-warning">
                <strong>⚠️ Module {adminModule} GT numbers uneven unnayi: GT{adminGtPlan.currentNos.join(', GT')}</strong><br />
                Missing: GT{adminGtPlan.missingNos.join(', GT')}. Fix chesthe {adminGtPlan.moves.map(move => 'GT' + move.from + ' → GT' + move.to + ' (' + (move.fileName || 'Questions CSV') + ')').join(', ')}. Final sequence <strong>GT1-{adminGtPlan.count}</strong>, Practice Quiz 1-{adminGtPlan.count * 5}. Next new upload <strong>Grand Test {adminGtPlan.finalNextNo}</strong>.<br />
                Questions change avvavu. Attempts, unlocks, payments mariyu Upload History kuda correct GT / Practice Quiz numbers ki move avutayi.
                {unevenGtPlans.length > 1 && <><br />Uneven modules: {unevenGtSummary}</>}
                <div className="row" style={{ marginTop: 12 }}>
                  <button className="btn primary" disabled={renumberBusy || bulkBusy || historyBusy} onClick={() => fixGrandTestNumbers(adminModule).catch(() => {})}>{renumberBusy ? 'Fixing GT Numbers...' : '🔢 Fix Module ' + adminModule + ' GT Numbers'}</button>
                  {unevenGtPlans.length > 1 && <button className="btn indigo" disabled={renumberBusy || bulkBusy || historyBusy} onClick={fixAllGrandTestNumbers}>Fix All Uneven Modules ({unevenGtPlans.length})</button>}
                </div>
              </div> : adminQuestionSets.length ? <div className="success" style={{ marginBottom: 14 }}>✅ GT numbers sequence correct: GT1-{adminQuestionSets.length}. Next new upload = Grand Test {adminNextSetNo}.</div> : null}
              {adminQuestionSets.length ? <div className="grid">{adminQuestionSets.map(set => {
                const target = activeUploadFor(adminModule, 'questions', uploadHistory, set.set_no)
                const range = practiceRange(set.set_no)
                const broken = brokenQuestionCount(set.questions)
                return <div className={'card quiz-card color-' + ((set.set_no - 1) % 8 + 1)} key={set.set_no}>
                  <span className="module-no">🏆 100Qs</span><h3>Grand Test {set.set_no}</h3><span className={'status-pill ' + (broken ? 'deleted' : 'active')}>{broken ? 'Error' : 'Active'}</span>
                  <p className="muted">Practice Quiz {range[0]}-{range[1]}<br />{set.file_name || 'Questions CSV'}<br />{set.questions.length} questions{set.updated_at ? ' • ' + formatDateTime(set.updated_at) : ''}</p>
                  {broken > 0 && <div className="broken-set-warning">⚠️ {broken} questions were read incorrectly. Use <strong>Replace This Set</strong> for this one, or <strong>Bulk Replace Error GTs</strong> for all modules. Do not upload it as a new Grand Test.</div>}
                  <div className="history-actions">
                    <label className="btn small-btn file-btn">Replace This Set<input type="file" accept=".csv" onChange={e => { const file = e.target.files[0]; e.target.value = ''; if (file) parseQuestionsFile(file, adminModule, true, set.set_no) }} /></label>
                    <button className="btn danger-btn small-btn" disabled={historyBusy || !target} onClick={() => setDeleteTarget(target)}>Delete This Set</button>
                  </div>
                </div>
              })}</div> : <p className="muted">No Grand Test sets yet. Upload the first 100-question CSV to create Grand Test 1.</p>}
              {adminBrokenCount > 0
                ? <div className="warning-box">Module {adminModule} lo {adminBrokenCount} Error GT{adminBrokenCount === 1 ? '' : 's'} unnayi. Mundhu <strong>Bulk Replace Error GTs</strong> tho fix cheyyi. New GTs tarvatha add cheyyi.</div>
                : adminQuestionSets.length < 5 && <div className="success" style={{ marginTop: 14 }}>Target: Upload {5 - adminQuestionSets.length} more 100-question CSV set{5 - adminQuestionSets.length === 1 ? '' : 's'} for Module {adminModule} to complete 5 Grand Tests. You can then add Grand Tests 6, 7, 8 and more.</div>}
            </div>
            {pending && <div className="card" style={{ marginTop: 16 }}>
              <div className="publish-module-banner">Publishing to <strong>MODULE {pending.moduleId}</strong><span>{MODULES[pending.moduleId - 1]?.name}{pending.type === 'questions' ? (pending.replaceSetNo ? ' • Replace Grand Test ' + pending.replaceSetNo + ' only' : ' • New Grand Test ' + pending.setNo) : ''}</span></div>
              <h3>Preview - Module {pending.moduleId} {pending.type === 'questions' ? (pending.replaceSetNo ? 'Replace Grand Test ' + pending.replaceSetNo : 'New Grand Test ' + pending.setNo) : 'Resources Excel'}</h3>
              <p className="muted">File: {pending.fileName}</p>
              {pending.detectedModule && pending.detectedModule !== pending.moduleId && <div className="warning-box">⚠️ <strong>Wrong module warning:</strong> The file name looks like Module {pending.detectedModule}, but Module {pending.moduleId} is selected.<label className="check-label"><input type="checkbox" checked={pendingMismatchConfirm} onChange={e => setPendingMismatchConfirm(e.target.checked)} /> Yes, this file is correct for Module {pending.moduleId}. Publish it.</label></div>}
              {pending.type === 'questions' && pending.csvFormat && <p><strong>CSV Format:</strong> {pending.csvFormat}</p>}
              {Object.entries(pending.counts).map(([k, v]) => <p key={k}><strong>{k}:</strong> {v}</p>)}
              {pending.type === 'questions' && pending.data.length > 0 && <div className="question-preview-list"><h4>Question Preview - check before publishing</h4>{pending.data.slice(0, 3).map((q, i) => <div className="question-preview" key={i}><strong>{i + 1}. {q.q}</strong>{q.topic && <span>{q.topic}</span>}<ol type="A">{q.options.map((option, optionIndex) => <li className={optionIndex === q.answer ? 'correct-option-preview' : ''} key={optionIndex}>{option}{optionIndex === q.answer ? ' ✓ Correct' : ''}</li>)}</ol></div>)}</div>}
              {pending.warnings?.length > 0 && <div className="warning-box">{pending.warnings.map((w, i) => <div key={i}>⚠️ {w}</div>)}</div>}
              {pending.errors.length > 0 ? <div className="error">{pending.errors.map((e, i) => <div key={i}>{e}</div>)}</div>
                : <div className="success">No errors. Ready to publish. {pending.type === 'questions' ? (pending.replaceSetNo ? 'Only Grand Test ' + pending.replaceSetNo + ' will replace. Other Grand Tests remain active.' : 'Grand Test ' + pending.setNo + ' will be added. Previous Grand Tests remain active and will not be replaced.') : 'Only Module ' + pending.moduleId + ' resources will update.'}</div>}
              <div className="row" style={{ marginTop: 16 }}>
                <button className="btn primary" disabled={pending.errors.length > 0 || (pending.detectedModule && pending.detectedModule !== pending.moduleId && !pendingMismatchConfirm)} onClick={publishPending}>{pending.type === 'questions' ? (pending.replaceSetNo ? 'Replace Grand Test ' + pending.replaceSetNo : 'Publish as Grand Test ' + pending.setNo) : 'Publish Module ' + pending.moduleId}</button>
                <button className="btn" onClick={() => { setPending(null); setPendingMismatchConfirm(false) }}>Cancel</button>
              </div>
            </div>}
          </>)}

          {adminTab === 'Upload History' && uploadHistorySection}

          {adminTab === 'Members' && <div className="card">
            <div className="row spread"><h3>Registered Members ({adminProfiles.length})</h3><button className="btn indigo" onClick={exportMembers}>Export CSV</button></div>
            <input value={memberSearch} onChange={e => setMemberSearch(e.target.value)} placeholder="🔍 Search member by name, email, mobile, department or college" style={{ width: '100%', margin: '12px 0' }} />
            <div className="table-scroll"><table><thead><tr><th>Email</th><th>Name</th><th>Mobile</th><th>Department</th><th>College</th><th>Paid Plan / Unlocks</th><th>Progress</th><th>Attempts</th><th>Action</th></tr></thead>
            <tbody>{adminProfiles.filter(m => { const q = memberSearch.trim().toLowerCase(); return !q || [m.name, m.email, m.mobile, m.dept, m.college].join(' ').toLowerCase().includes(q) }).map(m => {
              const at = adminAttempts.filter(a => a.user_id === m.id).map(a => ({ moduleId: a.module_id, type: a.type, quizNo: a.quiz_no }))
              const pr = adminProgress.find(p => p.user_id === m.id) || {}
              const data = { attempts: at, flashViewed: pr.flash_viewed || {}, resourcesViewed: pr.resources_viewed || [] }
              const prog = Math.round(MODULES.reduce((s, mod) => s + moduleProgress(data, mod.id), 0) / 8)
              const plans = adminUnlocks.filter(u => u.user_id === m.id).map(u => planLabel(u.unlock_key))
              return <tr key={m.id}><td>{m.email}</td><td>{m.name || '-'}</td><td>{m.mobile || '-'}</td><td>{m.dept || '-'}</td><td>{m.college || '-'}</td><td>{plans.length ? plans.join(', ') : 'Free'}</td><td>{prog}%</td><td><strong>{at.length}</strong><br /><small>Practice {at.filter(a => a.type === 'quiz').length} • Grand {at.filter(a => a.type === 'grand').length} • Weak {at.filter(a => a.type === 'weak').length}</small></td><td><button className="btn indigo small-btn" onClick={() => openUnlockManager(m)}>🔓 Manage Access</button></td></tr>
            })}</tbody></table></div>
          </div>}

          {adminTab === 'Feedback' && feedbackSection}
          {adminTab === 'Unlock Access' && unlockAccessSection}
          {adminTab === 'Activities' && (() => {
            const actionOptions = Array.from(new Set(adminActivities.map(a => a.action).filter(Boolean))).sort()
            const q = activitySearch.trim().toLowerCase()
            const filtered = adminActivities.filter(a => (activityActionFilter === 'all' || a.action === activityActionFilter) && (!q || [a.action, a.email, a.details].join(' ').toLowerCase().includes(q)))
            return <div className="card"><h3>Member Activities</h3>
            <div className="admin-form-grid">
              <div><label>Search (email / action / details)</label><input value={activitySearch} onChange={e => setActivitySearch(e.target.value)} placeholder="Example: gmail, Unlocked, Module 2" /></div>
              <div><label>Action Filter</label><select value={activityActionFilter} onChange={e => setActivityActionFilter(e.target.value)}><option value="all">All Actions</option>{actionOptions.map(a => <option key={a} value={a}>{a}</option>)}</select></div>
            </div>
            <p className="muted">Showing {Math.min(filtered.length, 200)} of {filtered.length} matching activities (total loaded {adminActivities.length}).</p>
            {filtered.slice(0, 200).map((a, i) => <p key={i}><strong>{a.action}</strong> - {a.email} - {a.details} <span className="muted">{a.created_at ? new Date(a.created_at).toLocaleString() : ''}</span></p>)}
            {!filtered.length && <p className="muted">No activities match this search.</p>}
          </div>})()}
          {deleteTarget && <div className="modal-bg"><div className="modal delete-modal">
            <button className="close" onClick={() => setDeleteTarget(null)}>x</button>
            <h2>🗑️ Delete Upload?</h2>
            <div className="delete-summary">
              <p><strong>Module:</strong> Module {deleteTarget.module_id} - {MODULES[deleteTarget.module_id - 1]?.name}</p>
              <p><strong>Resource:</strong> {deleteTarget.resource_type === 'questions' ? 'Grand Test ' + historySetNo(deleteTarget) + ' (Practice Quiz ' + practiceRange(historySetNo(deleteTarget))[0] + '-' + practiceRange(historySetNo(deleteTarget))[1] + ')' : deleteTarget.resource_type === 'comics' ? 'Comic Part ' + historySetNo(deleteTarget) : RESOURCE_LABELS[deleteTarget.resource_type]}</p>
              <p><strong>File:</strong> {deleteTarget.file_name}</p>
              <p><strong>Items:</strong> {countsText(deleteTarget)}</p>
            </div>
            <div className="warning-box">{deleteTarget.resource_type === 'questions' ? 'Only Grand Test ' + historySetNo(deleteTarget) + ' will be removed from the learner side. Other Grand Tests will remain active.' : deleteTarget.resource_type === 'comics' ? 'Only Comic Part ' + historySetNo(deleteTarget) + ' will be removed from the learner side. Other comic parts will remain active.' : 'This content will be removed from the learner side immediately.'} It will be saved as <strong>Deleted</strong> in history. If deleted by mistake, restore it from Upload History.</div>
            <div className="row" style={{ marginTop: 18 }}>
              <button className="btn danger-btn" disabled={historyBusy} onClick={() => deleteActiveUpload(deleteTarget)}>{historyBusy ? 'Deleting...' : 'Yes, Delete from Learner Side'}</button>
              <button className="btn" disabled={historyBusy} onClick={() => setDeleteTarget(null)}>Cancel</button>
            </div>
          </div></div>}
        </>)}
      </main>
    </div>)
  }

  const bannerSection = (
        <section className={"banner" + (banner.newYear ? " banner-new-year" : "")} key={bannerIdx} style={{ background: banner.color }} onTouchStart={bannerSwipeStart} onTouchEnd={bannerSwipeEnd} onMouseDown={bannerSwipeStart} onMouseUp={bannerSwipeEnd}>
          <div className="banner-icon">{banner.icon || BANNER_ICONS[bannerIdx]}</div>
          <span className="banner-tag">{banner.tag}</span><h1>{banner.title}</h1>
          <ul className="banner-points">{banner.points.map((p, i) => <li key={i}><span>✓</span>{p}</li>)}</ul>
          {banner.certificate && <div className="sample-certificate cert-portrait" aria-label="Sample NITTT certificate preview" onContextMenu={e => e.preventDefault()} onDragStart={e => e.preventDefault()}>
            <span className="sample-watermark">SAMPLE</span>
            <span className="sample-ribbon">SAMPLE PREVIEW</span>
            <div className="cert-no-row"><span>No: SAMPLE/2027/NITTT-0001</span><span className="cert-qr">▦<small>SAMPLE</small></span></div>
            <div className="cert-top-row">
              <span className="cert-mooc">MOOCs</span>
              <span className="sample-emblem">🎓</span>
              <span className="sample-photo">{member?.avatar ? <img src={member.avatar} alt="" draggable="false" referrerPolicy="no-referrer" /> : <><span>👤</span><small>PHOTO</small></>}</span>
            </div>
            <div className="cert-hindi-head">अखिल भारतीय तकनीकी शिक्षा परिषद</div>
            <div className="cert-blue-ribbon">प्रमाणपत्र</div>
            <p className="cert-line">प्रमाणित किया जाता है कि</p>
            <div className="cert-name-hindi">{member?.name || 'Your Name Here'}</div>
            <p className="cert-line">एनआईटीटीटी पंजीकरण क्रमांक: <strong>{member?.nitttId || 'XXXXXXXXXX'}</strong></p>
            <p className="cert-line cert-red">ने राष्ट्रीय तकनीकी शिक्षक प्रशिक्षण पहल के अंतर्गत</p>
            <div className="cert-module-list hindi">{['मॉड्यूल 1 : तकनीकी शिक्षा की ओर अभिविन्यास एवं पाठ्यचर्या पहलू','मॉड्यूल 2 : व्यावसायिक नैतिकता एवं स्थिरता','मॉड्यूल 3 : संचार कौशल, माध्यम एवं ज्ञान प्रसार','मॉड्यूल 4 : अनुदेशात्मक योजना एवं वितरण','मॉड्यूल 5 : प्रौद्योगिकी सक्षम अधिगम एवं आजीवन स्व-अधिगम','मॉड्यूल 6 : विद्यार्थी मूल्यांकन एवं आकलन','मॉड्यूल 7 : रचनात्मक समस्या समाधान, नवाचार एवं सार्थक अनुसंधान एवं विकास','मॉड्यूल 8 : संस्थागत प्रबंधन एवं प्रशासनिक प्रक्रियाएँ'].map((m, i) => <span key={i}>{m}</span>)}</div>
            <p className="cert-line cert-red">को सफलतापूर्वक पूर्ण किया।</p>
            <div className="cert-english-head">All India Council for Technical Education (AICTE)</div>
            <div className="cert-blue-ribbon">Certificate</div>
            <p className="cert-line">This is to certify that</p>
            <div className="cert-name-english">{member?.name || 'Your Name Here'}</div>
            <p className="cert-line">NITTT Registration No: <strong>{member?.nitttId || 'XXXXXXXXXX'}</strong></p>
            <p className="cert-line"><strong>has successfully completed</strong></p>
            <div className="cert-module-list">{MODULES.map(mod => <span key={mod.id}>Module {mod.id} : {mod.name}</span>)}</div>
            <p className="cert-line">of</p>
            <div className="cert-nittt-head">National Initiative for Technical Teachers Training</div>
            <div className="cert-directors">
              {[['Director','NITTTR, Bhopal'],['Director','NITTTR, Chandigarh'],['Member Secretary','AICTE'],['Director','NITTTR, Chennai'],['Director','NITTTR, Kolkata']].map(([role, place], i) => <div key={i}><span className="cert-mini-emblem">🎓</span><strong>{role}</strong><small>{place}</small></div>)}
            </div>
            <div className="cert-date">FEBRUARY 2027</div>
            <small>Sample preview only. Official certificate is issued by NITTT.{member && !member.nitttId ? ' Add your NITTT Registration ID in My Profile to see it here.' : ''}</small>
          </div>}
          {banner.schedule && <div className="table-scroll"><table><thead><tr><th>Day</th><th>Shift</th><th>Module</th><th>Module Name</th></tr></thead><tbody>{SCHEDULE.map((r, i) => <tr key={i}><td>{r[0]}</td><td>{r[1]}</td><td>{r[2]}</td><td>{r[3]}</td></tr>)}</tbody></table></div>}
          {banner.link && <p><a href={banner.link.href} target="_blank" rel="noreferrer">{banner.link.label}</a></p>}
          {banner.cta && (member ? <button className="btn primary" onClick={() => openModule(focusModule)}>Continue Learning →</button> : <button className="btn primary" onClick={() => setAuthOpen(true)}>Continue with Google</button>)}
          <button type="button" className="banner-arrow banner-arrow-left" onClick={() => goBanner(-1)} aria-label="Previous banner">{'<'}</button>
          <button type="button" className="banner-arrow banner-arrow-right" onClick={() => goBanner(1)} aria-label="Next banner">{'>'}</button>
          <div className="banner-nav">
            {liveBanners.map((_, i) => <button key={i} className={'dot' + (i === bannerIdx ? ' active' : '')} onClick={() => setBannerIdx(i)} aria-label={'Banner ' + (i + 1)} />)}
            <span>{(bannerIdx % liveBanners.length) + 1} / {liveBanners.length}</span>
          </div>
        </section>
  )

  return (<div>{musicButton}
    {newYearActive && view !== 'quiz' && <NewYearFlowers />}
    <header className="header">
      <button className="logo" onClick={() => setView(member ? 'dashboard' : 'home')}><strong>Pro-NITTT</strong><span>FOR TECHNICAL FACULTY - 8 MODULES</span><small className="logo-tagline">LEARN. REVISE. SUCCEED.</small></button>
      <div className={"header-actions" + (member ? " learner-header-actions" : "")}>
        {authLoading ? <span>Loading...</span> : member ? (<>
          <button className="btn ghost" onClick={() => setView('dashboard')}>Dashboard</button>
          <button className="btn ghost" onClick={() => openFeedback()} aria-label="Give feedback">💬 Feedback</button>
          <button className="btn ghost" onClick={() => setView('profile')}>My Profile</button>
          <button className="btn primary" onClick={logout}>Logout</button>
        </>) : <button className="btn primary" onClick={() => setAuthOpen(true)}>Continue with Google</button>}
      </div>
    </header>

    <main className="wrap">
      {message && view !== 'home' && <div className="success" style={{ marginBottom: 16 }}>{message}</div>}
      {error && view !== 'home' && view !== 'profile' && !isAdminRoute && <div className="error" style={{ marginBottom: 16 }}>{error}</div>}

      {(view === 'home' || !member) && view !== 'quiz' && (<>
        {launchOfferStrip}
        {!member && <div className="scrolling-banner" aria-label="Grand Test practice message"><div className="scrolling-track"><span>{announcementActive ? '📢 ' + siteSettings.announcement.title + ' • ' : ''}{newYearActive ? '🌸 HAPPY NEW YEAR 2027 🌸 • ' : ''}{liveOffer.enabled ? '🔥 ' + liveOffer.label + ': Module ' + money(livePrices.module.offer) + ' • All 8 Modules ' + money(livePrices.all.offer) : '👑 Lifetime Packs: Module ' + money(livePrices.module.offer) + ' • All 8 Modules ' + money(livePrices.all.offer)} &nbsp;•&nbsp; 🏆 By practicing 5+ Grand Tests, build 100% Pass Confidence! &nbsp;•&nbsp; 🎯 Weak topics repeat until you master them &nbsp;•&nbsp; 📝 Start Practice Quiz 1 FREE in every module &nbsp;•&nbsp;</span><span>{announcementActive ? '📢 ' + siteSettings.announcement.title + ' • ' : ''}{newYearActive ? '🌸 HAPPY NEW YEAR 2027 🌸 • ' : ''}{liveOffer.enabled ? '🔥 ' + liveOffer.label + ': Module ' + money(livePrices.module.offer) + ' • All 8 Modules ' + money(livePrices.all.offer) : '👑 Lifetime Packs: Module ' + money(livePrices.module.offer) + ' • All 8 Modules ' + money(livePrices.all.offer)} &nbsp;•&nbsp; 🏆 By practicing 5+ Grand Tests, build 100% Pass Confidence! &nbsp;•&nbsp; 🎯 Weak topics repeat until you master them &nbsp;•&nbsp; 📝 Start Practice Quiz 1 FREE in every module &nbsp;•&nbsp;</span></div></div>}
        {bannerSection}
        {!member && <div className="home-cta-row"><button className="btn primary" style={{ fontSize: 18, padding: '14px 30px' }} onClick={() => setAuthOpen(true)}>Continue with Google</button>{!appInstalled && <button className="btn install-app-btn" onClick={installApp}>📱 Install App</button>}</div>}
        <section className="feature-strip">
          <div className="feature-card color-2"><span>🌳</span><h3>See the Full Picture</h3><p>Tree MindMaps open branch by branch.</p></div>
          <div className="feature-card color-4"><span>🃏</span><h3>Revise in Minutes</h3><p>Colourful FlashCards and CheatSheets.</p></div>
          <div className="feature-card color-5"><span>🎞️</span><h3>Watch and Learn</h3><p>Auto-play PPT slideshow with 1/20 counter.</p></div>
          <div className="feature-card color-3"><span>🏆</span><h3>Practice and Win</h3><p>20Qs quizzes and 100Qs Grand Tests.</p></div>
          <div className="feature-card color-6"><span>🎧</span><h3>Listen on the Go</h3><p>30-minute module podcasts with resume and speed control.</p></div>
        </section>
        {leaderboardSection}
        {pricingSection}
        <h2 className="section-title">All 8 NITTT Modules</h2>
        <p className="muted">MindMaps, FlashCards, CheatSheets, Summaries, PPTs, Podcasts, Comic Stories, Practice Quizzes and Grand Tests for every module.</p>
        <div className="grid">{MODULES.map(mod => <div className={'card module-card color-' + mod.id} key={mod.id}><div className="module-icon">{MODULE_ICONS[mod.id - 1]}</div><span className="module-no">Module {mod.id}</span><h3>{mod.name}</h3><div className="topic-chips">{mod.topics.slice(0, 3).map(t => <span key={t}>{t}</span>)}</div><button className="btn indigo" onClick={() => openModule(mod)}>Open Module →</button></div>)}</div>
        <section className="seo-section" aria-label="NITTT previous papers, old papers and mock tests">
          <span className="banner-tag">NITTT EXAM PREPARATION</span>
          <h2>NITTT Previous Papers Practice, Old Papers Pattern & Mock Tests for All 8 Modules</h2>
          <p>Pro-NITTT helps Technical Teachers prepare for the AICTE NITTT 8 Modules with module-wise NITTT mock tests, previous papers and old papers pattern MCQs, previous year question practice, 20Qs Practice Quizzes and 5+ 100Qs Grand Tests per module.</p>
          <div className="grid seo-grid">
            <article className="card seo-card"><span>📄</span><h3>NITTT Previous Papers & Old Papers Practice</h3><p>Practice previous-paper style and old-paper pattern questions module-wise, understand repeated concepts and revise important topics with explanations.</p></article>
            <article className="card seo-card"><span>📝</span><h3>NITTT Mock Tests for 8 Modules</h3><p>Attempt Module 1 to Module 8 mock tests in the NTA exam pattern: 100 MCQs, four options and full-module coverage in every Grand Test.</p></article>
            <article className="card seo-card"><span>🏆</span><h3>5+ Grand Tests Per Module</h3><p>Every 100Qs Grand Test also gives five 20Qs Practice Quizzes, so you can learn in small steps and then test full-module readiness.</p></article>
            <article className="card seo-card"><span>⚡</span><h3>Instant Review with Explanations</h3><p>Practice Quiz answers show Correct or Wrong instantly with the correct answer and explanation. After every test, review All, Wrong, Correct and Unattempted questions separately.</p></article>
            <article className="card seo-card"><span>🎯</span><h3>Weak Topic Revision</h3><p>Wrong answers and weak topics return for focused practice with MindMaps, FlashCards, CheatSheets, Summaries, PPTs, podcasts and comic stories.</p></article>
          </div>
          <div className="seo-module-links">
            {MODULES.map(mod => <button key={mod.id} onClick={() => openModule(mod)}>Module {mod.id} Mock Test & Previous Papers Practice</button>)}
          </div>
          <div className="seo-faq">
            <details><summary>Where can I practice NITTT previous papers and old papers questions?</summary><p>Pro-NITTT gives module-wise previous papers and old papers pattern MCQ practice through Practice Quizzes and 100Qs Grand Tests for all 8 NITTT modules.</p></details>
            <details><summary>How many NITTT mock tests are available?</summary><p>Each module is designed for 5+ Grand Tests. Every Grand Test has 100 MCQs and also creates five 20Qs Practice Quizzes.</p></details>
            <details><summary>Which NITTT modules are covered?</summary><p>Module 1 Orientation towards Technical Education, Module 2 Professional Ethics and Sustainability, Module 3 Communication Skills, Module 4 Instructional Planning and Delivery, Module 5 Technology Enabled Learning, Module 6 Student Assessment and Evaluation, Module 7 Creative Problem Solving and Research, and Module 8 Institutional Management.</p></details>
            <details><summary>Is Pro-NITTT an official AICTE or NTA website?</summary><p>No. Pro-NITTT is an independent study companion for Technical Teachers and is not affiliated with AICTE, NITTT, NITTTR, NTA or the Ministry of Education.</p></details>
          </div>
        </section>
      </>)}

      {member && view === 'dashboard' && (<>
        <section className="dashboard-hero"><div><span className="banner-tag">MY LEARNING JOURNEY</span><h1>Welcome{member.name ? ', ' + member.name : ''}! 👋</h1><p>{member.email} - Keep learning, keep shining!</p></div><div className="hero-badge">{overall}%<span>Overall</span></div></section>
        {bannerSection}
        <section className="today-plan"><div><span className="banner-tag">TODAY'S 10-MINUTE PLAN</span><h2>Start with Module {focusModule.id} 🚀</h2><p>Small steps daily. Big confidence in the final exam.</p></div><div className="today-actions"><button className="btn indigo" onClick={() => openModuleTab(focusModule, 'MindMap')}>🌳 MindMap</button><button className="btn primary" onClick={() => openModuleTab(focusModule, 'FlashCards')}>🃏 FlashCards</button><button className="btn" onClick={() => openModuleTab(focusModule, 'Comics')}>💬 Comics</button><button className="btn" onClick={() => openModuleTab(focusModule, 'Podcast')}>🎧 Podcast</button><button className="btn" onClick={() => requestQuiz(focusModule, 1)}>📝 Free Quiz</button></div></section>
        {launchOfferStrip}
        {weakTopicsSection}
        {(!member.dept || !member.college) && <div className="card" style={{ marginBottom: 16 }}><h3>Complete your profile</h3><p className="muted">Add your department, college and mobile number (optional).</p><button className="btn indigo" onClick={() => setView('profile')}>Complete Profile</button></div>}
        <div className="grid">
          <div className="card stat-card stat-1"><span>🎯</span><h3>Overall Learning</h3><p>{overall}%</p><div className="progress"><div style={{ width: overall + '%' }} /></div></div>
          <div className="card stat-card stat-2"><span>📝</span><h3>Quiz Attempts</h3><p>{attempts.length}</p><small>Practice {attempts.filter(a => a.type === 'quiz').length} • Grand {attempts.filter(a => a.type === 'grand').length} • Weak {attempts.filter(a => a.type === 'weak').length}</small></div>
          <div className="card stat-card stat-3"><span>🃏</span><h3>FlashCards Viewed</h3><p>{Object.values(flashViewed).reduce((s, v) => s + v, 0)}</p><small>Quick revision power</small></div>
          <div className="card stat-card stat-4"><span>📚</span><h3>Resources Viewed</h3><p>{resourcesViewed.length}</p><small>MindMaps, PPTs and more</small></div>
          <div className="card stat-card stat-3"><span>🏆</span><h3>Grand Tests</h3><p>{grandAttemptCount} / 5+</p><small>Different Grand Tests attempted • Practice 5+ per module</small></div>
          <div className="card stat-card stat-1"><span>🎯</span><h3>Topic Mastery</h3><p>{topicMastery}%</p><small>{masteredTopics.length} mastered • {weakTopics.length} weak topics</small></div>
        </div>
        <h2 className="section-title">My Modules</h2>
        <div className="grid">{MODULES.map(mod => <div className={'card module-card color-' + mod.id} key={mod.id}><div className="module-icon">{MODULE_ICONS[mod.id - 1]}</div><span className="module-no">Module {mod.id}</span><h3>{mod.name}</h3><div className="progress"><div style={{ width: moduleProgress(member, mod.id) + '%' }} /></div><p className="muted">{moduleProgress(member, mod.id)}% completed</p><button className="btn indigo" onClick={() => openModule(mod)}>Continue Learning →</button></div>)}</div>
        <h2 className="section-title">Recent Attempts</h2>
        <div className="card">{!attempts.length && <p className="muted" style={{ margin: 0 }}>No attempts yet. Start with the free Practice Quiz 1 in any module.</p>}{attempts.slice(0, 10).map((a, i) => <p key={i}><strong>{a.moduleId ? 'Module ' + a.moduleId : 'All Modules'}</strong> - {a.type === 'grand' ? 'Grand Test ' + (a.setNo || a.quizNo || 1) : a.type === 'weak' ? 'Weak Topic Practice' : 'Practice Quiz ' + a.quizNo} - {a.score}/{a.total}{a.durationSeconds != null && <> • Time {formatTime(a.durationSeconds)}</>}{Number(a.extraSeconds || 0) > 0 && <span className="extra-time-inline"> • Extra Time Taken +{formatTime(a.extraSeconds)}</span>}</p>)}</div>
      </>)}

      {member && view === 'module' && (<>
        <button className="btn" onClick={() => setView('dashboard')}>← Back to Dashboard</button>
        <section className={'module-hero color-' + selectedModule.id}><div className="module-hero-icon">{MODULE_ICONS[selectedModule.id - 1]}</div><div><span className="banner-tag">MODULE {selectedModule.id}</span><h1>{selectedModule.name}</h1><div className="progress light"><div style={{ width: moduleProgress(member, selectedModule.id) + '%' }} /></div><p>{moduleProgress(member, selectedModule.id)}% completed - You are doing great!</p></div></section>
        {hasPack(selectedModule.id) ? <div className="pack-active">✅ Lifetime Pack Active for Module {selectedModule.id} • All Comic Parts + all current/future Grand Tests • Unlimited attempts</div>
          : <div className="pack-offer launch-offer-main"><div><strong>🔥 {liveOffer.label}: Unlock full Module {selectedModule.id} <s>{money(livePrices.module.mrp)}</s> {money(livePrices.module.offer)}/-</strong><span>Save {money(Math.max(0, livePrices.module.mrp - livePrices.module.offer))} • All 8 Modules <s>{money(livePrices.all.mrp)}</s> {money(livePrices.all.offer)}, save {money(Math.max(0, livePrices.all.mrp - livePrices.all.offer))} • Lifetime validity • Unlimited attempts</span></div><div className="row"><button className="btn primary" onClick={() => requestPack(selectedModule.id)}>Module Pack {money(livePrices.module.offer)}</button><button className="btn indigo" onClick={() => requestPack(0)}>All 8 Modules {money(livePrices.all.offer)}</button></div></div>}
        {selectedWeakTopics.length > 0 && <div className="module-weak"><div><strong>🎯 Weak topics in this module:</strong><span>{selectedWeakTopics.slice(0, 4).map(x => x.topic + ' (' + x.accuracy + '%)').join(' • ')}</span></div><button className="btn primary" onClick={() => startWeakPractice(selectedModule.id, '')}>Practice Weak Topics</button></div>}
        <div className="tabs resource-tabs">{['MindMap', 'FlashCards', 'CheatSheets', 'Summary', 'PPTs', 'Podcast', 'Summary Video', 'Comics', 'Practice Quizzes', 'Grand Test'].map((t, i) => <button key={t} className={'tab tab-color-' + (i + 1) + (activeTab === t ? ' active' : '')} onClick={() => chooseTab(t)}>{TAB_LABELS[t]}</button>)}</div>

        {activeTab === 'MindMap' && <div className="card mindmap">
          <div className="resource-head"><div><h2>🌳 MindMap Tree</h2><p>Tap <strong>+</strong> to open each branch. Tap again to close.</p></div><div className="row"><button className="btn indigo" onClick={() => { const next = {}; mindTree.forEach(x => { next[x.branch] = true }); setOpenBranches(next) }}>Expand All</button><button className="btn" onClick={() => { const next = {}; mindTree.forEach(x => { next[x.branch] = false }); setOpenBranches(next); setOpenSubs({}) }}>Collapse All</button></div></div>
          <div className="mind-root"><span>{MODULE_ICONS[selectedModule.id - 1]}</span><div><small>MODULE {selectedModule.id}</small><strong>{selectedModule.name}</strong></div></div>
          <div className="mind-tree">{mindTree.map((item, bi) => {
            const branchOpen = openBranches[item.branch] ?? bi === 0
            return <div className={'tree-branch color-' + ((bi % 8) + 1)} key={item.branch}>
              <button className="tree-branch-btn" onClick={() => setOpenBranches(prev => ({ ...prev, [item.branch]: !branchOpen }))}><span className="tree-plus">{branchOpen ? '−' : '+'}</span><strong>{item.branch}</strong><small>{item.subs.length} sub-branches</small></button>
              {branchOpen && <div className="tree-subs">{item.subs.map((subItem, si) => {
                const subKey = item.branch + '::' + subItem.sub
                const subOpen = Boolean(openSubs[subKey])
                return <div className="tree-sub" key={subKey}>
                  <button className="tree-sub-btn" onClick={() => setOpenSubs(prev => ({ ...prev, [subKey]: !subOpen }))}><span className="tree-plus small">{subOpen ? '−' : '+'}</span><strong>{subItem.sub}</strong></button>
                  {subOpen && <div className="tree-points">{subItem.points.length ? subItem.points.map((point, pi) => <p key={pi}>💡 {point}</p>) : <p>💡 Remember the key idea of {subItem.sub}.</p>}</div>}
                </div>
              })}</div>}
            </div>
          })}</div>
        </div>}

        {activeTab === 'FlashCards' && card && (<div className="flash-wrap">
          <div className="resource-head"><div><h2>🃏 FlashCards</h2><p>Tap the card to flip and reveal the answer.</p></div><div className="row"><span className="count-badge">{flashIdx + 1} / {flashcards.length}</span><button className="btn primary small-btn" onClick={() => toggleImmersive('flash')}>⛶ Full Screen</button></div></div>
          <div className="progress"><div style={{ width: ((flashIdx + 1) / flashcards.length * 100) + '%' }} /></div>
          <div ref={flashStageRef} className={'immersive-stage' + (immersiveKind === 'flash' && immersiveExpanded ? ' immersive-expanded' : '')} onTouchStart={onStageTouchStart} onTouchEnd={e => onStageTouchEnd('flash', e)}>
          <div key={flashIdx + '-' + flipped} className={'flash color-' + ((flashIdx % 8) + 1) + (flipped ? ' flipped' : '')} onClick={() => {
            if (Date.now() - stageSwipeAtRef.current < 400) return
            if (!flipped) { const next = { ...flashViewed, [selectedModule.id]: Math.max(flashViewed[selectedModule.id] || 0, flashIdx + 1) }; setFlashViewed(next); saveProgress(next, resourcesViewed) }
            setFlipped(!flipped)
          }}>
            <span className="flash-topic">{card.topic || 'Module ' + selectedModule.id}</span>
            <small>{flipped ? '✅ ANSWER' : '❓ QUESTION'}</small>
            <h2>{flipped ? card.back : card.front}</h2>
            <p>{flipped ? (card.example ? 'Example: ' + card.example : 'Great! Tap again to see the question.') : 'Tap card to flip ✨'}</p>
          </div>
          {immersiveKind === 'flash' && <>
            <button className="comic-fs-arrow left" aria-label="Previous flashcard" onClick={e => { e.stopPropagation(); moveFlash(-1) }}>‹</button>
            <button className="comic-fs-arrow right" aria-label="Next flashcard" onClick={e => { e.stopPropagation(); moveFlash(1) }}>›</button>
            <div className="comic-fs-top show"><button className="comic-fs-exit" onClick={e => { e.stopPropagation(); toggleImmersive('flash') }}>✕ Exit Full Screen</button></div>
            <div className="comic-fs-page show">{flashIdx + 1} / {flashcards.length}</div>
          </>}
          </div>
          <div className="row spread" style={{ marginTop: 14 }}>
            <button className="btn" onClick={() => moveFlash(-1)}>← Previous</button>
            <button className="btn indigo" onClick={() => moveFlash(1)}>Next FlashCard →</button>
          </div>
        </div>)}

        {activeTab === 'CheatSheets' && <div>
          <div className="resource-head"><div><h2>⚡ CheatSheet</h2><p>One-line power points for last-minute revision.</p></div><span className="count-badge">Module {selectedModule.id}</span></div>
          <div className="grid cheat-grid">{(modResources.cheatsheet?.length ? modResources.cheatsheet : selectedModule.topics.map(t => ({ topic: 'Exam Focus', keyword: t, point: 'Remember definition, purpose, application and one example.', tip: 'Revise with one MCQ' }))).map((r, i) => <div className={'cheat-card color-' + ((i % 8) + 1)} key={i}><span>{r.topic || 'Key Point'}</span><h3>{r.keyword}</h3><p>{r.point}</p>{r.tip && <small>🎯 {r.tip}</small>}</div>)}</div>
        </div>}
        {activeTab === 'Summary' && <div>
          <div className="resource-head"><div><h2>📘 Summary</h2><p>Read section by section and lock the concepts.</p></div><span className="count-badge">Module {selectedModule.id}</span></div>
          <div className="summary-list">{(modResources.summary?.length ? [...modResources.summary].sort((a, b) => (a.sectionNo || 0) - (b.sectionNo || 0)) : selectedModule.topics.map((t, i) => ({ sectionNo: i + 1, heading: t, text: 'Understand the meaning, purpose and classroom application of ' + t + ' in Module ' + selectedModule.id + '.', keyPoints: 'Definition • Purpose • Application • Example' }))).map((r, i) => <section className={'summary-card color-' + ((i % 8) + 1)} key={i}><div className="summary-no">{i + 1}</div><div><h3>{r.heading}</h3><p>{r.text}</p>{r.keyPoints && <div className="key-points">🔑 <strong>Key points:</strong> {r.keyPoints}</div>}</div></section>)}</div>
        </div>}
        {activeTab === 'PPTs' && slide && <div className="slideshow-wrap">
          <div className="resource-head"><div><h2>🎞️ PPT Slideshow</h2><p>Auto-play is ON. Each slide stays for 6 seconds.</p></div><div className="row"><span className={'play-status' + (slidePlaying ? ' playing' : '')}>{slidePlaying ? '▶ Playing' : '⏸ Paused'}</span><button className="btn primary small-btn" onClick={() => toggleImmersive('slide')}>⛶ Full Screen</button></div></div>
          <div className="slide-progress"><div style={{ width: ((slideIdx + 1) / slides.length * 100) + '%' }} /></div>
          <div ref={slideStageRef} className={'immersive-stage' + (immersiveKind === 'slide' && immersiveExpanded ? ' immersive-expanded' : '')} onTouchStart={onStageTouchStart} onTouchEnd={e => onStageTouchEnd('slide', e)}>
          <section key={slideIdx} className={'slide-stage color-' + ((slideIdx % 8) + 1)} onClick={() => { if (!immersiveKind && Date.now() - stageSwipeAtRef.current > 400) toggleImmersive('slide') }}>
            <span className="slide-count">{slideIdx + 1} / {slides.length}</span>
            <small>{slide.deck || 'Module ' + selectedModule.id + ' - ' + selectedModule.name}</small>
            <h2>{slide.title}</h2>
            <ul>{(slide.bullets || []).map((b, j) => <li key={j}><span>✓</span>{b}</li>)}</ul>
            {slide.examPoint && <div className="exam-point">🎯 <strong>Exam point:</strong> {slide.examPoint}</div>}
          </section>
          {immersiveKind === 'slide' && <>
            <button className="comic-fs-arrow left" aria-label="Previous slide" disabled={slideIdx <= 0} onClick={e => { e.stopPropagation(); moveSlide(-1) }}>‹</button>
            <button className="comic-fs-arrow right" aria-label="Next slide" disabled={slideIdx >= slides.length - 1} onClick={e => { e.stopPropagation(); moveSlide(1) }}>›</button>
            <div className="comic-fs-top show"><button className="comic-fs-exit" onClick={e => { e.stopPropagation(); toggleImmersive('slide') }}>✕ Exit Full Screen</button></div>
            <div className="comic-fs-page show">{slideIdx + 1} / {slides.length}</div>
            <button className="immersive-play" onClick={e => { e.stopPropagation(); if (slideIdx >= slides.length - 1 && !slidePlaying) { setSlideIdx(0); setSlidePlaying(true) } else setSlidePlaying(p => !p) }}>{slideIdx >= slides.length - 1 && !slidePlaying ? '↻ Replay' : slidePlaying ? '⏸ Pause' : '▶ Play'}</button>
          </>}
          </div>
          <div className="slide-controls">
            <button className="btn" disabled={slideIdx === 0} onClick={() => { setSlidePlaying(false); setSlideIdx(i => Math.max(0, i - 1)) }}>← Previous</button>
            {slideIdx >= slides.length - 1 && !slidePlaying ? <button className="btn primary" onClick={() => { setSlideIdx(0); setSlidePlaying(true) }}>↻ Replay Slideshow</button>
              : <button className="btn primary" onClick={() => setSlidePlaying(p => !p)}>{slidePlaying ? '⏸ Pause' : '▶ Play'}</button>}
            <button className="btn indigo" disabled={slideIdx >= slides.length - 1} onClick={() => { setSlidePlaying(false); setSlideIdx(i => Math.min(slides.length - 1, i + 1)) }}>Next →</button>
          </div>
          <div className="slide-dots">{slides.map((_, i) => <button key={i} aria-label={'Go to slide ' + (i + 1)} className={i === slideIdx ? 'active' : ''} onClick={() => { setSlidePlaying(false); setSlideIdx(i) }} />)}</div>
        </div>}

        {activeTab === 'Podcast' && <div className="podcast-wrap">
          <div className="resource-head"><div><h2>🎧 Module Podcast</h2><p>Listen to important points on the go. Resume and speed control are available.</p></div><span className="count-badge">{selectedPodcast ? formatTime(selectedPodcast.duration_seconds) : 'Coming Soon'}</span></div>
          {selectedPodcast ? <section className={'podcast-player color-' + selectedModule.id}>
            <div className="podcast-cover">🎧</div>
            <div className="podcast-main">
              <span className="module-no">MODULE {selectedModule.id} PODCAST</span>
              <h2>{selectedPodcast.title}</h2>
              <p>{selectedPodcast.description || 'All important points of this module explained for easy listening.'}</p>
              <div className="podcast-meta"><span>⏱️ {formatTime(podcastDur || selectedPodcast.duration_seconds)}</span><span>{canFullPodcast ? '✅ Full podcast unlocked' : '🎁 First 10 minutes free preview'}</span></div>
              <audio ref={audioRef} className="podcast-audio" controls controlsList="nodownload noplaybackrate" disablePictureInPicture draggable={false} preload="metadata" src={selectedPodcast.audio_url} onContextMenu={e => e.preventDefault()} onLoadedMetadata={onPodcastLoaded} onTimeUpdate={onPodcastTime} onSeeking={onPodcastTime} onEnded={() => save(podcastPositionKey(selectedModule.id), 0)} />
              <div className="progress"><div style={{ width: (podcastPreviewLimit ? Math.min(100, podcastPos / podcastPreviewLimit * 100) : 0) + '%' }} /></div>
              <p className="muted">{formatTime(podcastPos)} / {formatTime(podcastPreviewLimit)}{canFullPodcast ? '' : ' free preview'}</p>
              <div className="row podcast-speeds"><strong>Speed:</strong>{[0.75, 1, 1.25, 1.5, 2].map(rate => <button key={rate} className={'btn speed-btn' + (podcastRate === rate ? ' primary' : '')} onClick={() => changePodcastRate(rate)}>{rate}x</button>)}<button className="btn" onClick={restartPodcast}>↻ Restart</button></div>
              {!canFullPodcast && <div className="pack-offer" style={{ marginBottom: 0 }}><div><strong>👑 Listen to the full podcast</strong><span>🔥 {liveOffer.label}: Module Pack <s>{money(livePrices.module.mrp)}</s> {money(livePrices.module.offer)} or All 8 Modules <s>{money(livePrices.all.mrp)}</s> {money(livePrices.all.offer)}, lifetime validity</span></div><div className="row"><button className="btn primary" onClick={() => requestPack(selectedModule.id)}>Module Pack</button><button className="btn indigo" onClick={() => requestPack(0)}>All 8 Modules</button></div></div>}
            </div>
          </section> : <div className="card mastery-card"><span>🎙️</span><div><h3>Podcast coming soon</h3><p>Module {selectedModule.id} podcast is being prepared. Meanwhile revise with FlashCards and CheatSheets.</p></div><button className="btn primary" onClick={() => chooseTab('FlashCards')}>Open FlashCards</button></div>}
        </div>}

        {activeTab === 'Summary Video' && <div className="video-wrap">
          <div className="resource-head"><div><h2>🎬 Summary Video</h2><p>Watch the full module summary in one video. Pause, note exam points and revise.</p></div><span className="count-badge">{selectedSummaryVideo ? '▶ Watch Now' : 'Coming Soon'}</span></div>
          {summaryVideosError && <div className="error">{summaryVideosError}</div>}
          {selectedSummaryVideo && youtubeEmbedUrl(selectedSummaryVideo.video_id || selectedSummaryVideo.youtube_url) ? <section className={'video-player color-' + selectedModule.id}>
            <span className="module-no">MODULE {selectedModule.id} SUMMARY VIDEO</span>
            <h2>{selectedSummaryVideo.title || summaryVideoAutoMeta(selectedModule.id).title}</h2>
            <p>{selectedSummaryVideo.description || summaryVideoAutoMeta(selectedModule.id).description}</p>
            <div className="video-embed-wrap"><iframe src={youtubeEmbedUrl(selectedSummaryVideo.video_id || selectedSummaryVideo.youtube_url)} title={'Module ' + selectedModule.id + ' Summary Video'} loading="lazy" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowFullScreen referrerPolicy="strict-origin-when-cross-origin" /></div>
            <div className="podcast-meta" style={{ marginTop: 14 }}><span>🎁 Free for all learners</span><span>⏸️ Pause and note exam points</span><span>🏆 Then attempt a Grand Test</span></div>
          </section> : <div className="card mastery-card"><span>🎬</span><div><h3>Summary Video coming soon</h3><p>Module {selectedModule.id} summary video is being prepared. Meanwhile revise with the Summary and FlashCards.</p></div><button className="btn primary" onClick={() => chooseTab('Summary')}>Open Summary</button></div>}
        </div>}

        {activeTab === 'Comics' && <div className="comic-wrap">
          <div className="resource-head"><div><h2>💬 Comic Stories</h2><p>Learn full chapters page by page in colourful comic style. {'Part 1 is free. Part 2 onwards opens with the Lifetime Pack.'}</p></div><span className="count-badge">{selectedComics.length ? selectedComics.length + ' Part' + (selectedComics.length === 1 ? '' : 's') : 'Coming Soon'}</span></div>
          {comicsError && <div className="error">{comicsError}</div>}
          {selectedComics.length ? <>
            <div className="comic-part-tabs">{selectedComics.map((part, index) => {
              const locked = Number(part.part_no) > 1 && !canFullComics
              const activeIndex = Math.min(comicIdx, selectedComics.length - 1)
              return <button key={part.part_no} className={'comic-part-btn' + (index === activeIndex ? ' active' : '') + (locked ? ' locked' : '')} onClick={() => openComicIndex(index)}><span>{locked ? '🔒' : '💬'}</span><strong>Part {part.part_no}</strong><small>{locked ? 'Lifetime Pack' : Number(part.part_no) === 1 ? 'Free' : 'Unlocked'}</small></button>
            })}</div>
            {selectedComic && <section ref={comicReaderRef} className={'comic-reader color-' + selectedModule.id + (comicExpanded ? ' comic-reader-expanded' : '') + (comicFullscreen ? ' comic-reader-fullscreen' : '')} onContextMenu={e => e.preventDefault()}>
              <div className="comic-reader-head"><div><span className="module-no">MODULE {selectedModule.id} COMIC • PART {selectedComic.part_no}</span><h2>{comicDisplayTitle(selectedComic, selectedModule.id)}</h2><p>{comicDisplayDescription(selectedComic, selectedModule.id)}</p></div></div>
              {comicLocked ? <div className="comic-locked"><span>🔒</span><h3>Part {selectedComic.part_no} is in the Lifetime Pack</h3><p>Part 1 is free for every learner. 🔥 50% Launch Offer: Module Pack <s>₹599</s> ₹299, All 8 Modules <s>₹3,999</s> ₹1,999. Unlock once and read all current and future comic parts with lifetime validity.</p><div className="row"><button className="btn primary" onClick={() => requestPack(selectedModule.id)}>Module Pack ₹299</button><button className="btn indigo" onClick={() => requestPack(0)}>All 8 Modules ₹1,999</button></div></div> : <>
                <div className="comic-toolbar"><button className="btn small-btn" disabled={comicZoom <= 50} onClick={() => setComicZoom(z => Math.max(50, z - 25))}>− Zoom</button><strong>{comicZoom}%</strong><button className="btn small-btn" disabled={comicZoom >= 300} onClick={() => setComicZoom(z => Math.min(300, z + 25))}>+ Zoom</button><button className="btn small-btn" onClick={() => setComicZoom(100)}>Reset</button><button className="btn primary small-btn comic-fullscreen-btn" onClick={toggleComicFullscreen}>{comicFullscreen || comicExpanded ? 'Exit Full Screen' : '⛶ Full Screen Here'}</button></div>
                <div className="comic-page-stage" onClick={() => { if ((comicFullscreen || comicExpanded) && Date.now() - comicLastTouchRef.current > 600) setComicFsControls(v => !v) }}>
                  <div ref={comicPageScrollRef} className="comic-page-scroll" onTouchStart={onComicTouchStart} onTouchMove={onComicTouchMove} onTouchEnd={onComicTouchEnd}>
                    {comicPdfLoading && <div className="comic-page-status">Loading comic pages…</div>}
                    {comicPdfError && <div className="error">{comicPdfError}</div>}
                    <canvas ref={comicCanvasRef} className="comic-page-canvas" aria-label={'Module ' + selectedModule.id + ' Comic Part ' + selectedComic.part_no + ' Page ' + comicPage} />
                  </div>
                  {(comicFullscreen || comicExpanded) && <>
                    <button className="comic-fs-arrow left" aria-label="Previous page" disabled={comicPage <= 1 || comicPdfLoading} onClick={e => { e.stopPropagation(); setComicPage(page => Math.max(1, page - 1)) }}>‹</button>
                    <button className="comic-fs-arrow right" aria-label="Next page" disabled={!comicPageCount || comicPage >= comicPageCount || comicPdfLoading} onClick={e => { e.stopPropagation(); setComicPage(page => Math.min(comicPageCount || page, page + 1)) }}>›</button>
                    <div className={'comic-fs-top' + (comicFsControls ? ' show' : '')}><button className="comic-fs-exit" onClick={e => { e.stopPropagation(); toggleComicFullscreen() }}>✕ Exit Full Screen</button></div>
                    <div className={'comic-fs-page' + (comicFsControls ? ' show' : '')}>Page {comicPage}{comicPageCount ? ' of ' + comicPageCount : ''}</div>
                  </>}
                </div>
                <div className="comic-page-bar"><button className="btn" disabled={comicPage <= 1 || comicPdfLoading} onClick={() => setComicPage(page => Math.max(1, page - 1))}>← Previous Page</button><strong>Page {comicPage}{comicPageCount ? ' of ' + comicPageCount : ''}</strong><button className="btn indigo" disabled={!comicPageCount || comicPage >= comicPageCount || comicPdfLoading} onClick={() => setComicPage(page => Math.min(comicPageCount || page, page + 1))}>Next Page →</button></div>
              </>}
              <div className="row spread comic-nav"><button className="btn" disabled={Math.min(comicIdx, selectedComics.length - 1) <= 0} onClick={() => openComicIndex(Math.min(comicIdx, selectedComics.length - 1) - 1)}>← Previous Part</button><strong>Part {selectedComic.part_no} of {selectedComics.length}</strong><button className="btn indigo" disabled={Math.min(comicIdx, selectedComics.length - 1) >= selectedComics.length - 1} onClick={() => openComicIndex(Math.min(comicIdx, selectedComics.length - 1) + 1)}>Next Part →</button></div>
            </section>}
          </> : <div className="card mastery-card"><span>💬</span><div><h3>Comics coming soon</h3><p>Module {selectedModule.id} comic parts are being prepared. Meanwhile revise with FlashCards and CheatSheets.</p></div><button className="btn primary" onClick={() => chooseTab('FlashCards')}>Open FlashCards</button></div>}
        </div>}

        {activeTab === 'Practice Quizzes' && (<>
          <div className="resource-head"><div><h2>📝 Practice Quizzes</h2><p>Every 100-question Grand Test set gives 5 Practice Quizzes. Set 1 = Quizzes 1-5, Set 2 = Quizzes 6-10, Set 3 = Quizzes 11-15, and so on.</p></div><span className="count-badge">{selectedRealQuestionSets.length || 1} set{selectedRealQuestionSets.length === 1 ? '' : 's'} • {selectedQuestionSets.length * 5} quizzes</span></div>
          {selectedQuestionSets.map(set => {
            const range = practiceRange(set.set_no)
            const broken = brokenQuestionCount(set.questions)
            return <section key={set.set_no} style={{ marginTop: 18 }}>
              <h3 className="section-title">🏆 Grand Test {set.set_no} Practice • Quiz {range[0]}-{range[1]}{set.sample ? ' • Sample' : ''}</h3>
              <div className="grid">{[1, 2, 3, 4, 5].map(part => {
                const n = range[0] + part - 1
                const key = selectedModule.id + '-quiz' + n
                const unlocked = n === 1 || unlocks[key] || hasPack(selectedModule.id)
                const quizAttempts = attempts.filter(a => a.moduleId === selectedModule.id && a.type === 'quiz' && a.quizNo === n); const attemptCount = quizAttempts.length; const best = Math.max(0, ...quizAttempts.map(a => a.score))
                return <div className={'card quiz-card color-' + ((n - 1) % 8 + 1)} key={n}><span className="module-no">📝 20Qs</span><h3>Practice Quiz {n}</h3><p className="muted">Grand Test {set.set_no} • Part {part}/5<br />{n === 1 ? 'Free' : hasPack(selectedModule.id) ? 'Lifetime Pack • Unlimited' : unlocked ? 'Unlocked' : 'Locked • ₹20 → ₹10 (50% OFF)'}{attemptCount ? ' - Attempts: ' + attemptCount + (best ? ' - Best score: ' + best + '/20' : '') : ''}</p>{broken > 0 && <p className="test-update-warning">⚠️ Question update pending</p>}<button className="btn indigo" disabled={broken > 0} onClick={() => requestQuiz(selectedModule, n, set.set_no)}>{broken > 0 ? 'Update Pending' : unlocked ? 'Start Quiz' : 'Unlock Quiz ₹10'}</button></div>
              })}</div>
            </section>
          })}
        </>)}
        {activeTab === 'Grand Test' && (<>
          <div className="resource-head"><div><h2>🏆 Grand Tests - Module {selectedModule.id}</h2><p>Each Grand Test is a separate 100Qs full-module set covering all topics. Practice 5+ Grand Tests to build 100% pass confidence.</p></div><span className="count-badge">{selectedRealQuestionSets.length} / 5+ uploaded</span></div>
          <div className="grid">
            {selectedQuestionSets.map(set => {
              const key = grandUnlockKey(selectedModule.id, set.set_no)
              const unlocked = unlocks[key] || hasPack(selectedModule.id)
              const grandAttemptsForSet = attempts.filter(a => a.moduleId === selectedModule.id && a.type === 'grand' && (a.setNo || a.quizNo || 1) === set.set_no); const attemptCount = grandAttemptsForSet.length; const best = Math.max(0, ...grandAttemptsForSet.map(a => a.score))
              const range = practiceRange(set.set_no)
              const broken = brokenQuestionCount(set.questions)
              return <div className={'card grand-card color-' + ((set.set_no - 1) % 8 + 1)} key={set.set_no}><span className="module-no">🏆 100Qs</span><h3>Grand Test {set.set_no}</h3><p className="muted">Full module topics • Practice Quiz {range[0]}-{range[1]}<br />{set.sample ? 'Sample set' : hasPack(selectedModule.id) ? 'Lifetime Pack • Unlimited attempts' : unlocked ? 'Unlocked • Unlimited attempts' : 'Locked • ₹99 → ₹49 (50% OFF)'}{attemptCount ? ' - Attempts: ' + attemptCount + (best ? ' - Best score: ' + best + '/100' : '') : ''}</p>{broken > 0 && <p className="test-update-warning">⚠️ Question update pending</p>}<button className="btn primary" disabled={broken > 0} onClick={() => requestGrand(selectedModule, set.set_no)}>{broken > 0 ? 'Update Pending' : unlocked ? 'Start Grand Test ' + set.set_no : 'Unlock Grand Test ' + set.set_no + ' ₹49'}</button></div>
            })}
            {selectedRealQuestionSets.length < 5 && Array.from({ length: 5 - Math.max(selectedRealQuestionSets.length, selectedQuestionSets.length) }, (_, i) => {
              const setNo = Math.max(selectedRealQuestionSets.length, selectedQuestionSets.length) + i + 1
              return <div className="card grand-card coming-soon" key={'coming-' + setNo}><span className="module-no">🏆 100Qs</span><h3>Grand Test {setNo}</h3><p className="muted">Coming soon. This Grand Test will open here as soon as the new 100-question set is uploaded.</p><button className="btn" disabled>Coming Soon</button></div>
            })}
          </div>
        </>)}
        <div className="module-feedback-strip module-feedback-strip-compact"><div><strong>💬 Issue in this module?</strong><span>Content, question, answer-key or payment issue?</span></div><div className="row"><button className="btn indigo small-btn" onClick={() => openFeedback({ category: activeTab === 'Practice Quizzes' || activeTab === 'Grand Test' ? 'Tests' : 'Content', moduleId: selectedModule.id, subject: 'Module ' + selectedModule.id + ' ' + activeTab + ' feedback', context: 'Module ' + selectedModule.id + ' - ' + activeTab })}>Give Feedback</button><button className="btn small-btn" onClick={() => openFeedback({ category: 'Payment Error', moduleId: selectedModule.id, subject: 'Module ' + selectedModule.id + ' payment issue', context: 'Module ' + selectedModule.id + ' payment' })}>Payment Error</button></div></div>
      </>)}

      {member && view === 'quiz' && quiz && (<>
        <button className="btn" onClick={() => setView(quiz.type === 'weak' ? 'dashboard' : 'module')}>{quiz.type === 'weak' ? 'Back to Dashboard' : 'Back to Module'}</button>
        <h1>{quiz.type === 'weak' ? '🎯 Weak Topic Practice' + (quiz.topic ? ' - ' + quiz.topic : '') + ' (' + quiz.questions.length + 'Qs)' : 'Module ' + quiz.moduleId + ' - ' + (quiz.type === 'grand' ? 'Grand Test ' + (quiz.setNo || quiz.quizNo || 1) + ' (100Qs)' : 'Practice Quiz ' + quiz.quizNo + ' (Grand Test ' + (quiz.setNo || Math.ceil(quiz.quizNo / 5)) + ', 20Qs)')}</h1>
        {quiz.type === 'weak' && <p className="muted">Wrong questions and weak topics will return again until you master them.</p>}
        <div className={'quiz-timer-bar' + (quizOvertime ? ' overtime' : quizRemainingSeconds <= 60 && !quiz.submitted ? ' warning' : '') + (quiz.submitted ? ' submitted' : '')} role="timer" aria-label={quizOvertime ? 'Extra time ' + formatTime(quizExtraSeconds) : 'Time remaining ' + formatTime(quizRemainingSeconds)}>
          <div className="quiz-timer-main"><span>{quiz.submitted ? (quizExtraSeconds > 0 ? '🔴 Extra Time Taken' : '✅ Completed In') : quizOvertime ? '🔴 Extra Time' : '⏱️ Time Remaining'}</span><strong>{quiz.submitted ? (quizExtraSeconds > 0 ? '+' + formatTime(quizExtraSeconds) : formatTime(quizElapsedSeconds)) : quizOvertime ? '+' + formatTime(quizExtraSeconds) : formatTime(quizRemainingSeconds)}</strong></div>
          <div className="quiz-timer-details"><span>Allowed: <strong>{quizAllowedLabel(quiz.type)}</strong></span><span>Time taken: <strong>{formatTime(quizElapsedSeconds)}</strong></span><span><strong>{quizAnsweredCount}/{quiz.questions.length}</strong> answered</span></div>
          <div className="quiz-timer-progress"><div style={{ width: Math.min(100, quizAllowedSeconds ? (quizElapsedSeconds / quizAllowedSeconds) * 100 : 0) + '%' }} /></div>
          {quizOvertime && !quiz.submitted && <p>Time limit completed. Extra time is counting in red. You can continue and submit.</p>}
        </div>
        <div className={'instant-review-bar' + (quizInstantReview ? ' on' : '') + (quiz.type === 'grand' ? ' exam' : '')}>
          <div className="instant-review-copy"><strong>{quiz.type === 'grand' ? '🏆 Grand Test Exam Mode' : '⚡ Instant Review ' + (quizInstantReview ? 'ON' : 'OFF')}</strong><span>{quiz.type === 'grand' ? 'Correct answers and explanations open after submit, like the final exam.' : quizInstantReview ? 'Select an answer to see Correct or Wrong, the correct answer and explanation instantly. Revealed questions are locked.' : 'Turn ON to see the correct answer and explanation immediately after selecting an option. Already revealed questions stay locked.'}</span></div>
          {quiz.type !== 'grand' && !quiz.submitted && <button className={'btn ' + (quizInstantReview ? 'primary' : 'indigo')} onClick={toggleInstantReview}>{quizInstantReview ? 'Turn OFF' : 'Turn ON Instant Review'}</button>}
          {(quizInstantReview || quiz.submitted) && <div className="instant-live-score"><span>✅ Correct <strong>{quizLiveCorrect}</strong></span><span>❌ Wrong <strong>{quizLiveWrong}</strong></span><span>📝 Answered <strong>{quizAnsweredCount}/{quiz.questions.length}</strong></span></div>}
        </div>
        {quiz.submitted && <div className="success score-message"><strong>Your Score: {quiz.score} / {quiz.questions.length}</strong><span>{quiz.score / quiz.questions.length >= 0.8 ? 'Excellent! You are exam-ready. Keep shining! 🌟' : quiz.score / quiz.questions.length >= 0.5 ? 'Good progress! Revise the explanations and try once more. 💪' : 'Good start! Check explanations, revise FlashCards and come back stronger. 🌱'}</span><div className="quiz-time-summary"><div><span>Allowed Time</span><strong>{formatTime(quizAllowedSeconds)} ({quizAllowedLabel(quiz.type)})</strong></div><div><span>Time Taken</span><strong>{formatTime(quizElapsedSeconds)}</strong></div><div className={quizExtraSeconds > 0 ? 'extra-time-red' : 'within-time'}><span>Extra Time Taken</span><strong>{quizExtraSeconds > 0 ? '+' : ''}{formatTime(quizExtraSeconds)}</strong><small>{quizExtraSeconds > 0 ? 'Beyond the time limit' : 'Completed within time'}</small></div></div></div>}
        {quiz.submitted && <div className="review-filter-bar"><strong>🔍 Instant Review</strong><div className="review-filter-buttons">{[['all', 'All', quiz.questions.length], ['wrong', '❌ Wrong', quizWrongCount], ['correct', '✅ Correct', quizCorrectCount], ['unattempted', '⚠️ Unattempted', quizUnattemptedCount]].map(([key, label, count]) => <button key={key} className={'review-filter-btn' + (reviewFilter === key ? ' active' : '')} onClick={() => setReviewFilter(key)}>{label} <span>{count}</span></button>)}</div></div>}
        {quiz.submitted && !quizReviewItems.length && <div className="card review-empty">No questions in this review group. Great work!</div>}
        {quizReviewItems.map(({ q, i }) => {
          const revealed = quiz.submitted || Boolean(quiz.revealed?.[i])
          const attempted = quiz.answers[i] !== undefined
          const isCorrect = attempted && quiz.answers[i] === q.answer
          return (<div className={'card question-card' + (revealed ? (!attempted ? ' review-unattempted' : isCorrect ? ' review-correct' : ' review-wrong') : '')} key={i} style={{ marginTop: 16 }}><div className="question-number-row"><span className="question-number-badge">Q{i + 1}</span><span className="question-count-label">Question {i + 1} of {quiz.questions.length}</span>{q.topic && <span className="question-topic-chip">{q.topic}</span>}{revealed && <span className={'question-result-chip ' + (!attempted ? 'unattempted' : isCorrect ? 'correct' : 'wrong')}>{!attempted ? '⚠️ Not attempted' : isCorrect ? '✅ Correct' : '❌ Wrong'}</span>}</div><h3>{q.q}</h3>
          {q.options.map((opt, oi) => {
            let cls = 'quiz-option'; if (quiz.answers[i] === oi) cls += ' selected'
            if (revealed && oi === q.answer) cls += ' correct'
            if (revealed && quiz.answers[i] === oi && oi !== q.answer) cls += ' wrong'
            if (revealed) cls += ' revealed'
            return <button key={oi} disabled={revealed} className={cls} onClick={() => answerQuizQuestion(i, oi)}>{['A', 'B', 'C', 'D'][oi]}. {opt}{revealed && oi === q.answer ? ' ✅' : revealed && quiz.answers[i] === oi ? ' ❌' : ''}</button>
          })}
          {revealed && <div className={'instant-explanation ' + (!attempted ? 'unattempted' : isCorrect ? 'correct' : 'wrong')}><strong>{!attempted ? '⚠️ Not attempted' : isCorrect ? '✅ Correct!' : '❌ Wrong'}</strong><span>Correct answer: <b>{['A', 'B', 'C', 'D'][q.answer]}. {q.options[q.answer]}</b></span>{q.explanation ? <p>{q.explanation}</p> : <p>Remember this correct answer and revise the related topic once.</p>}</div>}
        </div>)})}
        {!quiz.submitted ? (<><button className="btn primary" style={{ marginTop: 22, fontSize: 18 }} onClick={submitQuiz}>Submit Test</button><div className="quiz-report-small"><span>Found an error in a question or answer key?</span><button className="report-issue-link" onClick={() => openFeedback({ category: 'Tests', moduleId: quiz.moduleId || '', subject: (quiz.type === 'grand' ? 'Grand Test ' + (quiz.setNo || quiz.quizNo || 1) : quiz.type === 'weak' ? 'Weak Topic Practice' : 'Practice Quiz ' + quiz.quizNo) + ' - Report Issue', context: 'Module ' + (quiz.moduleId || 'All') + ' - ' + quiz.type + (quiz.setNo ? ' set ' + quiz.setNo : '') + ' - Time taken ' + formatTime(quizElapsedSeconds) + (quizExtraSeconds ? ' - Extra time +' + formatTime(quizExtraSeconds) : '') })}>Report Issue</button></div></>)
          : (<><div className="row" style={{ marginTop: 22 }}>{quiz.type === 'weak' && <button className="btn primary" onClick={() => startWeakPractice(quiz.moduleId, quiz.topic)}>🎯 Practice Weak Topics Again</button>}<button className="btn" onClick={() => openFeedback({ category: 'Tests', moduleId: quiz.moduleId || '', rating: quiz.score / quiz.questions.length >= 0.8 ? 5 : 4, subject: (quiz.type === 'grand' ? 'Grand Test ' + (quiz.setNo || quiz.quizNo || 1) : quiz.type === 'weak' ? 'Weak Topic Practice' : 'Practice Quiz ' + quiz.quizNo) + ' feedback', message: 'My score: ' + quiz.score + '/' + quiz.questions.length + '\nTime taken: ' + formatTime(quizElapsedSeconds) + '\nExtra time taken: ' + (quizExtraSeconds ? '+' + formatTime(quizExtraSeconds) : '0:00') + '\nFeedback: ', context: 'Test result - Module ' + (quiz.moduleId || 'All') + ' ' + quiz.type })}>💬 Give Test Feedback</button><button className="btn indigo" onClick={() => setView('dashboard')}>Go to Dashboard</button></div><div className="quiz-report-small"><span>Found an error in a question or answer key?</span><button className="report-issue-link" onClick={() => openFeedback({ category: 'Tests', moduleId: quiz.moduleId || '', subject: (quiz.type === 'grand' ? 'Grand Test ' + (quiz.setNo || quiz.quizNo || 1) : quiz.type === 'weak' ? 'Weak Topic Practice' : 'Practice Quiz ' + quiz.quizNo) + ' - Report Issue', context: 'Module ' + (quiz.moduleId || 'All') + ' - ' + quiz.type + (quiz.setNo ? ' set ' + quiz.setNo : '') + ' - Time taken ' + formatTime(quizElapsedSeconds) + (quizExtraSeconds ? ' - Extra time +' + formatTime(quizExtraSeconds) : '') })}>Report Issue</button></div></>)}
      </>)}

      {member && view === 'profile' && (<>
        <h1>My Profile</h1>
        <div className="card" style={{ maxWidth: 640 }}>
          <p className="muted">Google Email: <strong>{member.email}</strong></p>
          {[['name', 'Name'], ['nittt_id', 'NITTT Registration ID'], ['mobile', 'Mobile / WhatsApp Number (optional)'], ['dept', 'Department / Branch'], ['college', 'College'], ['city', 'City'], ['state', 'State'], ['exp', 'Teaching Experience']].map(([key, label]) => (
            <div key={key}><label>{label}</label><input value={profileForm[key] || ''} onChange={e => setProfileForm({ ...profileForm, [key]: e.target.value })} /></div>
          ))}
          {error && <div className="error">{error}</div>}
          <button className="btn primary" style={{ marginTop: 20 }} onClick={saveProfile}>Save Profile</button>
          <button className="btn indigo" style={{ marginTop: 20, marginLeft: 10 }} onClick={() => openFeedback({ context: 'My Profile' })}>💬 Give Feedback</button>
        </div>
        <div className="card profile-feedback-card" style={{ maxWidth: 640, marginTop: 18 }}>
          <h2>My Feedback</h2>
          <p className="muted">Track the status of feedback and issues submitted by you.</p>
          {myFeedback.length ? myFeedback.slice(0, 5).map(x => <div className="profile-feedback-item" key={x.id}><div><strong>{feedbackCategoryLabel(x.category)}</strong><p>{x.subject || x.message}</p><small>{formatDateTime(x.created_at)}{x.module_id ? ' • Module ' + x.module_id : ''}</small></div><span className={'status-pill feedback-' + (x.status || 'new')}>{feedbackStatusLabel(x.status)}</span></div>) : <p className="muted">No feedback submitted yet. Use the Feedback button at the top or bottom of the page whenever you need help.</p>}
        </div>
      </>)}
    </main>
    <footer className="footer"><strong>Pro-NITTT - For Technical Teachers - Learn Quickly and Easily, Freely and On the Go</strong><div className="footer-install">{appInstalled ? <span className="app-installed-badge">✅ Pro-NITTT App Installed</span> : <button className="btn install-app-btn" onClick={installApp}>📱 Install Pro-NITTT App</button>}</div><p className="footer-email">Support: <a href={'mailto:' + CONTACT_EMAIL}>{CONTACT_EMAIL}</a></p><p className="disclaimer"><strong>Statutory Disclaimer:</strong> Pro-NITTT is an independent open Technical Teachers guidance companion and study partner for the 8 modules. It is not affiliated with, sponsored by, authorized by, or an official unit of AICTE, NITTT, NITTTR, or the Ministry of Education.</p><p className="footer-tagline">LEARN. REVISE. SUCCEED.</p><div className="footer-udyam"><span><strong>Udyam Registration Number:</strong> UDYAM-TS-084115720</span><span><strong>Name of Enterprise:</strong> UNIQUEPROTECH</span></div><div className="footer-legal-line"><span>© {new Date().getFullYear()} Pro-NITTT. All Rights Reserved.</span><span className="footer-sep">|</span><a href="/contact">Contact Us</a><span className="footer-sep">|</span><a href="/about">About Us</a><span className="footer-sep">|</span><a href="/pricing">Pricing</a><span className="footer-sep">|</span><a href="/faq">FAQ</a><span className="footer-sep">|</span><a href="/terms">Terms of Service</a><span className="footer-sep">|</span><a href="/privacy">Privacy Policy</a><span className="footer-sep">|</span><a href="/refund">Refund &amp; Payment Issues</a><span className="footer-sep">|</span><a href="/grievance">Grievance Policy</a></div></footer>
    {member && !feedbackOpen && <button className="feedback-fab" onClick={() => openFeedback()} aria-label="Give feedback">💬 Feedback</button>}
    {installHelpModal}{authModal}{paymentModal}{feedbackModal}
  </div>)
}
