import { useEffect, useRef, useState } from 'react'
import { ArrowRight, ChevronDown, BookOpen, Layers, PenLine, CalendarDays, FileText, Github, Linkedin, GraduationCap, ExternalLink } from 'lucide-react'
import { loadVanta, initBirds } from '../utils/vanta'

function useInView(threshold = 0.1) {
  const ref = useRef()
  const [inView, setInView] = useState(false)
  useEffect(() => {
    if (!('IntersectionObserver' in window) || window.matchMedia('(prefers-reduced-motion: reduce)').matches) { setInView(true); return }
    const obs = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) { setInView(true); obs.disconnect() }
    }, { threshold })
    if (ref.current) obs.observe(ref.current)
    return () => obs.disconnect()
  }, [])
  return [ref, inView]
}

function FadeIn({ children, delay = 0, up = true }) {
  const [ref, inView] = useInView()
  return (
    <div ref={ref} style={{
      opacity: inView ? 1 : 0,
      transform: inView ? 'none' : up ? 'translateY(22px)' : 'scale(0.97)',
      transition: `opacity 0.65s ease ${delay}ms, transform 0.65s ease ${delay}ms`
    }}>{children}</div>
  )
}

// Book + mortarboard SVG logo
function LogoMark({ size = 36 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 36 36" fill="none">
      <rect width="36" height="36" rx="10" fill="#92400E" />
      <rect x="6" y="17" width="10" height="12" rx="2" fill="#FFFDF2" opacity="0.95" />
      <rect x="20" y="17" width="10" height="12" rx="2" fill="#FFFDF2" opacity="0.95" />
      <rect x="16" y="17" width="4" height="12" fill="#6B3A0E" />
      <polygon points="18,6 28,11 18,16 8,11" fill="#FFFDF2" />
      <circle cx="28" cy="14" r="1.5" fill="#FFFDF2" opacity="0.6" />
      <line x1="28" y1="11" x2="28" y2="17" stroke="#FFFDF2" strokeWidth="1.5" opacity="0.6" />
    </svg>
  )
}

const C = {
  cream:  '#FFFDF2', cream2: '#FAF6E4', cream3: '#F3EDD0',
  border: '#E8E0C4', brown:  '#2C1F05', brownM: '#5C4A1E',
  brownL: '#8B7340', accent: '#92400E', accentL: '#B45309',
}

const T = {
  en: {
    nav: 'Open App',
    tag: 'Free study tools · Learn at your pace',
    h1a: 'Turn your notes into',
    h1b: 'an exam toolkit.',
    sub: 'Turn lecture notes or a PDF into 20 MCQs, 7 written questions and 20 flashcards. Practise, review mistakes and come back stronger.',
    cta: 'Get Started',
    ghost: 'See how it works',
    how_l: 'HOW IT WORKS',
    how_h: 'Three steps to exam ready.',
    how_s: 'Create your free account and start preparing for exams.',
    steps: [
      { n: '01', t: 'Paste your notes', d: 'Any subject, any format. Lecture notes, textbook chapters, PDFs, images.' },
      { n: '02', t: 'AI builds your kit', d: 'AI generates 20 MCQs, 7 short answers and 20 flashcards from your content.' },
      { n: '03', t: 'Study and improve', d: 'Quiz yourself, flip cards, see exactly which topics need more work.' },
    ],
    feat_l: 'FEATURES',
    feat_h: 'Everything you need for exam prep.',
    feats: [
      { i: '◉', t: '20 MCQs', d: 'Easy, medium and hard difficulty. Full explanation after each answer.' },
      { i: '◎', t: 'Short Answers', d: 'AI grades your written answers 0–100 with specific feedback.' },
      { i: '◈', t: 'Flashcards', d: '3D flip cards with text-to-speech. Mark cards as mastered.' },
      { i: '◆', t: 'Score Report', d: 'Topic breakdown, weak area alerts. Export as PDF.' },
      { i: '◇', t: 'Streaks', d: 'Daily study streak, activity heatmap, 6 unlockable badges.' },
      { i: '◉', t: 'Local Study Storage', d: 'Install on your phone and save study sessions locally. AI features require internet.' },
    ],
    faq_l: 'FAQ',
    faq_h: 'Common questions.',
    faqs: [
      { q: 'Is it completely free?', a: 'Yes. Core features are free, subject to AI usage limits. Public study tools work without an account; create a free account for the complete study kit.' },
      { q: 'Which subjects work?', a: 'Any subject — history, sciences, law, medicine, engineering, languages, commerce.' },
      { q: 'How is this different from Quizlet?', a: 'ExamBrain generates questions from your own notes automatically. No manual card creation. It also grades written answers with detailed AI feedback.' },
      { q: 'Does it work offline?', a: 'The interface is cached and sessions are stored locally. AI generation, grading, sign-in and sync require internet.' },
      { q: 'Can I install it on my phone?', a: 'Yes. On Android open in Chrome and tap Add to Home Screen. On iOS open in Safari, tap Share, then Add to Home Screen.' },
      { q: 'Is my data private?', a: 'Your study materials are associated with your account. We use AI services to generate study materials from your content.' },
    ],
    cta2_h: 'Ready to study smarter?',
    cta2_s: 'Create a free account and start studying smarter.',
    cta2_b: 'Start studying for free',
  },
}
  
function FAQ({ q, a }) {
  const [open, setOpen] = useState(false)
  return (
    <div style={{ borderBottom: `1px solid ${C.border}` }}>
      <button onClick={() => setOpen(o => !o)} style={{
        width: '100%', display: 'flex', justifyContent: 'space-between',
        alignItems: 'center', background: 'none', border: 'none',
        cursor: 'pointer', textAlign: 'left', padding: '1.1rem 0', gap: 16
      }}>
        <span style={{ fontSize: '0.97rem', fontWeight: 600, color: C.brown, fontFamily: 'Georgia, serif' }}>{q}</span>
        <ChevronDown size={15} color={C.brownL} style={{ flexShrink: 0, transform: open ? 'rotate(180deg)' : 'none', transition: 'transform 0.22s' }} />
      </button>
      {open && (
        <p style={{ fontSize: '0.91rem', color: C.brownM, lineHeight: 1.75, paddingBottom: '1rem', paddingRight: 28, fontFamily: 'system-ui' }}>
          {a}
        </p>
      )}
    </div>
  )
}

export default function Landing({ onEnterApp }) {
  const heroRef = useRef(null)
const vantaEffect = useRef(null)
const t = T.en
  const isDark = false // landing always light

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    loadVanta('birds').then(() => {
      if (heroRef.current && !vantaEffect.current) {
        vantaEffect.current = initBirds(heroRef.current, isDark)
      }
    }).catch(() => {})
    return () => { if (vantaEffect.current) { vantaEffect.current.destroy(); vantaEffect.current = null } }
  }, [])

  const S = { maxWidth: 1120, margin: '0 auto', padding: '3.75rem 1.5rem' }
  const lbl = { fontSize: '0.66rem', letterSpacing: '0.16em', fontWeight: 700, color: C.brownL, textTransform: 'uppercase', marginBottom: '0.9rem', fontFamily: 'system-ui' }
  const H2 = { fontSize: 'clamp(1.9rem,5vw,2.8rem)', fontWeight: 700, color: C.brown, fontFamily: 'Georgia,serif', lineHeight: 1.1, marginBottom: '0.5rem' }
  const sub = { fontSize: '0.97rem', color: C.brownM, lineHeight: 1.75, fontFamily: 'system-ui', maxWidth: 500 }
  const hr = { border: 'none', borderTop: `1px solid ${C.border}`, margin: '0 1.5rem' }

  return (
    <div style={{ background: C.cream, color: C.brown, fontFamily: 'Georgia,serif', minHeight: '100vh' }}>

      {/* NAV */}
      <nav style={{
        display: 'flex', justifyContent: 'space-between', alignItems: 'center',
        padding: '1rem 1.75rem', borderBottom: `1px solid ${C.border}`,
        background: 'rgba(255,253,242,0.95)', backdropFilter: 'blur(12px)',
        position: 'sticky', top: 0, zIndex: 100
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <LogoMark size={30} />
          <span style={{ fontSize: '1rem', fontWeight: 700, color: C.accent, fontFamily: 'Georgia,serif' }}>ExamBrain</span>
        </div>
        <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
      
          <button onClick={onEnterApp} style={{
            background: C.accent, color: '#FFFFFF', border: 'none',
            borderRadius: 7, padding: '0.42rem 1.1rem',
            fontSize: '0.85rem', fontWeight: 600, cursor: 'pointer', fontFamily: 'system-ui'
          }}>{t.nav}</button>
        </div>
      </nav>

      {/* HERO with Vanta birds */}
      <section ref={heroRef} style={{ position: 'relative', overflow: 'hidden', minHeight: 460, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ position: 'absolute', inset: 0, background: 'rgba(255,253,242,0.66)', zIndex: 0 }} />
        <div style={{ position: 'relative', zIndex: 1, textAlign: 'center', padding: '3.5rem 1.5rem', maxWidth: 940 }}>
          <p style={{ ...lbl, display: 'inline-block', background: 'rgba(255,253,242,0.8)', padding: '3px 12px', borderRadius: 99, backdropFilter: 'blur(4px)', marginBottom: '1.5rem' }}>
            {t.tag}
          </p>
          <h1 style={{
            fontSize: 'clamp(2.4rem,7.5vw,4.5rem)', fontWeight: 700,
            lineHeight: 1.05, color: C.brown, marginBottom: '1.25rem',
            fontFamily: 'Georgia,serif', letterSpacing: '-0.02em'
          }}>
            {t.h1a}<br />
            <em style={{ fontStyle: 'italic', color: C.accent }}>{t.h1b}</em>
          </h1>
          <p style={{ ...sub, margin: '0 auto 2.5rem', fontSize: '1.05rem', maxWidth: 460 }}>
            {t.sub}
          </p>
          <div style={{ display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap' }}>
            <button onClick={onEnterApp} style={{
              display: 'inline-flex', alignItems: 'center', gap: 8,
              background: C.accent, color: '#FFFFFF', border: 'none',
              borderRadius: 9, padding: '0.9rem 1.9rem',
              fontSize: '1rem', fontWeight: 600, cursor: 'pointer', fontFamily: 'system-ui',
              boxShadow: '0 4px 20px rgba(146,64,14,0.3)',
              transition: 'transform 0.18s, box-shadow 0.18s'
            }}
              onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-2px)'; e.currentTarget.style.boxShadow = '0 8px 28px rgba(146,64,14,0.38)' }}
              onMouseLeave={e => { e.currentTarget.style.transform = 'none'; e.currentTarget.style.boxShadow = '0 4px 20px rgba(146,64,14,0.3)' }}
            >
              {t.cta} <ArrowRight size={16} />
            </button>
            <button onClick={() => document.getElementById('how')?.scrollIntoView({ behavior: 'smooth' })} style={{
              background: 'rgba(255,253,242,0.8)', color: C.brown,
              border: `1px solid ${C.border}`, borderRadius: 9,
              padding: '0.9rem 1.75rem', fontSize: '1rem',
              cursor: 'pointer', fontFamily: 'system-ui', backdropFilter: 'blur(4px)'
            }}>{t.ghost}</button>
          </div>
        </div>
      </section>

      <section style={{...S,paddingTop:'1.5rem',paddingBottom:'2rem',textAlign:'center'}}>
        <div style={{border:'1px solid '+C.border,borderRadius:18,background:C.cream2,padding:'1.5rem'}}>
          <p style={lbl}>TRY BEFORE SIGNING UP</p><h2 style={{...H2,fontSize:'clamp(1.5rem,4vw,2rem)'}}>See a real practice example.</h2>
          <p style={{...sub,margin:'0.6rem auto 1rem'}}>Try an example quiz, flip a sample flashcard or start a focus timer. No account or AI request needed.</p>
          <a href="/tools.html" style={{display:'inline-block',background:C.accent,color:'white',padding:'.75rem 1.25rem',borderRadius:9,textDecoration:'none',fontFamily:'system-ui',fontWeight:600}}>Try free study tools →</a>
        </div>
      </section>
      {/* SOCIAL PROOF BAR - Modified: Removed "No signup required" and "Works offline" */}
      <div style={{ borderTop: `1px solid ${C.border}`, borderBottom: `1px solid ${C.border}`, background: C.cream2, padding: '0.9rem 1.5rem' }}>
        <div style={{ maxWidth: 860, margin: '0 auto', display: 'flex', gap: 32, justifyContent: 'center', flexWrap: 'wrap' }}>
          {['Free to use', 'Open source', 'AI-powered'].map(s => (
            <span key={s} style={{ fontSize: '0.78rem', color: C.brownM, fontFamily: 'system-ui', display: 'flex', alignItems: 'center', gap: 6 }}>
              <span style={{ width: 4, height: 4, borderRadius: '50%', background: C.accentL, display: 'inline-block' }} />
              {s}
            </span>
          ))}
        </div>
      </div>

      {/* HOW IT WORKS */}
      <section id="how" style={{ ...S, scrollMarginTop: 80 }}>
        <FadeIn>
          <p style={lbl}>{t.how_l}</p>
          <h2 style={H2}>{t.how_h}</h2>
          <p style={{ ...sub, marginBottom: '3rem' }}>{t.how_s}</p>
        </FadeIn>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(min(100%,260px),1fr))', border: `1px solid ${C.border}`, borderRadius: 16, gap: 14, overflow: 'visible', border: 'none' }}>
          {t.steps.map((s, i) => (
            <FadeIn key={s.n} delay={i * 100}>
              <div style={{
                padding: '2rem 1.5rem', height: '100%',
                background: C.cream2,
                border: `1px solid ${C.border}`, borderRadius: 16,
              }}>
                <p style={{ fontSize: '2.8rem', fontWeight: 800, color: C.accent, lineHeight: 1, marginBottom: 14, fontFamily: 'system-ui' }}>{s.n}</p>
                <p style={{ fontSize: '1rem', fontWeight: 700, color: C.brown, marginBottom: 8, fontFamily: 'Georgia,serif' }}>{s.t}</p>
                <p style={{ fontSize: '0.95rem', color: C.brownM, lineHeight: 1.7, fontFamily: 'system-ui' }}>{s.d}</p>
              </div>
            </FadeIn>
          ))}
        </div>
      </section>

      <hr style={hr} />

      {/* FEATURES */}
      <section style={S}>
        <FadeIn>
          <p style={lbl}>{t.feat_l}</p>
          <h2 style={H2}>{t.feat_h}</h2>
          <div style={{ width: 32, height: 2, background: C.accent, margin: '1rem 0 3rem' }} />
        </FadeIn>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(min(100%,290px),1fr))', border: `1px solid ${C.border}`, borderRadius: 16, gap: 14, overflow: 'visible', border: 'none' }}>
          {t.feats.map((f, i) => (
            <FadeIn key={f.t} delay={i * 60}>
              <div
                style={{
                  padding: '1.5rem',
                  background: C.cream2,
                  border: `1px solid ${C.border}`, borderRadius: 16, height: '100%',
                  cursor: 'default', transition: 'background 0.2s'
                }}
                onMouseEnter={e => e.currentTarget.style.background = C.cream3}
                onMouseLeave={e => e.currentTarget.style.background = C.cream2}
              >
                <span style={{ fontSize: '1.2rem', color: C.accentL, display: 'block', marginBottom: 10, fontFamily: 'system-ui' }}>{f.i}</span>
                <p style={{ fontSize: '0.92rem', fontWeight: 700, color: C.brown, marginBottom: 6, fontFamily: 'Georgia,serif' }}>{f.t}</p>
                <p style={{ fontSize: '0.95rem', color: C.brownM, lineHeight: 1.65, fontFamily: 'system-ui' }}>{f.d}</p>
              </div>
            </FadeIn>
          ))}
        </div>
      </section>

      <hr style={hr} />

      <section style={S} aria-labelledby="study-guides-heading">
        <p style={lbl}>FREE STUDY RESOURCES</p>
        <h2 id="study-guides-heading" style={H2}>Study guides for exam preparation.</h2>
        <p style={{ ...sub, marginBottom: '1rem' }}>Practical tips for using notes, quizzes and flashcards more effectively.</p>
        <div className="landing-guide-grid">
          {[
            {href:'/guides/notes-to-mcq.html',category:"Active recall",Icon:BookOpen,label:"How to turn lecture notes into MCQs",desc:"Create practice questions and identify weak topics."},
            {href:'/guides/flashcards-from-notes.html',category:"Memory",Icon:Layers,label:"How to make flashcards from your notes",desc:"Recall definitions and concepts with focused cards."},
            {href:'/guides/short-answer-practice.html',category:"Written practice",Icon:PenLine,label:"How to practise short-answer exam questions",desc:"Structure answers and review essential points."},
            {href:'/guides/exam-revision-plan.html',category:"Study planning",Icon:CalendarDays,label:"A seven-day exam revision plan",desc:"Plan a balanced week of focused revision.",featured:true},
            {href:'/guides/pdf-to-quiz.html',category:"Study materials",Icon:FileText,label:"How to turn a PDF into a practice quiz",desc:"Prepare useful notes and build practice questions."}
          ].map(({href,category,Icon,label,desc,featured}) => <a key={href} href={href} className={'landing-guide-card'+(featured?' landing-guide-featured':'')}>
            <span className="landing-guide-icon"><Icon size={22}/></span><span className="landing-guide-category">{category}</span><h3>{label}</h3><p>{desc}</p><span className="landing-guide-link">Read guide <ArrowRight size={16}/></span>
          </a>)}
          <a href="/tools.html" className="landing-guide-card"><span className="landing-guide-icon"><CalendarDays size={22}/></span><span className="landing-guide-category">Independent tools</span><h3>Build a daily study routine</h3><p>Focus timer, revision planner and local notes analysis.</p><span className="landing-guide-link">Explore tools <ArrowRight size={16}/></span></a>
        </div>
        <a href="/guides/index.html" style={{color:C.accent,fontFamily:'system-ui'}}>Explore all study guides →</a>
      </section>
      <hr style={hr} />

      {/* FAQ */}
      <section style={S}>
        <FadeIn>
          <p style={lbl}>{t.faq_l}</p>
          <h2 style={{ ...H2, marginBottom: '2rem' }}>{t.faq_h}</h2>
        </FadeIn>
        <FadeIn delay={80}>
          <div style={{ maxWidth: 900 }}>
            {t.faqs.map(f => <FAQ key={f.q} q={f.q} a={f.a} />)}
          </div>
        </FadeIn>
      </section>

      <hr style={hr} />

      {/* CTA BOTTOM */}
      <section style={{ ...S, textAlign: 'center' }}>
        <FadeIn>
          <h2 style={{ ...H2, marginBottom: '0.75rem' }}>{t.cta2_h}</h2>
          <p style={{ ...sub, margin: '0 auto 2.25rem' }}>{t.cta2_s}</p>
          <button onClick={onEnterApp} style={{
            display: 'inline-flex', alignItems: 'center', gap: 8,
            background: C.accent, color: '#FFFFFF', border: 'none',
            borderRadius: 9, padding: '0.9rem 2.25rem',
            fontSize: '1rem', fontWeight: 600, cursor: 'pointer', fontFamily: 'system-ui',
            boxShadow: '0 4px 20px rgba(146,64,14,0.25)'
          }}>{t.cta2_b} <ArrowRight size={16} /></button>
          <p style={{ fontSize: '0.78rem', color: C.brownL, marginTop: 14, fontFamily: 'system-ui' }}>
            Free · Open source on GitHub
          </p>
        </FadeIn>
      </section>

      <section style={S} aria-labelledby="founder-title">
        <div className="founder-grid">
          <article className="founder-card">
            <p className="founder-kicker">THE PERSON BEHIND EXAMBRAIN</p>
            <div className="founder-identity"><span className="founder-monogram" aria-hidden="true">NP</span><div><h2 id="founder-title">Nikki Pandey</h2><p><GraduationCap size={17}/> Third-year B.Sc. IT student · Independent developer</p></div></div>
            <p>I built ExamBrain independently to make exam preparation simpler and more accessible. As a student, I wanted a practical way to turn study material into questions, revise difficult topics and build better study habits.</p>
            <p>ExamBrain is an open-source project. Feedback from learners helps me improve it, one update at a time.</p>
            <div className="founder-actions"><a href="https://github.com/nikkipandey-8599/exambrain" target="_blank" rel="noopener noreferrer"><Github size={18}/> Source code <ExternalLink size={13}/></a><a href="https://www.linkedin.com/in/nikki-pandey-b26400345/" target="_blank" rel="noopener noreferrer"><Linkedin size={18}/> Connect on LinkedIn <ExternalLink size={13}/></a></div>
          </article>
          <article className="sister-project-card">
            <p className="founder-kicker">ALSO BUILT BY ME</p>
            <span className="sister-project-icon"><BookOpen size={28}/></span>
            <h2>NotesHub</h2><p>Find study notes, share your own and learn with others. Use relevant notes in ExamBrain to make your own practice kit.</p>
            <a href="https://noteshub.tech/?utm_source=exambrain&utm_medium=referral&utm_campaign=sister_project" target="_blank" rel="noopener noreferrer">Explore NotesHub <ArrowRight size={18}/></a>
            <small>Two independent projects. One goal: easier studying.</small>
          </article>
        </div>
      </section>
      {/* FOOTER */}
      <footer style={{ borderTop: `1px solid ${C.border}`, padding: '1.75rem 1.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <LogoMark size={22} />
          <span style={{ fontSize: '0.9rem', fontWeight: 700, color: C.accent, fontFamily: 'Georgia,serif' }}>ExamBrain</span>
          <span style={{ fontSize: '0.75rem', color: C.brownL, fontFamily: 'system-ui' }}>
            · Built by <a href="https://github.com/nikkipandey-8599" target="_blank" rel="noreferrer" style={{ color: C.brown }}>Nikki Pandey</a> · MIT License · Free to use
          </span>
        </div>
        <div style={{ display: 'flex', gap: 20, flexWrap: 'wrap' }}>
          <a href="https://noteshub.tech/?utm_source=exambrain&utm_medium=referral&utm_campaign=footer" target="_blank" rel="noopener noreferrer" style={{fontSize:'0.82rem',color:C.accent,fontFamily:'system-ui'}}>NotesHub</a>
          <a href="/about.html" style={{ fontSize: '0.82rem', color: C.accent, fontFamily: 'system-ui' }}>About</a>
          <a href="/privacy.html" style={{ fontSize: '0.82rem', color: C.accent, fontFamily: 'system-ui' }}>Privacy</a>
          <a href="/terms.html" style={{ fontSize: '0.82rem', color: C.accent, fontFamily: 'system-ui' }}>Terms</a>
          <a href="/contact.html" style={{ fontSize: '0.82rem', color: C.accent, fontFamily: 'system-ui' }}>Contact</a>
          <button onClick={() => window.dispatchEvent(new Event('exambrain-analytics-settings'))} style={{ fontSize:'0.82rem',color:C.accent,background:'none',border:0 }}>Analytics settings</button>
          <a href="https://github.com/nikkipandey-8599/exambrain" target="_blank" rel="noreferrer" style={{ fontSize: '0.82rem', color: C.brownL, textDecoration: 'none', fontFamily: 'system-ui' }}>GitHub</a>
          <button onClick={onEnterApp} style={{ fontSize: '0.82rem', color: C.brownL, background: 'none', border: 'none', cursor: 'pointer', fontFamily: 'system-ui' }}>Try App</button>
        </div>
      </footer>
    </div>
  )
}
