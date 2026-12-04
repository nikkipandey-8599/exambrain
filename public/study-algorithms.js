const stop=new Set('a an and are as at be been but by can could did do does for from had has have he her here him his how i if in into is it its may me more most my no not of on one or our out over she so some than that the their them then there these they this those through to too up us use was we were what when where which who will with would you your'.split(' '))
export function analyzeNotes(text){const source=String(text??'').trim().slice(0,15000);const words=s=>s.toLowerCase().match(/[\p{L}\p{N}]+/gu)||[];const counts=new Map();for(const w of words(source)){if(w.length<3||stop.has(w)||/^\p{N}+$/u.test(w))continue;counts.set(w,(counts.get(w)||0)+1)}const terms=[...counts].sort((a,b)=>b[1]-a[1]||a[0].localeCompare(b[0])).slice(0,12);const sentences=source.split(/(?<=[.!?])\s+|\n+/u).map(s=>s.trim()).filter(Boolean);const rank=sentences.map((s,i)=>{const unique=[...new Set(words(s))];return {s,i,score:unique.reduce((n,w)=>n+(counts.get(w)||0),0)/Math.sqrt(Math.max(1,words(s).length))}}).sort((a,b)=>b.score-a.score||a.i-b.i);const summary=rank.slice(0,Math.min(5,Math.max(1,Math.ceil(sentences.length/3)))).sort((a,b)=>a.i-b.i).map(x=>x.s);return {terms,summary}}
export function daysUntil(date,today=new Date()){if(!/^\d{4}-\d{2}-\d{2}$/.test(date))return null;const target=new Date(date+'T00:00:00Z');if(!Number.isFinite(target.getTime())||target.toISOString().slice(0,10)!==date)return null;const now=Date.UTC(today.getFullYear(),today.getMonth(),today.getDate());return Math.round((target.getTime()-now)/86400000)}

export function makeBlanks(text,max=10) {
  const source=String(text??'').slice(0,15000), result=[]
  const terms=analyzeNotes(source).terms.map(([word])=>word)
  const sentences=source.split(/(?<=[.!?])\s+|\n+/u).map(s=>s.trim()).filter(s=>s.length>=25&&s.length<=320)
  const seen=new Set()
  for(const sentence of sentences){
    const matches=[...sentence.matchAll(/[\p{L}\p{N}]+/gu)]
    const token=terms.map(term=>matches.find(m=>m[0].toLowerCase()===term)).find(Boolean)
    if(!token)continue
    const question=sentence.slice(0,token.index)+'_____ '+sentence.slice(token.index+token[0].length).trimStart()
    if(seen.has(question))continue
    seen.add(question);result.push({question,answer:token[0]})
    if(result.length>=Math.min(10,Math.max(1,max)))break
  }
  return result
}
export function blankMatches(input,answer){return String(input??'').normalize('NFKC').trim().toLowerCase()===String(answer??'').normalize('NFKC').trim().toLowerCase()}
