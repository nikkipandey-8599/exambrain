// Local backpressure only. Server quota checks remain authoritative.
export function retryDelayMs(header, fallbackSeconds = 30, now = Date.now()) {
  const raw = typeof header === 'string' ? header.trim() : ''
  const seconds = /^\d+(?:\.\d+)?$/.test(raw) ? Number(raw) : NaN
  const duration = Number.isFinite(seconds) ? seconds * 1000 : raw ? Date.parse(raw) - now : NaN
  return Math.min(86400000, Math.max(1000, Number.isFinite(duration) && duration > 0 ? duration : fallbackSeconds * 1000))
}
export function createRetryGate(clock = Date.now) {
  let blocked = null
  return {
    block(status, message, duration) {
      if (!Number.isFinite(duration) || duration <= 0) return
      const until = clock() + duration
      if (!blocked || until >= blocked.until) blocked = { status, message, until }
    },
    get() {
      if (!blocked || blocked.until <= clock()) { blocked = null; return null }
      return { ...blocked }
    },
    clear() { blocked = null }
  }
}
