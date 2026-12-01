import AdminFeedback from './pages/AdminFeedback'
import { useState, useEffect } from 'react'
import Header from './components/Header'
import BottomNav from './components/BottomNav'
import InstallBanner from './components/InstallBanner'
import BadgeToast from './components/BadgeToast'
import Onboarding from './components/Onboarding'
import SyncBanner from './components/SyncBanner'
import { ToastProvider } from './components/Toast'
import Landing from './pages/Landing'
import Home from './pages/Home_analytics'
import Quiz from './pages/Quiz'
import Flashcards from './pages/Flashcards'
import Report from './pages/Report'
import History from './pages/History'
import Auth from './pages/Auth'
import ResetPassword from './pages/ResetPassword'
import ReviewSection from './components/ReviewSection'
import { useStreak } from './hooks/useStreak'
import { useAuth } from './hooks/useAuth'
import { initPWATracking, trackTabView, resetAnalyticsSession } from './utils/analytics'

document.documentElement.setAttribute('data-theme', 'light')

export default function App() {
  const [view, setView] = useState('landing')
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
    if (localStorage.getItem('exambrain-visited')) setView('app')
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
    <div style={{ maxWidth: 540, margin: '0 auto', position: 'relative', minHeight: '100dvh', background: 'var(--bg)' }}>
      <ToastProvider />

      {showAuth && <Auth onBack={() => {}} mandatory={true} />}

      {user && (
        <div key={user.id}>
          <Header
            streak={streak}
            onGoHome={() => setView('landing')}
            user={user}
            onSignOut={signOut}
            onShowAuth={() => setShowAuth(true)}
          />
          <InstallBanner />
          <BadgeToast badge={newBadge} />
          {showOnboarding && <Onboarding onDone={() => setShowOnboarding(false)} />}
          {showSyncBanner && <SyncBanner user={user} onMigrate={() => setShowSyncBanner(false)} />}

          <main>
            <div key={screen} className="tab-page">
              {screen === 'admin-feedback' && <AdminFeedback user={user} />}
              {screen === 'home'       && <Home setScreen={navigate} user={user} />}
              {screen === 'quiz'       && <Quiz setScreen={navigate} user={user} />}
              {screen === 'flashcards' && <Flashcards setScreen={navigate} />}
              {screen === 'report'     && <Report setScreen={navigate} onRecordStudy={recordStudy} user={user} />}
              {screen === 'history'    && <History setScreen={navigate} user={user} />}
              {screen === 'reviews'    && <ReviewSection user={user} onUnseenChange={setUnseenReplies} />}
            </div>
          </main>

          <BottomNav   screen={screen}   setScreen={navigate}   unseenReplies={unseenReplies}   user={user} />
        </div>
      )}
    </div>
  )
}
