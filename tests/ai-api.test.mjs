import test from 'node:test'
import assert from 'node:assert/strict'

test('AI endpoint validates input, authenticates, and skips throttled providers', async () => {
  const originalFetch = globalThis.fetch
  const env = { ...process.env }
  Object.assign(process.env, {
    SUPABASE_URL: 'https://example.supabase.co',
    SUPABASE_ANON_KEY: 'test-anon',
    OPENROUTER_API_KEY: 'test-router',
    GROQ_API_KEY: 'test-groq',
    AI_PROVIDER_ORDER: 'openrouter,groq',
    OPENROUTER_MODELS: 'test-a,test-b',
    GROQ_MODEL: 'test-c'
  })
  const calls = []
  globalThis.fetch = async (url) => {
    calls.push(String(url))
    if (url.endsWith('/auth/v1/user')) return Response.json({ id: 'test-user' })
    if (url.endsWith('/rest/v1/rpc/consume_ai_quota')) return Response.json({ allowed: true })
    if (url.includes('openrouter.ai')) return new Response('', { status: 429, headers: { 'Retry-After': '120' } })
    if (url.includes('api.groq.com')) return Response.json({ choices: [{ message: { content: '{"ok":true}' }, finish_reason: 'stop' }] })
    throw new Error('Unexpected fetch: ' + url)
  }
  function response() {
    return { code: 200, headers: {}, setHeader(k,v) { this.headers[k]=v }, status(code) { this.code=code; return this }, json(data) { this.data=data; return this } }
  }
  try {
    const { default: handler } = await import('../api/generate.js')
    const invalid = response()
    await handler({ method: 'POST', headers: {}, body: { messages: [null] } }, invalid)
    assert.equal(invalid.code, 400)
    assert.equal(calls.length, 0)
    const body = { messages: [{ role: 'user', content: 'test' }], max_tokens: 1024 }
    const anonymous = response()
    await handler({ method: 'POST', headers: {}, body }, anonymous)
    assert.equal(anonymous.code, 401)
    assert.equal(calls.length, 0)
    for (let i=0;i<2;i++) {
      const res = response()
      await handler({ method: 'POST', headers: { authorization: 'Bearer test-token' }, body }, res)
      assert.equal(res.code, 200)
      assert.equal(res.data.provider, 'groq')
    }
    assert.equal(calls.filter(u=>u.includes('openrouter.ai')).length, 1)
    assert.equal(calls.filter(u=>u.includes('api.groq.com')).length, 2)
  } finally {
    globalThis.fetch = originalFetch
    for (const k of Object.keys(process.env)) if (!(k in env)) delete process.env[k]
    Object.assign(process.env, env)
  }
})
