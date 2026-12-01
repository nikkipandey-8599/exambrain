import { useState, useEffect } from 'react'
import { supabase, signOut as sbSignOut } from '../services/supabase'
import useExamStore from '../store/examStore'
import { showToast } from '../components/Toast'

export function useAuth() {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let active = true
    let previousId = null
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!active) return
      const next = session?.user ?? null
      if (previousId !== (next?.id ?? null)) {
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

  return { user, loading, signOut }
}
