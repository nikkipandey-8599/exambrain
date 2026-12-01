import { useEffect, useRef } from 'react'

export function useKeyboard(handlers) {
  const latest = useRef(handlers)
  latest.current = handlers
  useEffect(() => {
    function onKey(e) {
      // Don't fire when typing in inputs
      if (e.defaultPrevented || e.isComposing || e.ctrlKey || e.metaKey || e.altKey || e.target?.closest?.('input, textarea, select, button, a, [contenteditable]:not([contenteditable="false"]), [role="dialog"]')) return
      const handler = latest.current[e.key] || latest.current[e.code]
      if (handler) { e.preventDefault(); handler(e) }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])
}
