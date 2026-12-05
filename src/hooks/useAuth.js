import { useState, useEffect } from 'react'
import { supabase, signOut as sbSignOut } from '../services/supabase'
import { clearAIRequestState } from '../services/gemini'
import useExamStore from '../store/examStore'
import { showToast } from '../components/Toast'

export function useAuth() {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)
  const [recovery, setRecovery] = useState(false)

  useEffect(() => {
    let active = true
    let previousId = null
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!active) return
      if (_event === 'PASSWORD_RECOVERY' && session) setRecovery(true)
      if (_event === 'SIGNED_OUT') { setRecovery(false); clearAIRequestState() }
      const next = session?.user ?? null
      if (previousId !== (next?.id ?? null)) {
        clearAIRequestState()
        useExamStore.getState().resetAll()
        previousId = next?.id ?? null
      }
      setUser(next)
      setLoading(false)
    })
    return () => { active = false; subscription.unsubscribe() }
  }, [])

  async function signOut() {
    try {
      const { error } = await sbSignOut()
      if (error) throw error
    } catch {
      showToast.error('Could not sign out. Please try again.')
    }
  }

  return { user, loading, signOut, recovery, finishRecovery: () => setRecovery(false) }
}
