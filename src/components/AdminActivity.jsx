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
 return <section className="admin-overview" aria-busy={loading}>
 <div className="admin-section-heading"><div><h2>Platform overview</h2><p>Registration totals and optional activity · UTC</p></div><button className="btn-secondary" onClick={()=>setRetry(n=>n+1)} disabled={loading}>{loading?'Loading…':'Refresh analytics'}</button></div>
 {loading&&<p role="status">Loading analytics…</p>}{error&&<p role="alert">{error}</p>}
 {data&&!loading&&<Overview data={data}/>}
 {updated&&!loading&&<p className="admin-note" role="status">Analytics updated at {updated.toLocaleTimeString('en-IN')}</p>}
 </section>
}
function Stat({label,value,detail}){return <div className="admin-stat"><span>{label}</span><strong>{value??'—'}</strong>{detail&&<small>{detail}</small>}</div>}
function DailyChart({title,rows=[]}){
 const max=Math.max(1,...rows.map(r=>r.count));const total=rows.reduce((s,r)=>s+r.count,0);
 return <div className="card admin-chart"><h3>{title}</h3><p className="admin-note">{total} total over 30 days</p><div className="admin-bars" aria-hidden="true">{rows.map(r=><div key={r.day} title={r.day+': '+r.count}><span style={{height:(r.count/max*100)+'%'}}/></div>)}</div><div className="admin-chart-labels"><span>{rows[0]?.day}</span><span>{rows.at(-1)?.day}</span></div><details><summary>Daily values</summary><div className="admin-table"><table><thead><tr><th>Date UTC</th><th>Count</th></tr></thead><tbody>{rows.map(r=><tr key={r.day}><td>{r.day}</td><td>{r.count}</td></tr>)}</tbody></table></div></details></div>
}
function Overview({data:d}){
 const reg=d.registrations||{},ai=d.ai||{},reviews=d.reviews||{},feedback=d.feedback||{};
 const requests=['exam','grade','other'].map(kind=>({kind,ok:ai[kind+':success']||0,fail:ai[kind+':failure']||0}));
 const success=requests.reduce((s,x)=>s+x.ok,0),fail=requests.reduce((s,x)=>s+x.fail,0);
 const rate=(n,k)=>k?Math.round(n/k*100)+'%':'—';
 return <>
 <div className="admin-metrics"><Stat label="Registered accounts" value={reg.total}/><Stat label="New today" value={reg.today}/><Stat label="New this month" value={reg.month}/><Stat label="Email subscribers" value={d.subscribers} detail="Opt-in only"/></div>
 <div className="admin-charts"><DailyChart title="New registrations" rows={reg.daily||[]}/><DailyChart title="Daily active accounts" rows={d.dailyActivity||[]}/></div>
 <section className="card admin-panel"><h2>User retention · 30 days</h2><p className="admin-note">Activity sharing is optional. These figures are not all registered users. Daily chart counts account-days, not unique users over the full period.</p><div className="admin-metrics"><Stat label="Active accounts" value={d.active}/><Stat label="Returned on 2+ days" value={d.returning}/><Stat label="Active today" value={d.today}/><Stat label="Returning share" value={rate(d.returning,d.active)}/></div>
 {d.accounts.length===0?<p className="admin-note">No opted-in activity recorded.</p>:<details><summary>Most active accounts (up to 50)</summary><div className="admin-table"><table><thead><tr><th>Account ID</th><th>Active days</th><th>Last seen UTC</th></tr></thead><tbody>{d.accounts.map(a=><tr key={a.id}><td>{a.id}</td><td>{a.days}</td><td>{a.last}</td></tr>)}</tbody></table></div></details>}</section>
 <section className="card admin-panel"><h2>AI reliability · 30 days</h2><p className="admin-note">Best-effort counts of authenticated generation and grading requests that reached provider fallback. Excludes rejected requests, OCR and unrecorded outcomes. {d.aiFirstDay?'Collection began '+d.aiFirstDay+'.':'No recorded outcomes yet; metrics begin with new requests.'}</p><div className="admin-metrics"><Stat label="Successful requests" value={success}/><Stat label="Failed requests" value={fail}/><Stat label="Success rate" value={rate(success,success+fail)}/><Stat label="Quota records retained" value={d.quotaRows} detail="Not a success count"/></div>
 <div className="admin-table"><table><thead><tr><th>Request type</th><th>Success</th><th>Failure</th></tr></thead><tbody>{requests.map(x=><tr key={x.kind}><td>{({exam:'Study kit',grade:'Grading',other:'Other'})[x.kind]}</td><td>{x.ok}</td><td>{x.fail}</td></tr>)}</tbody></table></div><h3>Provider attempts</h3><p className="admin-note">Fallback can cause several attempts per request; not token usage.</p><div className="admin-table"><table><thead><tr><th>Provider</th><th>Success</th><th>Failure</th></tr></thead><tbody>{['groq','gemini','openrouter','cloudflare'].map(p=><tr key={p}><td>{p}</td><td>{ai[p+':success']||0}</td><td>{ai[p+':failure']||0}</td></tr>)}</tbody></table></div></section>
 <section className="card admin-panel"><h2>Reviews & feedback overview</h2><div className="admin-metrics"><Stat label="Visible reviews" value={reviews.total}/><Stat label="Average rating / 5" value={reviews.average}/><Stat label="Helpful feedback" value={feedback.yes}/><Stat label="Total feedback" value={feedback.yes==null?null:feedback.yes+feedback.somewhat+feedback.no}/></div><p className="admin-note">All-time totals. Recent submissions appear below.</p></section>
 </>
}
