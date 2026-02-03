export function safeJsonParse(value, fallback) {
  try {
    if (typeof value === 'string') return JSON.parse(value)
    return value ?? fallback
  } catch {
    return fallback
  }
}

export function formatAddress(address) {
  if (!address || typeof address !== 'string' || address.length < 10) return ''
  return `${address.slice(0, 6)}...${address.slice(-4)}`
}

export function clampText(s, n) {
  const t = String(s ?? '').trim()
  if (t.length <= n) return t
  return t.slice(0, n)
}
