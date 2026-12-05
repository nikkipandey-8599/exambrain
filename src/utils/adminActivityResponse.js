export function activityErrorMessage(status){
 if(status===401)return 'Session expired. Sign out and sign in again.'
 if(status===403)return 'Administrator authorization failed. Check the configured administrator account UID.'
 if(status===503)return 'Activity service unavailable. Check the server environment variables and database configuration, then retry.'
 return 'Activity report could not be loaded. Please retry.'
}
export function validActivityReport(data){
 return !!data&&['active','returning','today'].every(k=>Number.isInteger(data[k])&&data[k]>=0)&&data.returning<=data.active&&data.today<=data.active&&Array.isArray(data.accounts)&&data.accounts.every(a=>a&&typeof a.id==='string'&&Number.isInteger(a.days)&&a.days>0&&typeof a.last==='string')
}

const nonnegative=n=>Number.isSafeInteger(n)&&n>=0
const date=s=>typeof s==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(s)
const series=rows=>Array.isArray(rows)&&rows.length===30&&rows.every((r,i)=>r&&date(r.day)&&nonnegative(r.count)&&(i===0||r.day>rows[i-1].day))
export function validAdminOverview(d){
 return Boolean(validActivityReport(d)&&d.registrations&&['total','today','month'].every(k=>nonnegative(d.registrations[k]))&&series(d.registrations.daily)&&series(d.dailyActivity)&&nonnegative(d.subscribers)&&d.reviews&&nonnegative(d.reviews.total)&&(d.reviews.average===null||(Number.isFinite(d.reviews.average)&&d.reviews.average>=0&&d.reviews.average<=5))&&d.feedback&&['yes','somewhat','no'].every(k=>nonnegative(d.feedback[k]))&&d.ai&&typeof d.ai==='object'&&!Array.isArray(d.ai)&&Object.entries(d.ai).every(([k,v])=>/^(exam|grade|other|groq|gemini|openrouter|cloudflare):(success|failure)$/.test(k)&&nonnegative(v))&&(d.aiFirstDay===null||date(d.aiFirstDay))&&nonnegative(d.quotaRows))
}
