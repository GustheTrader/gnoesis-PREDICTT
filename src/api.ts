// The only module that talks to the backend (QS.terminal). Same-origin
// requests: the session is an HttpOnly cookie set by /api/auth/mfa.
import type {
  AccountResponse, AuthStep, GameResponse, GamesResponse, StatusResponse, User,
} from './types'

export class ApiError extends Error {
  constructor(public status: number, message: string) {
    super(message)
  }
}

function detailText(detail: unknown, status: number): string {
  if (typeof detail === 'string') return detail
  if (detail && typeof detail === 'object') {
    const d = detail as { message?: string; error?: string; reasons?: string[] }
    return [d.message ?? d.error, ...(d.reasons ?? [])].filter(Boolean).join(' — ') || `Request failed (${status})`
  }
  return `Request failed (${status})`
}

async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
  const res = await fetch(path, {
    ...init,
    credentials: 'same-origin',
    headers: { Accept: 'application/json', ...(init.body ? { 'Content-Type': 'application/json' } : {}), ...init.headers },
  })
  const body = await res.json().catch(() => ({}))
  if (!res.ok) throw new ApiError(res.status, detailText((body as { detail?: unknown }).detail, res.status))
  return body as T
}

const post = <T>(path: string, body: unknown) => request<T>(path, { method: 'POST', body: JSON.stringify(body) })

export const api = {
  status: () => request<StatusResponse>('/api/gnoesis-predict/status'),
  games: (params: { category?: string; status?: string } = {}) => {
    const q = new URLSearchParams(Object.entries(params).filter(([, v]) => v) as [string, string][])
    return request<GamesResponse>(`/api/gnoesis-predict/games${q.size ? `?${q}` : ''}`)
  },
  game: (id: string) => request<GameResponse>(`/api/gnoesis-predict/games/${encodeURIComponent(id)}`),
  account: () => request<AccountResponse>('/api/gnoesis-predict/account'),
  estimate: (leg: { game_id: string; market: string; selection: string; line: number | null; stake_usd: number }) =>
    post<unknown>('/api/gnoesis-predict/slip/estimate', leg),

  // Shared accounts (QS.terminal accounts_api): Gnoesis users sign up as gnoesis_user.
  signup: (body: { email: string; password: string; country: string; state: string | null }) =>
    post<AuthStep>('/api/auth/signup', { ...body, role: 'gnoesis_user', accept_terms: true, accept_privacy: true, accept_risk: true }),
  login: (email: string, password: string) => post<AuthStep>('/api/auth/login', { email, password }),
  mfa: (token: string, code: string) => post<{ user: User }>('/api/auth/mfa', { token, code }),
  logout: () => post<{ ok: boolean }>('/api/auth/logout', {}),
}
