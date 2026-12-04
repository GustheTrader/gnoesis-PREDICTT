// The API contract with QS.terminal (terminal/backend/gnoesis_api.py, served at /api/gnoesis-predict/*, and
// accounts_api.py). Keep this file in step with those modules.

export type GameStatus = 'live' | 'upcoming' | 'final'

/** Where a price came from. Only `prophetx` is a price a Gnoesis bet can get;
 *  `indicative` is another exchange's price, shown for reference. */
export interface PriceSource {
  kind: 'prophetx' | 'indicative'
  venue: string | null
  venue_name: string | null
}

export type Market = 'moneyline' | 'spread' | 'total'

export interface Side {
  code: string                  // team code; OVER / UNDER for totals
  name: string                  // "Boston Celtics", "Boston Celtics -4.5", "Over 220.5"
  line?: number | null          // spreads and totals
  price: number | null          // 0–1, what one $1-payout contract costs
  american: number | null
  implied_pct: number | null
  price_source: PriceSource | null
}

/** The consensus spread or total (the rung nearest 50%), with both sides priced. */
export interface LineQuote {
  line: number | null
  code?: string | null          // spreads: the team the line is from
  venue: string
  venue_name: string
  kind: 'prophetx' | 'indicative'
  price: number | null
  american: number | null
  sides: Side[]                 // spread: team -X, opponent +X; total: Over, Under
  price_note: string | null
}

export interface Team {
  code: string | null
  name: string | null
}

export interface Game {
  id: string
  title: string
  league: string
  category: string
  start_ts: number | null
  status: GameStatus
  away: Team
  home: Team
  moneyline: Side[]
  spread: LineQuote | null
  total: LineQuote | null
  on_prophetx: boolean
  venues: string[]
  as_of_ms: number | null
  priced: boolean
  price_note: string | null     // why prices are hidden (e.g. a market too thin to show)
}

export interface BettingState {
  available: boolean
  code: string
  message: string
}

export interface GamesResponse {
  games: Game[]
  count: number
  categories: Record<string, number>
  featured: Game[]
  betting: BettingState
}

export interface GameResponse {
  game: Game
  betting: BettingState
}

export interface StatusResponse {
  betting: BettingState
  prophetx: { isv_configured: boolean; environment: string; games_on_prophetx: number }
  games: number
  data_error: string | null
  prices_note: string
}

export interface User {
  id: string
  email: string
  role: string
  status: 'active' | 'suspended' | 'closed'
  mfa_enabled: boolean
  created_ms: number
}

export interface AccountStep {
  id: 'signup' | 'prophetx_account' | 'kyc' | 'funding'
  done: boolean
  blocked_by?: string
}

export interface AccountResponse {
  user: User
  gnoesis_account: null | Record<string, unknown>
  steps: AccountStep[]
  betting: BettingState
}

export interface AuthStep {
  token: string
  mfa_required?: boolean
  mfa_setup?: { secret: string; otpauth_uri: string }
  user?: User
}

/** One selection on the bet slip (kept in localStorage). */
export interface SlipSelection {
  id: string                    // game id + market + selection
  game_id: string
  game_title: string
  market: Market
  selection: string             // outcome code, team code (spread) or OVER / UNDER
  line: number | null
  label: string
  price: number | null          // the price when added (indicative or ProphetX)
  price_kind: 'prophetx' | 'indicative' | null
  price_venue: string | null
  added_ms: number
}
