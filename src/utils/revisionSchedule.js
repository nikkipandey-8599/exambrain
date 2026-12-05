const DAY=86400000
export function cardKey(sessionId,cardId){return JSON.stringify([String(sessionId),String(cardId)])}
export function isDue(entry,now=Date.now()){return !entry||!Number.isFinite(entry.due)||entry.due<=now}
export function nextReview(previous,rating,now=Date.now()){
  const level=Number.isInteger(previous?.level)?Math.max(0,Math.min(5,previous.level)):0
  if(rating==='again')return {level:0,due:now+600000}
  if(rating==='hard')return {level:Math.max(0,level-1),due:now+DAY}
  if(rating==='good'){const next=Math.min(5,level+1);return {level:next,due:now+[0,1,3,7,14,30][next]*DAY}}
  throw Error('Invalid recall rating')
}
function storageKey(userId){if(typeof userId!=='string'||!userId.trim())throw Error('Sign in required');return 'exambrain-revision-v1:'+userId}
export function readReviewSchedule(userId,storage=globalThis.localStorage){
  try{const value=JSON.parse(storage.getItem(storageKey(userId))||'{}');return value&&typeof value==='object'&&!Array.isArray(value)?value:{}}catch{return {}}
}
export function saveReviewRating(userId,sessionId,cardId,rating,storage=globalThis.localStorage,now=Date.now()){
  if(sessionId==null||cardId==null)throw Error('Missing saved card')
  const entries=readReviewSchedule(userId,storage),key=cardKey(sessionId,cardId)
  if(!isDue(entries[key],now))return entries
  entries[key]=nextReview(entries[key],rating,now);storage.setItem(storageKey(userId),JSON.stringify(entries));return entries
}
export function removeSessionSchedule(userId,sessionId,storage=globalThis.localStorage){try{const entries=readReviewSchedule(userId,storage);for(const key of Object.keys(entries)){try{if(JSON.parse(key)[0]===String(sessionId))delete entries[key]}catch{delete entries[key]}}storage.setItem(storageKey(userId),JSON.stringify(entries))}catch{}}
export function clearReviewSchedule(userId,storage=globalThis.localStorage){try{storage.removeItem(storageKey(userId));return true}catch{return false}}
export function recommendSessions(sessions,schedule,now=Date.now()){
  return sessions.filter(s=>typeof s.id==='string'&&Array.isArray(s.examContent?.flashcards)&&s.examContent.flashcards.length&&Array.isArray(s.examContent?.quiz)&&s.examContent.quiz.length).map(s=>({session:s,due:s.examContent.flashcards.filter(c=>isDue(schedule[cardKey(s.id,c.id)],now)).length})).filter(s=>s.due>0).sort((a,b)=>b.due-a.due||(a.session.score??100)-(b.session.score??100)||String(b.session.createdAt).localeCompare(String(a.session.createdAt))).slice(0,3)
}
