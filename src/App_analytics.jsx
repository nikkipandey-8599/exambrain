
import { useState, useEffect, lazy, Suspense } from 'react'
import EmailPreference from './components/EmailPreference'
import ActivityPreference from './components/ActivityPreference'
import useExamStore from './store/examStore'
import AnalyticsConsent from './components/AnalyticsConsent'
import AppErrorBoundary from './components/AppErrorBoundary'
import Header from './components/Header'
import BottomNav from './components/BottomNav'
import InstallBanner from './components/InstallBanner'
import BadgeToast from './components/BadgeToast'
import Onboarding from './components/Onboarding'
import SyncBanner from './components/SyncBanner'
import { ToastProvider, showToast } from './components/Toast'
import Landing from './pages/Landing'








import { useStreak } from './hooks/useStreak'
import { useAuth } from './hooks/useAuth'
import { initPWATracking, trackTabView, resetAnalyticsSession } from './utils/analytics'

const AdminFeedback = lazy(() => import('./pages/AdminFeedback'))
const Home = lazy(() => import('./pages/Home_analytics'))
const Quiz = lazy(() => import('./pages/Quiz'))
const Flashcards = lazy(() => import('./pages/Flashcards'))
const Report = lazy(() => import('./pages/Report'))
const History = lazy(() => import('./pages/History'))
const Auth = lazy(() => import('./pages/Auth'))
const ResetPassword = lazy(() => import('./pages/ResetPassword'))
const ReviewSection = lazy(() => import('./components/ReviewSection'))

function LoadingScreen() {
  return <div role="status" aria-live="polite" style={{padding:'2rem',textAlign:'center',color:'var(--text-secondary)'}}>Loading ExamBrain…</div>
}

document.documentElement.setAttribute('data-theme', 'light')

export default function App() {
  return <AppErrorBoundary><Suspense fallback={<LoadingScreen />}><AppContent /><AnalyticsConsent /></Suspense></AppErrorBoundary>
}

function AppContent() {
  const examContent = useExamStore(s => s.examContent)
  const answers = useExamStore(s => s.answers)
  const [view, setView] = useState(() => /^\/app\/?$/.test(window.location.pathname) ? 'app' : 'landing')
  const [screen, setScreen] = useState('home')
  const [showAuth, setShowAuth] = useState(false)
  const [showSyncBanner, setShowSyncBanner] = useState(false)
  const [showOnboarding, setShowOnboarding] = useState(false)
  const [unseenReplies, setUnseenReplies] = useState(0)

  const { user, loading, signOut, recovery, finishRecovery } = useAuth()
  const [recoveryRoute, setRecoveryRoute] = useState(() => window.location.pathname === '/reset-password')
  const { streak, newBadge, recordStudy } = useStreak(user?.id)

  // Init PWA tracking once on mount
  useEffect(() => {
    initPWATracking()
  }, [])

  useEffect(() => {
    if (localStorage.getItem('exambrain-visited')) { setView('app'); if (!localStorage.getItem('exambrain-onboarded')) setShowOnboarding(true) }
  }, [])

  useEffect(() => {
    if (view === 'app' && !loading && !user) setShowAuth(true)
  }, [view, loading, user])

  useEffect(() => {
    setScreen('home')
    setUnseenReplies(0)
    setShowSyncBanner(false)
    if (user) {
      setShowAuth(false)
      setShowSyncBanner(true)
      resetAnalyticsSession() // reset dedup on new login
    }
  }, [user?.id])

  function navigate(s) {
    if(s!=='home' && useExamStore.getState().isGenerating){showToast.info('Your study kit is generating. Please stay on Notes until it finishes.');return}
    setScreen(s)
    trackTabView(s) // track every tab switch
  }

  function enterApp() {
    localStorage.setItem('exambrain-visited', '1')
    setView('app')
    if (!localStorage.getItem('exambrain-onboarded')) setShowOnboarding(true)
  }

  if (recoveryRoute || recovery) return <ResetPassword ready={recovery && !!user} loading={loading} onDone={() => {
    finishRecovery(); setRecoveryRoute(false); window.history.replaceState(null, '', '/'); setView('app')
  }} />

  if (view === 'landing') {
    return (
      <>
        <ToastProvider />
        <Landing onEnterApp={enterApp} />
      </>
    )
  }

  return (
    <div className="app-shell">
      <ToastProvider />

      {showAuth && <Auth onBack={() => {}} mandatory={true} />}

      {user && (
        <div key={user.id} className="study-shell">
          <div className="study-header"><Header
            streak={streak}
            onGoHome={() => { if(useExamStore.getState().isGenerating){showToast.info('Please wait for generation to finish.');return} if (/^\/app\/?$/.test(window.location.pathname)) window.history.replaceState(null, '', '/'); setView('landing') }}
            user={user}
            onSignOut={signOut}
            onShowAuth={() => setShowAuth(true)}
            onSettings={() => navigate('settings')}
          /></div>
          <div className="study-content">
          <InstallBanner hidden={screen === 'admin-feedback' || screen === 'settings'} />
          <BadgeToast badge={newBadge} />
          {showOnboarding && <Onboarding onDone={() => setShowOnboarding(false)} />}
          {showSyncBanner && <SyncBanner user={user} onMigrate={() => setShowSyncBanner(false)} />}

          <main>
            <section className="page account-settings" hidden={screen !== 'settings'} aria-labelledby="account-settings-title">
              <div className="account-settings-heading"><div><p className="settings-eyebrow">YOUR ACCOUNT</p><h1 id="account-settings-title">Account settings</h1><p>Choose what you share and how we stay in touch. Both options are voluntary.</p></div><button className="btn-secondary" onClick={()=>navigate('home')}>Back to Notes</button></div>
              <ActivityPreference key={user.id} user={user} />
              {screen === 'settings' && <EmailPreference key={'email-'+user.id} user={user} />}
              <div className="settings-links"><button className="btn-secondary" style={{width:'auto'}} onClick={()=>window.dispatchEvent(new Event('exambrain-analytics-settings'))}>Analytics settings</button><a href="/privacy.html">Privacy policy</a><a href="/contact.html">Get help</a></div>
            </section>
            <div key={screen} className="tab-page">
              <AppErrorBoundary key={screen}><Suspense fallback={<LoadingScreen />}>
              {screen === 'admin-feedback' && <AdminFeedback user={user} />}
              {screen === 'home'       && <Home setScreen={navigate} user={user} />}
              {screen === 'quiz' && (examContent ? <Quiz setScreen={navigate} user={user} /> : <StartStudy onStart={()=>navigate('home')} name="Quiz" />)}
              {screen === 'flashcards' && (examContent ? <Flashcards setScreen={navigate} user={user} /> : <StartStudy onStart={()=>navigate('home')} name="Flashcards" />)}
              {screen === 'report' && (examContent && answers.length ? <Report setScreen={navigate} onRecordStudy={recordStudy} user={user} /> : <StartStudy name="Report" onStart={()=>navigate(examContent ? 'quiz' : 'home')} report={!!examContent} />)}
              {screen === 'history'    && <History setScreen={navigate} user={user} />}
              {screen === 'reviews'    && <ReviewSection user={user} onUnseenChange={setUnseenReplies} />}
              </Suspense></AppErrorBoundary>
            </div>
          </main>
          </div>

          <BottomNav   screen={screen}   setScreen={navigate}   unseenReplies={unseenReplies}   user={user} />
        </div>
      )}
    </div>
  )
}

function StartStudy({name,onStart,report=false}) { return <section className="card" style={{margin:'1.25rem',padding:'2rem',textAlign:'center'}}><h2>{name} starts here</h2><p style={{margin:'1rem 0',color:'var(--text-secondary)'}}>{report?'Complete a quiz to see your results.':'Generate a study kit from your notes first. You can load sample notes to try it.'}</p><button className="btn-primary" style={{width:'auto'}} onClick={onStart}>{report?'Start quiz':'Go to Notes'}</button><p style={{marginTop:14}}><a href="/tools.html" style={{color:'var(--brand-500)'}}>Try no-AI study tools</a></p></section> }
