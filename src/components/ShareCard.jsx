import { useState } from 'react'
import { showToast } from './Toast'
import { Share2, Download, X } from 'lucide-react'
import { getScoreColor, getScoreLabel } from '../utils/helpers'

export default function ShareCard({ examContent, overallPct, mcqCorrect, mcqTotal, mcqAnswered=mcqTotal, topicData, onClose }) {
  const [sharing, setSharing] = useState(false)
  const scoreColor = getScoreColor(overallPct)
  const label = getScoreLabel(overallPct)

  async function handleShare(download = false) {
    setSharing(true)
    try {
      const { default: html2canvas } = await import('html2canvas')
      const el = document.getElementById('share-card-inner')
      const canvas = await html2canvas(el, {
        scale: 2, useCORS: true, backgroundColor: '#FFFDF2'
      })
      
      if (download) {
        const a = document.createElement('a')
        a.download = `ExamBrain-${examContent?.topic || 'Result'}.png`
        a.href = canvas.toDataURL()
        a.click()
      } else {
        const blob = await new Promise(resolve => canvas.toBlob(resolve, 'image/png'))
        if (!blob) throw new Error('Could not create result image')
        {
          const file = new File([blob], 'exambrain-result.png', { type: 'image/png' })
          if (navigator.share && navigator.canShare?.({ files: [file] })) {
            await navigator.share({
              title: `I scored ${overallPct}% on ExamBrain!`,
              text: `I practised ${examContent?.topic} and scored ${overallPct}% on ExamBrain. Try https://exambrain.me/`,
              files: [file]
            })
          } else {
            // Fallback: download
            const a = document.createElement('a')
            a.download = 'exambrain-result.png'
            a.href = canvas.toDataURL()
            a.click()
          }
        }
      }
    } catch (e) { if(e?.name!=='AbortError')showToast.error('Could not share or save your result. Please try again.') }
    finally { setSharing(false) }
  }

  const weakTopic = topicData?.[0]

  return (
    <div style={{
      position: 'fixed', inset: 0, zIndex: 300,
      background: 'rgba(0,0,0,0.8)',
      display: 'flex', flexDirection: 'column',
      alignItems: 'center', justifyContent: 'center',
      padding: '1.25rem', overflowY: 'auto'
    }}>
      {/* Card to capture */}
      <div id="share-card-inner" style={{
        width: '100%', maxWidth: 340, borderRadius: 20,
        background: 'linear-gradient(135deg, #FFFDF2 0%, #FAF6E4 100%)',
        border: '1px solid #E8E0C4',
        padding: '1.75rem', marginBottom: 16,
        fontFamily: 'Inter, sans-serif'
      }}>
        {/* Header */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: '1.5rem' }}>
          <img src="/icon-96.png" width={36} height={36} alt="ExamBrain" style={{borderRadius:8}} />
          <div>
            <p style={{ color: '#92400E', fontSize: 12, fontWeight: 600, letterSpacing: '0.05em' }}>EXAMBRAIN</p>
            <p style={{ color: '#5C4A1E', fontSize: 11 }}>AI Exam Prep</p>
          </div>
          <div style={{ marginLeft: 'auto', textAlign: 'right' }}>
            <p style={{ color: '#5C4A1E', fontSize: 11 }}>{new Date().toLocaleDateString()}</p>
          </div>
        </div>

        {/* Score */}
        <div style={{ textAlign: 'center', marginBottom: '1.5rem' }}>
          <div style={{ fontSize: 72, fontWeight: 800, color: scoreColor, lineHeight: 1 }}>
            {overallPct}%
          </div>
          <p style={{ fontSize: 18, fontWeight: 700, color: '#2C1F05', marginTop: 6 }}>
            {label.emoji} {label.label}
          </p>
          <p style={{ fontSize: 13, color: '#5C4A1E', marginTop: 4 }}>{examContent?.topic}</p>
        </div>

        {/* Stats row */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 8, marginBottom: '1.25rem' }}>
          {[
            ['✅', mcqCorrect, 'Correct'],
            ['❌', mcqAnswered - mcqCorrect, 'Wrong'],
            ['📊', mcqTotal ? `${Math.round((mcqCorrect/mcqTotal)*100)}%` : '—', 'MCQ']
          ].map(([e, v, l]) => (
            <div key={l} style={{ background: '#F3EDD0', borderRadius: 12, padding: '0.6rem', textAlign: 'center' }}>
              <p style={{ fontSize: 10, color: '#5C4A1E', marginBottom: 3 }}>{e} {l}</p>
              <p style={{ fontSize: 18, fontWeight: 700, color: '#2C1F05' }}>{v}</p>
            </div>
          ))}
        </div>

        {/* Topic bars */}
        {topicData?.slice(0, 3).map(t => (
          <div key={t.topic} style={{ marginBottom: 8 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
              <span style={{ fontSize: 11, color: '#5C4A1E' }}>{t.topic}</span>
              <span style={{ fontSize: 11, color: t.pct >= 70 ? '#22c55e' : '#f59e0b', fontWeight: 600 }}>{t.pct}%</span>
            </div>
            <div style={{ height: 4, background: '#E8E0C4', borderRadius: 99 }}>
              <div style={{ height: '100%', width: `${t.pct}%`, borderRadius: 99, background: t.pct >= 70 ? '#22c55e' : t.pct >= 40 ? '#f59e0b' : '#ef4444' }} />
            </div>
          </div>
        ))}

        {/* Footer */}
        <div style={{ marginTop: '1.25rem', paddingTop: '1rem', borderTop: '1px solid #E8E0C4', textAlign: 'center' }}>
          <p style={{ fontSize: 11, color: '#5C4A1E' }}>exambrain.me · AI-powered exam prep</p>
        </div>
      </div>

      {/* Action buttons */}
      <div style={{ display: 'flex', gap: 10, width: '100%', maxWidth: 340 }}>
        <button onClick={() => handleShare(false)} disabled={sharing} style={{
          flex: 2, padding: '0.85rem', borderRadius: 12, border: 'none',
          background: '#92400E', color: 'white', fontWeight: 600, fontSize: '0.9rem',
          display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, cursor: 'pointer'
        }}>
          <Share2 size={16} />{sharing ? 'Sharing…' : 'Share Result'}
        </button>
        <button onClick={() => handleShare(true)} disabled={sharing} style={{
          flex: 1, padding: '0.85rem', borderRadius: 12,
          border: '1px solid rgba(255,255,255,0.15)',
          background: 'transparent', color: '#FFFDF2', cursor: 'pointer',
          display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6, fontSize: '0.85rem'
        }}>
          <Download size={14} /> Save
        </button>
      </div>

      <button onClick={onClose} style={{
        marginTop: 12, background: 'none', border: 'none',
        color: '#FFFDF2', fontSize: '0.85rem', cursor: 'pointer',
        display: 'flex', alignItems: 'center', gap: 6
      }}>
        <X size={14} /> Close
      </button>
    </div>
  )
}
