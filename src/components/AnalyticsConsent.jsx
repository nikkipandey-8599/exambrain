import { useEffect, useState } from 'react'
const KEY = 'exambrain-analytics-consent'
const ID = 'G-35EWS7SKY4'
function savedChoice() { try { return localStorage.getItem(KEY) || '' } catch { return '' } }
function sensitivePage() { return location.pathname.startsWith('/reset-password') || /(?:access_token|refresh_token|type=recovery|code=)/i.test(location.hash + location.search) }
function enableAnalytics() {
  if (sensitivePage()) return
  window['ga-disable-' + ID] = false
  if (window.__exambrainAnalyticsLoaded) return
  window.__exambrainAnalyticsLoaded = true
  window.dataLayer = window.dataLayer || []
  window.gtag = function () { window.dataLayer.push(arguments) }
  window.gtag('js', new Date())
  window.gtag('config', ID, { page_location: location.origin + location.pathname, page_referrer: '', allow_google_signals: false, allow_ad_personalization_signals: false, send_page_view: false })
  const script = document.createElement('script')
  script.async = true
  script.src = 'https://www.googletagmanager.com/gtag/js?id=' + ID
  script.onerror = () => { window.__exambrainAnalyticsLoaded=false; script.remove() }
  document.head.appendChild(script)
  window.gtag('event','page_view',{page_location:location.origin+location.pathname,page_referrer:''})
}
export default function AnalyticsConsent() {
  const [choice, setChoice] = useState(savedChoice)
  const [open, setOpen] = useState(() => !savedChoice())
  useEffect(() => {
    if (choice === 'yes' && !sensitivePage()) enableAnalytics()
    else window['ga-disable-' + ID] = true
  }, [choice])
  useEffect(() => {
    const show = () => setOpen(true)
    window.addEventListener('exambrain-analytics-settings', show)
    return () => window.removeEventListener('exambrain-analytics-settings', show)
  }, [])
  function choose(value) {
    try { localStorage.setItem(KEY, value) } catch {}
    window['ga-disable-' + ID] = value !== 'yes'
    setChoice(value)
    setOpen(false)
  }
  if (!open || sensitivePage()) return null
  return <aside aria-label="Optional analytics" style={{position:'fixed',bottom:80,left:16,right:16,maxWidth:420,zIndex:900,background:'var(--bg-card)',border:'1px solid var(--border-strong)',borderRadius:14,padding:16,boxShadow:'0 8px 24px var(--shadow)',font:'0.9rem/1.5 system-ui'}}>
    <strong>Help improve ExamBrain</strong>
    <p style={{margin:'8px 0'}}>Optional analytics helps us understand how the app is used. Declining does not affect study features. <a href="/privacy.html" style={{color:'var(--brand-500)'}}>Privacy policy</a></p>
    <div style={{display:'flex',gap:8,flexWrap:'wrap'}}><button className="btn-secondary" onClick={()=>choose('no')}>Decline</button><button className="btn-primary" style={{width:'auto'}} onClick={()=>choose('yes')}>Allow analytics</button></div>
  </aside>
}
