// Server-side operational counts only; never attach account IDs or prompt content.
export function buildMetrics(kind,winner,attempts){
 const metrics={[(kind==='exam'||kind==='grade'?kind:'other')+':'+(winner?'success':'failure')]:1};
 for(const a of attempts){if(!['groq','gemini','openrouter','cloudflare'].includes(a.provider)||!['success','failure'].includes(a.outcome))continue;const key=a.provider+':'+a.outcome;metrics[key]=Math.min(99,(metrics[key]||0)+1)}
 return metrics
}
export async function recordMetrics(metrics){
 const url=process.env.SUPABASE_URL||process.env.VITE_SUPABASE_URL,secret=process.env.SUPABASE_SERVICE_ROLE_KEY;
 if(!url||!secret)return;
 const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),750);
 try{const r=await fetch(url+'/rest/v1/rpc/exambrain_record_ai_metrics',{method:'POST',headers:{apikey:secret,Authorization:'Bearer '+secret,'Content-Type':'application/json'},body:JSON.stringify({p_metrics:metrics}),signal:controller.signal});if(!r.ok)console.warn('[ExamBrain] Aggregate AI metrics unavailable')}
 catch{console.warn('[ExamBrain] Aggregate AI metrics unavailable')}finally{clearTimeout(timer)}
}
