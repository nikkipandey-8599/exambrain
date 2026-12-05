import { Download, X } from 'lucide-react'
import { usePWAInstall } from '../hooks/usePWAInstall'
export default function InstallBanner({hidden=false}) {
 const {showBanner,install,dismiss}=usePWAInstall()
 if(!showBanner||hidden)return null
 return <aside className="install-banner" aria-label="Install ExamBrain">
 <img src="/favicon-32.png" width="30" height="30" alt=""/>
 <div className="install-banner-copy"><strong>Install ExamBrain</strong><p>Quick access to saved study tools. AI needs internet.</p></div>
 <button type="button" className="btn-primary install-action" onClick={install}><Download size={15}/> Install</button>
 <button type="button" className="btn-ghost install-dismiss" onClick={dismiss} aria-label="Dismiss install banner"><X size={18}/></button>
 </aside>
}
