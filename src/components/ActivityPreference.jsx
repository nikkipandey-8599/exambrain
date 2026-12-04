import { useEffect,useState } from 'react'
import { supabase } from '../services/supabase'
export default function ActivityPreference({user}) {
 const key='exambrain-activity:'+user.id
 const [enabled,setEnabled]=useState(()=>{try{return localStorage.getItem(key)==='yes'}catch{return false}})
 const [status,setStatus]=useState('')
 const [clearing,setClearing]=useState(false)
 useEffect(()=>{if(!enabled)return;let active=true;async function record(){const day=new Date().toISOString().slice(0,10);const marker=key+':'+day;try{if(localStorage.getItem(marker))return;const {error}=await supabase.from('daily_account_activity').insert({user_id:user.id,activity_day:day});if(error&&error.code!=='23505')throw error;localStorage.setItem(marker,'1')}catch{if(active)setStatus('Activity reporting is currently unavailable. Study tools are unaffected.')}}record();const timer=setInterval(record,600000);return()=>{active=false;clearInterval(timer)}},[enabled,key,user.id])
 async function clearActivity(){setClearing(true);try{localStorage.setItem(key,'no');setEnabled(false);const {error}=await supabase.from('daily_account_activity').delete().eq('user_id',user.id);if(error)throw error;for(let i=localStorage.length-1;i>=0;i--){const k=localStorage.key(i);if(k?.startsWith(key+':'))localStorage.removeItem(k)}setStatus('Saved activity deleted. Reporting is off on this device.')}catch{setStatus('Could not confirm deletion. Please contact support.')}finally{setClearing(false)}}
 function change(e){const next=e.target.checked;try{localStorage.setItem(key,next?'yes':'no')}catch{}setEnabled(next);setStatus('')}
 return <details style={{margin:'0 1.25rem 1rem',fontSize:'.85rem',color:'var(--text-secondary)'}}><summary>Optional activity privacy settings</summary><label style={{display:'flex',gap:8,marginTop:8}}><input type="checkbox" checked={enabled} onChange={change}/> Share one account activity date per day with ExamBrain to help measure returning users. No notes, answers or email sent in these records.</label><p>Off by default; choice applies on this device. <a href="/privacy.html">Privacy policy</a></p><button className="btn-secondary" style={{width:'auto',marginTop:8}} disabled={clearing} onClick={clearActivity}>Delete my activity records</button>{status&&<p role="status">{status}</p>}</details>
}
