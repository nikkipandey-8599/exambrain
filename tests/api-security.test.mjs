import test from 'node:test'
import assert from 'node:assert/strict'
import { guard } from '../api/_auth.js'
import ocr from '../api/ocr.js'
import reply from '../api/review-reply.js'
import generate from '../api/generate.js'

function response() { return { code:200, headers:{}, setHeader(k,v){this.headers[k]=v}, status(code){this.code=code;return this}, json(data){this.data=data;return this} } }

test('API methods are restricted and responses are not cached', async()=>{
  for(const handler of [ocr,reply,generate]) { const res=response();await handler({method:'GET',headers:{}},res);assert.equal(res.code,405);assert.equal(res.headers.Allow,'POST');assert.equal(res.headers['Cache-Control'],'no-store') }
})

test('quota denial, outage and malformed responses fail closed',async()=>{
  const original=globalThis.fetch; const env={...process.env};
  Object.assign(process.env,{SUPABASE_URL:'https://example.supabase.co',SUPABASE_ANON_KEY:'test-anon'})
  try {
    for(const [i,payload,code] of [[1,{allowed:false,retry_after:15},429],[2,{},503],[3,null,503]]) {
      globalThis.fetch=async url=>String(url).endsWith('/auth/v1/user')?Response.json({id:'test'}):payload===null?new Response('',{status:500}):Response.json(payload)
      const res=response();const caller=await guard({headers:{authorization:'Bearer quota-test-'+i}},res);assert.equal(caller,null);assert.equal(res.code,code)
    }
  } finally {globalThis.fetch=original;for(const k of Object.keys(process.env))if(!(k in env))delete process.env[k];Object.assign(process.env,env)}
})

test('invalid OCR base64 is rejected without contacting provider',async()=>{
  const old=process.env.GROQ_API_KEY;process.env.GROQ_API_KEY='test';const original=globalThis.fetch;globalThis.fetch=async()=>{throw Error('Unexpected network request')}
  try {const res=response();await ocr({method:'POST',headers:{},body:{base64:'!bad',mimeType:'image/png'}},res);assert.equal(res.code,400)}finally{globalThis.fetch=original;if(old===undefined)delete process.env.GROQ_API_KEY;else process.env.GROQ_API_KEY=old}
})
