const stop=new Set('a an and are as at be been but by can could did do does for from had has have he her here him his how i if in into is it its may me more most my no not of on one or our out over she so some than that the their them then there these they this those through to too up us use was we were what when where which who will with would you your'.split(' '))
export function analyzeNotes(text){const source=String(text??'').trim().slice(0,15000);const words=s=>s.toLowerCase().match(/[\p{L}\p{N}]+/gu)||[];const counts=new Map();for(const w of words(source)){if(w.length<3||stop.has(w)||/^\p{N}+$/u.test(w))continue;counts.set(w,(counts.get(w)||0)+1)}const terms=[...counts].sort((a,b)=>b[1]-a[1]||a[0].localeCompare(b[0])).slice(0,12);const sentences=source.split(/(?<=[.!?])\s+|\n+/u).map(s=>s.trim()).filter(Boolean);const rank=sentences.map((s,i)=>{const unique=[...new Set(words(s))];return {s,i,score:unique.reduce((n,w)=>n+(counts.get(w)||0),0)/Math.sqrt(Math.max(1,words(s).length))}}).sort((a,b)=>b.score-a.score||a.i-b.i);const summary=rank.slice(0,Math.min(5,Math.max(1,Math.ceil(sentences.length/3)))).sort((a,b)=>a.i-b.i).map(x=>x.s);return {terms,summary}}
export function daysUntil(date,today=new Date()){if(!/^\d{4}-\d{2}-\d{2}$/.test(date))return null;const target=new Date(date+'T00:00:00Z');if(!Number.isFinite(target.getTime())||target.toISOString().slice(0,10)!==date)return null;const now=Date.UTC(today.getFullYear(),today.getMonth(),today.getDate());return Math.round((target.getTime()-now)/86400000)}

// Join wrapped prose while avoiding standalone headings and numbered fragments.
export function practiceSentences(text){
 const blocks=String(text??'').slice(0,15000).replace(/\r/g,'').split(/\n\s*\n/u);
 return blocks.flatMap(block=>{
  const lines=block.split('\n').map(s=>s.trim()).filter(Boolean);
  const kept=lines.filter((line,i)=>{
   if(/^(?:#{1,6}\s|(?:\d+\.)+\s*\d*\s*[A-Z])/u.test(line)&&!/[.!?]$/u.test(line))return false;
   if(i===0&&lines.length>1&&!/[.!?]$/u.test(line)&&line.split(/\s+/u).length<=4&&/^\p{Lu}/u.test(lines[i+1]))return false;
   return true
  });
  return kept.join(' ').split(/(?<=[.!?])\s+/u).map(s=>s.trim()).filter(s=>s.length>=35&&s.length<=320&&/[.!?]$/u.test(s)&&! /^\s*(?:\d+[.)]|\p{N}+\s)/u.test(s)&&(s.match(/\p{L}+/gu)||[]).length>=7)
 })
}
export function makeBlanks(text,max=10) {
 const sentences=practiceSentences(text),result=[],seen=new Set(),used=new Set();
 const terms=analyzeNotes(sentences.join(' ')).terms.map(([word])=>word);
 for(const sentence of sentences){
  const matches=[...sentence.matchAll(/\p{L}[\p{L}\p{M}]*/gu)].filter(m=>m[0].length>=4&&!stop.has(m[0].toLowerCase()));
  const token=terms.map(term=>matches.find(m=>m[0].toLowerCase()===term&&!used.has(term)&&m.index>0)).find(Boolean)||matches.find(m=>m.index>0&&!used.has(m[0].toLowerCase()));
  if(!token)continue;
  const question=sentence.slice(0,token.index)+'_____'+sentence.slice(token.index+token[0].length);
  if(seen.has(question))continue;
  seen.add(question);used.add(token[0].toLowerCase());result.push({question,answer:token[0]});
  if(result.length>=Math.min(10,Math.max(1,max)))break;
 }
 return result
}
export function blankMatches(input,answer){return String(input??'').normalize('NFKC').trim().toLowerCase()===String(answer??'').normalize('NFKC').trim().toLowerCase()}

export function revisionCalendar(date,time,now=new Date()){
 const days=daysUntil(date,now);
 if(days===null||days<1||!/^(?:[01]\d|2[0-3]):[0-5]\d$/.test(time))return null;
 const [h,m]=time.split(':').map(Number),events=[];
 const stamp=d=>d.toISOString().replace(/[-:]/g,'').replace(/\.\d{3}Z$/,'Z');
 const stampNow=stamp(now);
 for(let i=0;i<days&&events.length<90;i++){
  const start=new Date(now.getFullYear(),now.getMonth(),now.getDate()+i,h,m,0,0);
  if(start.getTime()<=now.getTime()+600000)continue;
  const end=new Date(start.getTime()+25*60000);
  events.push(['BEGIN:VEVENT','UID:exambrain-revision-'+stamp(start)+'@exambrain.me','DTSTAMP:'+stampNow,'DTSTART:'+stamp(start),'DTEND:'+stamp(end),'SUMMARY:ExamBrain revision session','DESCRIPTION:Review your study material at https://exambrain.me/tools.html','URL:https://exambrain.me/tools.html','BEGIN:VALARM','TRIGGER:-PT10M','ACTION:DISPLAY','DESCRIPTION:Time to revise with ExamBrain','END:VALARM','END:VEVENT'].join('\r\n'));
 }
 return events.length?{count:events.length,ics:['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//ExamBrain//Revision Planner//EN','CALSCALE:GREGORIAN',...events,'END:VCALENDAR',''].join('\r\n')}:null
}
