import {useEffect,useState} from 'react'
import {getAllSessions} from '../services/db'
import useExamStore from '../store/examStore'
import {readReviewSchedule,recommendSessions,clearReviewSchedule} from '../utils/revisionSchedule.js'
export default function DailyRevision({user,setScreen}){
 const [sessions,setSessions]=useState([]),[schedule,setSchedule]=useState(()=>readReviewSchedule(user.id)),[status,setStatus]=useState('')
 const [now,setNow]=useState(Date.now)
 useEffect(()=>{let active=true;getAllSessions(user.id).then(s=>{if(active)setSessions(s)}).catch(()=>{if(active)setStatus('Saved study history unavailable.')});const timer=setInterval(()=>{setNow(Date.now());setSchedule(readReviewSchedule(user.id))},60000);return()=>{active=false;clearInterval(timer)}},[user.id])
 const recommended=recommendSessions(sessions,schedule,now)
 function review(session){const store=useExamStore.getState();if(store.isGenerating){setStatus('Wait for the current generation to finish.');return}if(store.answers.length&&!window.confirm('Start a new revision session? Current unsaved answers will be cleared.'))return;store.resetAll();store.setNotes(typeof session.notes==='string'?session.notes:'');store.setSessionId(session.id);store.setExamContent(session.examContent);setScreen('flashcards')}
 function clear(){if(!window.confirm('Clear local flashcard review dates? Saved study kits will remain.'))return;if(clearReviewSchedule(user.id)){setSchedule({});setStatus('Review dates cleared.')}else setStatus('Could not clear review dates.')}
 return <section className="card daily-revision"><div className="revision-heading"><div><h3>Today's revision</h3><p>Review a few cards before generating another study kit. No AI request needed.</p></div><a className="btn-secondary" style={{textDecoration:'none',width:'auto'}} href="/tools.html">Study tools</a></div>{recommended.length?<div className="revision-list">{recommended.map(({session,due})=><button key={session.id} className="btn-secondary" onClick={()=>review(session)}><span>{session.topic||'Saved study kit'}</span><span>{due} due →</span></button>)}</div>:<p>{sessions.length?'No saved cards are due right now.':'Generate your first kit or restore a saved session to begin.'}</p>}<details><summary>Revision settings</summary><p>Review dates are local to this browser and account; they are not cloud synced. The suggested schedule adjusts to your recall ratings.</p><button className="btn-secondary" onClick={clear}>Clear review dates</button></details>{status&&<p role="status">{status}</p>}</section>
}
