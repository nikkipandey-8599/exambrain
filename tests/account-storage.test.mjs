import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'

// Exercise the actual storage service with an in-memory adapter.
// Browser IndexedDB transaction semantics still require browser testing.
const source = (await readFile(new URL('../src/services/db.js', import.meta.url), 'utf8'))
  .replace(/^import [^\r\n]*\r?\n/gm, '')
const databases = new Map()
function openDB(name) {
  if (databases.has(name)) return Promise.resolve(databases.get(name))
  const stores = Object.fromEntries(['sessions','notes','results'].map(n => [n,new Map()]))
  let seq = 0
  const get = async (n,id) => stores[n].get(id)
  const add = async (n,row) => {
    const id = row.id ?? ++seq
    if (stores[n].has(id)) throw Error('Duplicate')
    stores[n].set(id,{...row,id})
    return id
  }
  const all = async (n,index,key) => [...stores[n].values()].filter(r => index !== 'by-session' || r.sessionId === key)
  const db = {get,add,getAllFromIndex:all,
    transaction() { return {done:Promise.resolve(),objectStore(n) {return {
      get:id=>get(n,id),add:r=>add(n,r),
      delete:async id=>stores[n].delete(id),
      index:()=>({getAllKeys:async id=>(await all(n,'by-session',id)).map(r=>r.id)})
    }}}}
  }
  databases.set(name,db)
  return Promise.resolve(db)
}
const svc = await import('data:text/javascript;base64,'+Buffer.from(
  'const DB_NAME="test", DB_VERSION=1; const databasesForTest = new Map(); const openDB = '+openDB.toString().replaceAll('databases','databasesForTest')+';\n'+source
).toString('base64'))

test('local sessions are isolated by account',async()=>{
  await svc.saveSession('alice',{topic:'Private'})
  assert.equal((await svc.getAllSessions('alice')).length,1)
  assert.equal((await svc.getAllSessions('bob')).length,0)
})
test('unsigned access is rejected',async()=>{
  await assert.rejects(svc.getAllSessions(null),/Sign in/)
})
test('cloud recovery rejects foreign sessions and results and is idempotent',async()=>{
  const row={user_id:'carol',local_id:'legacy-1',created_at:'2026-01-01',topic:'Study'}
  const foreign={...row,user_id:'other',local_id:'foreign'}
  const results=[{user_id:'other',session_local_id:'legacy-1',answers:[{secret:true}]}]
  assert.equal(await svc.restoreCloudHistory('carol',[row,foreign],results),1)
  assert.equal(await svc.restoreCloudHistory('carol',[row],results),0)
  assert.equal((await svc.getAllSessions('carol')).length,1)
  assert.deepEqual(await svc.getResultsBySession('carol','legacy-1'),[])
})
test('deletion removes associated results only for the owning account',async()=>{
  const id=await svc.saveSession('dave',{topic:'Study'})
  await svc.saveResults('dave',id,[{isCorrect:true}])
  await svc.saveResults('eve',id,[{isCorrect:false}])
  await svc.deleteSession('dave',id)
  assert.equal((await svc.getResultsBySession('dave',id)).length,0)
  assert.equal((await svc.getResultsBySession('eve',id)).length,1)
})
