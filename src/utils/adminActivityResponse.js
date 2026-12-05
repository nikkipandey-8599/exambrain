export function activityErrorMessage(status){
 if(status===401)return 'Session expired. Sign out and sign in again.'
 if(status===403)return 'Administrator authorization failed. Check the configured administrator account UID.'
 if(status===503)return 'Activity service unavailable. Check the server environment variables and database configuration, then retry.'
 return 'Activity report could not be loaded. Please retry.'
}
export function validActivityReport(data){
 return !!data&&['active','returning','today'].every(k=>Number.isInteger(data[k])&&data[k]>=0)&&data.returning<=data.active&&data.today<=data.active&&Array.isArray(data.accounts)&&data.accounts.every(a=>a&&typeof a.id==='string'&&Number.isInteger(a.days)&&a.days>0&&typeof a.last==='string')
}
