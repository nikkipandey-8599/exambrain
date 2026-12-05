import { useState } from 'react'
import { Cloud, CloudOff, Check, AlertCircle } from 'lucide-react'
import { cloudSaveSession, cloudSaveResults, cloudGetSessions, cloudGetResults } from '../services/supabase'
import { getAllSessions, getResultsBySession, restoreCloudHistory } from '../services/db'
import { showToast } from './Toast'

export default function SyncBanner({ user, onMigrate }) {
  const [syncing, setSyncing] = useState(false)
  const [synced, setSynced] = useState(false)

  async function handleSync() {
    if (!user || syncing) return
    setSyncing(true)
    try {
      const localSessions = await getAllSessions(user.id)
      const [cloudSessions, cloudResults] = await Promise.all([cloudGetSessions(user.id), cloudGetResults(user.id)])
      const restored = await restoreCloudHistory(user.id, cloudSessions, cloudResults)
      const cloudIds = new Set(cloudSessions.map(row => String(row.local_id)))

      const resultIds = new Set(cloudResults.filter(r => r.user_id === user.id).map(r => String(r.session_local_id)))
      let count = 0
      for (const session of localSessions) {
        if (session.examContent && typeof session.id === 'string' && !cloudIds.has(session.id)) {
          await cloudSaveSession(user.id, session.id, session)
          cloudIds.add(session.id)
          count++
        }
        if (typeof session.id === 'string' && cloudIds.has(session.id) && !resultIds.has(session.id)) {
          const results = await getResultsBySession(user.id, session.id)
          if (results.length > 0) await cloudSaveResults(user.id, session.id, results[results.length - 1].answers, { insertOnly: true })
        }
      }
      window.dispatchEvent(new Event('exambrain-history-updated'))
      setSynced(true)
      showToast.success(`Uploaded ${count}, restored ${restored} sessions.`)
      if (onMigrate) onMigrate()
    } catch (e) {
      showToast.error('Sync failed — check connection')
    } finally {
      setSyncing(false)
    }
  }

  if (synced) return null

  return (
    <div className="sync-banner animate-slideDown" style={{
      background: 'var(--bg-card)', border: '1px solid var(--border)',
      borderRadius: 12, padding: '0.75rem 1rem', margin: '0 1.25rem 1rem',
      display: 'flex', alignItems: 'center', gap: 10
    }}>
      <Cloud size={16} color="var(--brand-400)" style={{ flexShrink: 0 }} />
      <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', flex: 1, lineHeight: 1.4 }}>
        Back up and restore study sessions
      </p>
      <button
        onClick={handleSync}
        disabled={syncing}
        style={{
          background: 'var(--brand-500)', color: 'white', border: 'none',
          borderRadius: 8, padding: '0.35rem 0.75rem', fontSize: '0.78rem',
          fontWeight: 600, cursor: syncing ? 'not-allowed' : 'pointer', flexShrink: 0
        }}
      >
        {syncing ? 'Syncing…' : 'Sync Now'}
      </button>
    </div>
  )
}
