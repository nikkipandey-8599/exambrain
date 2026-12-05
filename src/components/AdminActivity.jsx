import {useEffect,useState} from 'react'
import {authHeaders} from '../utils/authHeader'
import {activityErrorMessage,validActivityReport} from '../utils/adminActivityResponse.js'
export default function AdminActivity({refreshKey=0,onLoadingChange}){
 const [data,setData]=useState(null),[error,setError]=useState(''),[loading,setLoading]=useState(true),[updated,setUpdated]=useState(null),[retry,setRetry]=useState(0)
 useEffect(()=>{
  const controller=new AbortController();let current=true
  const timer=setTimeout(()=>controller.abort(),20000)
  async function load(){
   setLoading(true);onLoadingChange?.(true);setError('')
   try{
    const headers=await authHeaders()
    if(controller.signal.aborted)throw Error('Activity request timed out. Please retry.')
    const res=await fetch('/api/admin-activity',{headers,cache:'no-store',signal:controller.signal})
    if(!res.ok)throw Error(activityErrorMessage(res.status))
    const report=await res.json()
    if(!validActivityReport(report))throw Error('Invalid activity report. Please retry.')
    if(current){setData(report);setUpdated(new Date())}
   }catch(e){if(current){setData(null);setUpdated(null);setError(controller.signal.aborted?'Activity request timed out. Please retry.':e.message||'Activity report unavailable.')}}
   finally{clearTimeout(timer);if(current){setLoading(false);onLoadingChange?.(false)}}
  }
  void load()
  return()=>{current=false;clearTimeout(timer);controller.abort()}
 },[refreshKey,retry,onLoadingChange])
 return <section className="card" style={{marginBottom:'1rem'}} aria-busy={loading}>
  <div style={{display:'flex',gap:12,alignItems:'center',justifyContent:'space-between',flexWrap:'wrap'}}><h2>Returning users · 30 days</h2><button className="btn-secondary" style={{width:'auto'}} onClick={()=>setRetry(n=>n+1)} disabled={loading}>{loading?'Loading…':'Refresh activity'}</button></div>
  <p style={{color:'var(--text-secondary)',margin:'.5rem 0'}}>Opt-in account activity only, measured in UTC. Not total registered users.</p>
  {loading&&<p role="status">Loading activity…</p>}{error&&<p role="alert" style={{margin:'.7rem 0'}}>{error}</p>}
  {data&&!loading&&<><div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(110px,1fr))',gap:8,margin:'1rem 0'}}>{[['Active accounts',data.active],['Returned on 2+ days',data.returning],['Active today (UTC)',data.today]].map(([label,value])=><div key={label} style={{border:'1px solid var(--border)',borderRadius:10,padding:'.75rem',textAlign:'center'}}><strong style={{display:'block',fontSize:'1.5rem',color:'var(--brand-500)'}}>{value}</strong><span style={{fontSize:'.8rem'}}>{label}</span></div>)}</div>
  {data.truncated&&<p>Partial report: row limit reached.</p>}
  {data.accounts.length===0?<p>No opted-in activity recorded in this period.</p>:<details><summary>Most active accounts (up to 50)</summary><div style={{overflowX:'auto'}}><table style={{width:'100%',textAlign:'left',fontSize:'.85rem'}}><thead><tr><th>Account ID</th><th>Days</th><th>Last seen UTC</th></tr></thead><tbody>{data.accounts.map(a=><tr key={a.id}><td>{a.id}</td><td>{a.days}</td><td>{a.last}</td></tr>)}</tbody></table></div></details>}
  <p role="status" style={{fontSize:'.75rem',color:'var(--text-secondary)',marginTop:10}}>Activity updated at {updated?.toLocaleTimeString('en-IN')}</p></>}
 </section>
}
