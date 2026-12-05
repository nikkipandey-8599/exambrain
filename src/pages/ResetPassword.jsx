import { useState } from 'react'
import { supabase } from '../services/supabase'

export default function ResetPassword({ ready, loading, onDone }) {
  const [password,setPassword] = useState('')
  const [confirm,setConfirm] = useState('')
  const [busy,setBusy] = useState(false)
  const [error,setError] = useState('')
  async function submit(e) {
    e.preventDefault()
    if (!ready || busy) return
    if (password.length < 8 || password !== confirm) {
      setError('Use at least 8 characters and make sure both passwords match.')
      return
    }
    setBusy(true); setError('')
    try {
      const {error} = await supabase.auth.updateUser({password})
      if (error) throw error
      onDone()
    } catch {
      setError('Could not update your password. Request a new recovery link or try again.')
    } finally { setBusy(false) }
  }
  return <main className="page" style={{maxWidth:480,margin:'2rem auto',padding:'1rem'}}>
    <div className="card">
      <h1>Reset password</h1>
      {loading ? <p>Checking recovery link…</p> : !ready ? <p>This recovery link is invalid or expired. Return to sign in and request a new link.</p> :
        <form onSubmit={submit} style={{display:'grid',gap:12,marginTop:16}}>
          <label>New password<input type="password" autoComplete="new-password" minLength={8} required value={password} onChange={e=>setPassword(e.target.value)} style={{display:'block',width:'100%'}} /></label>
          <label>Confirm password<input type="password" autoComplete="new-password" required value={confirm} onChange={e=>setConfirm(e.target.value)} style={{display:'block',width:'100%'}} /></label>
          {error && <p role="alert">{error}</p>}
          <button className="btn-primary" disabled={busy}>{busy?'Updating…':'Update password'}</button>
        </form>}
      {!loading && !ready && <a href="/">Return to ExamBrain</a>}
    </div>
  </main>
}
