// Display helpers.

const CATEGORY_NAMES: Record<string, string> = {
  nfl: 'NFL', ncaaf: 'College Football', cfb: 'College Football', basketball: 'Basketball', nba: 'NBA',
  hockey: 'Hockey', nhl: 'NHL', baseball: 'Baseball', soccer: 'Soccer', tennis: 'Tennis', mma: 'MMA',
  boxing: 'Boxing', golf: 'Golf', motorsport: 'Motorsport', cricket: 'Cricket', esports: 'Esports', other: 'Other',
}

export function categoryName(key: string): string {
  return CATEGORY_NAMES[key] ?? key.replace(/[_-]+/g, ' ').replace(/\b\w/g, c => c.toUpperCase())
}

export function kickoff(ts: number | null, now = Date.now()): string {
  if (!ts) return 'Time TBC'
  const d = new Date(ts)
  const sameDay = new Date(now).toDateString() === d.toDateString()
  const time = d.toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' })
  if (sameDay) return `Today ${time}`
  return `${d.toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' })} ${time}`
}

export function ago(ms: number | null, now = Date.now()): string {
  if (!ms) return ''
  const s = Math.max(0, Math.round((now - ms) / 1000))
  if (s < 60) return `${s}s ago`
  if (s < 3600) return `${Math.round(s / 60)}m ago`
  return `${Math.round(s / 3600)}h ago`
}
