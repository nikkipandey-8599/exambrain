
// api/generate.js
// ExamBrain AI endpoint
// Provider priority: OpenRouter -> Gemini -> Groq
//
// Request:  { messages, temperature?, max_tokens?, json? }
// Response: { choices: [{ message: { role, content } }], provider, model }

import { guard } from './_auth.js'
import {buildMetrics,recordMetrics} from './_metrics.js'
import { validExam, validGrade } from '../src/utils/aiValidation.js'

// vercel.json allows 120 seconds for this function.
// Keep a little time available for authentication and the response.
const TOTAL_BUDGET_MS = Math.max(5000, Math.min(
  Number(process.env.AI_TOTAL_BUDGET_MS) || 105000,
  110000
))

// Sequential fallback avoids spending multiple provider quotas at once.
const ATTEMPT_MS = Math.max(5000, Math.min(60000, Number(process.env.AI_ATTEMPT_TIMEOUT_MS) || 30000))

const MAX_PROMPT_CHARS = 60000
const MIN_OUTPUT_TOKENS = 256

const csv = (value, fallback) =>
  (value || fallback)
    .split(',')
    .map(s => s.trim())
    .filter(Boolean)

// Warm-instance cooldowns; not a distributed quota counter.
const cooldowns = new Map()
function providerError(response) {
  const error = new Error('Provider HTTP ' + response.status)
  error.status = response.status
  const raw = response.headers.get('retry-after')
  const seconds = Number(raw)
  const delay = raw && Number.isFinite(seconds) ? seconds * 1000 : Date.parse(raw || '') - Date.now()
  error.retryMs = Number.isFinite(delay) && delay > 0 ? delay : 60000
  return error
}

// ─────────────────────────────────────────────────────
// PROVIDERS
// ─────────────────────────────────────────────────────

const PROVIDERS = {
  cloudflare: {
    key: () => /^[a-f0-9]{32}$/i.test(process.env.CLOUDFLARE_ACCOUNT_ID || '') ? process.env.CLOUDFLARE_AI_TOKEN : undefined,
    models: () => csv(process.env.CLOUDFLARE_AI_MODELS, '@cf/meta/llama-3.1-8b-instruct-fast'),
    run: ctx => openAICompatible({
      ...ctx,
      url: 'https://api.cloudflare.com/client/v4/accounts/' + process.env.CLOUDFLARE_ACCOUNT_ID + '/ai/v1/chat/completions',
      headers: {}
    })
  },
  openrouter: {
    key: () => process.env.OPENROUTER_API_KEY,

    models: () =>
      csv(
        process.env.OPENROUTER_MODELS,
        'google/gemma-4-31b-it:free,nvidia/nemotron-3-ultra-550b-a55b:free,google/gemma-4-26b-a4b-it:free'
      ),

    run: ctx =>
      openAICompatible({
        ...ctx,
        url: 'https://openrouter.ai/api/v1/chat/completions',
        headers: {
          'HTTP-Referer': 'https://exambrain.me',
          'X-Title': 'ExamBrain'
        },
        extra: { reasoning: { effort: 'low' } }
      })
  },

  gemini: {
    key: () => process.env.GEMINI_API_KEY,

    models: () =>
      csv(
        process.env.GEMINI_MODEL,
        'gemini-3.5-flash-lite,gemini-3.1-flash-lite,gemini-3.6-flash'
      ),

    run: ctx => geminiNative(ctx)
  },

  groq: {
    key: () => process.env.GROQ_API_KEY,

    models: () =>
      csv(
        process.env.GROQ_MODEL,
        'openai/gpt-oss-120b'
      ),

    run: ctx =>
      openAICompatible({
        ...ctx,
        url: 'https://api.groq.com/openai/v1/chat/completions',
        headers: {},
        tokenParameter: 'max_completion_tokens',
        extra: /gpt-oss/i.test(ctx.model)
          ? { reasoning_effort: 'low' }
          : {}
      })
  }
}

// ─────────────────────────────────────────────────────
// OPENAI-COMPATIBLE PROVIDERS
// OpenRouter and Groq
// ─────────────────────────────────────────────────────

async function openAICompatible({
  url,
  headers,
  key,
  model,
  messages,
  temperature,
  max_tokens,
  json,
  signal,
  extra = {},
  tokenParameter = 'max_tokens'
}) {
  const hasOptionalParams =
    json || Object.keys(extra).length > 0

  const send = rich =>
    fetch(url, {
      method: 'POST',
      signal,
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${key}`,
        ...headers
      },
      body: JSON.stringify({
        model,
        messages,
        temperature,
        [tokenParameter]: max_tokens,
        ...(rich
          ? {
              ...extra,
              ...(json
                ? {
                    response_format: {
                      type: 'json_object'
                    }
                  }
                : {})
            }
          : {})
      })
    })

  let response = await send(true)

  // Retry without optional parameters if the model rejects them.
  if (
    hasOptionalParams &&
    (response.status === 400 || response.status === 422)
  ) {
    response = await send(false)
  }

  if (!response.ok) {
    throw providerError(response)
  }

  const data = await response.json()

  if (data?.error) {
    throw new Error(
      data.error.message || 'Provider returned an error'
    )
  }

  const choice = data?.choices?.[0]

  return {
    text: choice?.message?.content || '',
    finish: choice?.finish_reason
  }
}

// ─────────────────────────────────────────────────────
// GEMINI NATIVE API
// ─────────────────────────────────────────────────────

async function geminiNative({
  key,
  model,
  messages,
  temperature,
  max_tokens,
  json,
  signal
}) {
  const url =
    `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`

  const systemText = messages
    .filter(message => message.role === 'system')
    .map(message => String(message.content || ''))
    .join('\n')

  const requestBody = JSON.stringify({
    contents: messages
      .filter(message => message.role !== 'system')
      .map(message => ({
        role:
          message.role === 'assistant'
            ? 'model'
            : 'user',
        parts: [
          {
            text: String(message.content || '')
          }
        ]
      })),

    ...(systemText
      ? {
          systemInstruction: {
            parts: [{ text: systemText }]
          }
        }
      : {}),

    generationConfig: {
      temperature,
      maxOutputTokens: max_tokens,
      ...(json
        ? {
            responseMimeType: 'application/json'
          }
        : {})
    }
  })

  const send = () =>
    fetch(url, {
      method: 'POST',
      signal,
      headers: {
        'Content-Type': 'application/json',
        'x-goog-api-key': key
      },
      body: requestBody
    })

  let response = await send()


  if (!response.ok) {
    throw providerError(response)
  }

  const data = await response.json()
  const candidate = data?.candidates?.[0]

  return {
    text:
      candidate?.content?.parts
        ?.map(part => part.text || '')
        .join('') || '',

    finish:
      candidate?.finishReason === 'MAX_TOKENS'
        ? 'length'
        : candidate?.finishReason
  }
}

// ─────────────────────────────────────────────────────
// VALIDATE JSON RESPONSES
// ─────────────────────────────────────────────────────

function toValidJson(text) {
  const cleaned = String(text || '')
    .replace(/```json|```/gi, '')
    .trim()

  try {
    JSON.parse(cleaned)
    return cleaned
  } catch {
    const start = cleaned.indexOf('{')
    const end = cleaned.lastIndexOf('}')

    if (start !== -1 && end > start) {
      const extracted = cleaned.slice(start, end + 1)

      try {
        JSON.parse(extracted)
        return extracted
      } catch {
        return null
      }
    }

    return null
  }
}

// ─────────────────────────────────────────────────────
// BUILD PROVIDER ATTEMPTS
// ─────────────────────────────────────────────────────

function buildAttempts(request) {
  const order = csv(
    process.env.AI_PROVIDER_ORDER,
    'groq,gemini,openrouter,cloudflare'
  )

  const attempts = []

  for (const name of new Set(order)) {
    const provider = Object.hasOwn(PROVIDERS, name) ? PROVIDERS[name] : null

    // NVIDIA and unknown providers are not enabled.
    if (!provider) {
      console.warn(
        '[ExamBrain] Provider is not enabled:',
        name
      )
      continue
    }

    if (!provider.key()?.trim() || /^your_/i.test(provider.key())) {
      console.log(
        '[ExamBrain] Skipping provider: missing API key',
        name
      )
      continue
    }

    for (const model of new Set(provider.models())) {
      attempts.push({
        name,
        provider,
        model
      })
    }
  }

  console.log(
    '[ExamBrain] Provider attempt order:',
    attempts.map(
      attempt => `${attempt.name}/${attempt.model}`
    )
  )

  return attempts
}

// ─────────────────────────────────────────────────────
// RUN ONE ATTEMPT
// ─────────────────────────────────────────────────────

async function runAttempt(
  { name, provider, model },
  request,
  signal
) {
  const { text, finish } = await provider.run({
    ...request,
    max_tokens: Math.max(
      request.max_tokens,
      MIN_OUTPUT_TOKENS
    ),
    key: provider.key(),
    model,
    signal
  })

  if (!String(text || '').trim()) {
    throw new Error(
      finish === 'length'
        ? 'Output truncated (no content)'
        : 'Empty response'
    )
  }

  if (!request.json) {
    return text
  }

  if (finish === 'length') {
    throw new Error('Output truncated')
  }

  const valid = toValidJson(text)

  if (!valid) {
    throw new Error('Invalid JSON output')
  }

  const parsed = JSON.parse(valid)
  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) throw new Error('Expected JSON object')
  if (request.kind === 'exam' && !validExam(parsed)) throw new Error('Invalid exam schema')
  if (request.kind === 'grade' && !validGrade(parsed)) throw new Error('Invalid grade schema')
  return valid
}

// ─────────────────────────────────────────────────────
// STAGGERED PROVIDER FALLBACK
// ─────────────────────────────────────────────────────

async function raceAttempts(attempts, request, { deadlineAt }) {
  const failures = [], metrics = []
  for (const attempt of attempts) {
    const now = Date.now()
    if (deadlineAt - now < 1000) break
    const label = attempt.name + '/' + attempt.model
    if ((cooldowns.get(attempt.name) || 0) > now ||
        (cooldowns.get(label) || 0) > now) continue
    const controller = new AbortController()
    const timer = setTimeout(() => controller.abort(), Math.min(ATTEMPT_MS, deadlineAt - now))
    try {
      const content = await runAttempt(attempt, request, controller.signal)
      console.info('[ExamBrain] AI metric', JSON.stringify({provider:attempt.name, outcome:'success', ms:Date.now()-now}))
      metrics.push({provider:attempt.name,outcome:'success'})
      return { winner: { ...attempt, content }, failures, metrics }
    } catch (error) {
      const status = error.status
      if ([401, 402, 403, 429].includes(status)) {
        cooldowns.set(attempt.name, Date.now() + Math.min(86400000, Math.max(60000, error.retryMs || 0)))
      } else if (status === 404 || status === 400 || status === 422) {
        cooldowns.set(label, Date.now() + 300000)
      }
      console.info('[ExamBrain] AI metric', JSON.stringify({provider:attempt.name, outcome:'failure', status:status || null, ms:Date.now()-now}))
      metrics.push({provider:attempt.name,outcome:'failure'})
      failures.push(label + ': ' + (status || error.name || 'failed'))
    } finally {
      clearTimeout(timer)
    }
  }
  return { winner: null, failures, metrics }
}

// ─────────────────────────────────────────────────────
// API HANDLER
// ─────────────────────────────────────────────────────

export default async function handler(req, res) {
  const startedAt = Date.now()
  res.setHeader('Cache-Control', 'no-store')

  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST')
    return res.status(405).json({
      error: {
        message: 'Method not allowed'
      }
    })
  }

  const body = req.body || {}

  const messages = Array.isArray(body.messages)
    ? body.messages
    : []

  if (!messages.length || messages.length > 32 || messages.some(m => !m || typeof m.content !== 'string' || !m.content.trim())) {
    return res.status(400).json({
      error: {
        message: 'messages is required'
      }
    })
  }

  const totalChars = messages.reduce(
    (total, message) =>
      total + String(message?.content ?? '').length,
    0
  )

  if (totalChars > MAX_PROMPT_CHARS) {
    return res.status(413).json({
      error: {
        message: 'Request is too large.'
      }
    })
  }

  const request = {
    messages: messages.map(message => ({
      role:
        message.role === 'assistant' ||
        message.role === 'system'
          ? message.role
          : 'user',

      content: String(message.content ?? '')
    })),

    temperature: Math.min(
      Math.max(Number.isFinite(Number(body.temperature)) ? Number(body.temperature) : 0.3, 0),
      1
    ),

    max_tokens: Math.min(
      Math.max(
        parseInt(body.max_tokens, 10) || 4096,
        1
      ),
      8192
    ),

    kind: ['exam', 'grade'].includes(body.kind) ? body.kind : undefined,
    json: ['exam', 'grade'].includes(body.kind) || body.json !== false
  }

  const attempts = buildAttempts(request)

  if (!attempts.length) {
    console.error(
      '[ExamBrain] No AI provider available. Check API keys and provider settings.'
    )

    return res.status(500).json({
      error: {
        message: 'AI is not set up on the server yet.'
      }
    })
  }

  const caller = await guard(req, res)
  if (!caller) return

  const { winner, failures, metrics } = await raceAttempts(
    attempts,
    request,
    {
      // Leave time to send the response before Vercel's limit.
      deadlineAt:
        startedAt + TOTAL_BUDGET_MS - 1500
    }
  )

  await recordMetrics(buildMetrics(request.kind,!!winner,metrics))

  if (winner) {
    console.log('[ExamBrain] AI success:', {
      provider: winner.name,
      model: winner.model,
      ms: Date.now() - startedAt
    })

    return res.status(200).json({
      choices: [
        {
          message: {
            role: 'assistant',
            content: winner.content
          }
        }
      ],
      provider: winner.name,
      model: winner.model
    })
  }

  console.error(
    '[ExamBrain] All AI providers failed:',
    failures
  )

  res.setHeader('Retry-After', '60')
  return res.status(503).json({
    error: {
      message:
        'AI is busy right now. Please try again in a minute.'
    }
  })
}
