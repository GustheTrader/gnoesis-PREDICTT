// The bet slip: pure reducer + localStorage persistence. Selections remember
// the price they were added at; the bet itself is priced by ProphetX's
// estimate when betting opens.
import type { Game, Market, Side, SlipSelection } from '../types'

export const SLIP_KEY = 'gnoesis.slip.v1'
export const MAX_SELECTIONS = 10

export function selectionId(gameId: string, market: string, selection: string): string {
  return `${gameId}|${market}|${selection}`
}

export function fromSide(game: Game, side: Side, now = Date.now(), market: Market = 'moneyline'): SlipSelection {
  return {
    id: selectionId(game.id, market, side.code),
    game_id: game.id,
    game_title: game.title,
    market,
    selection: side.code,
    line: side.line ?? null,
    label: side.name,
    price: side.price,
    price_kind: side.price_source?.kind ?? null,
    price_venue: side.price_source?.venue_name ?? null,
    added_ms: now,
  }
}

export type SlipAction =
  | { type: 'toggle'; selection: SlipSelection }
  | { type: 'remove'; id: string }
  | { type: 'clear' }

/** Toggle adds or removes; one selection per game and market (picking the other side replaces it). */
export function slipReducer(state: SlipSelection[], action: SlipAction): SlipSelection[] {
  switch (action.type) {
    case 'toggle': {
      const sel = action.selection
      if (state.some(s => s.id === sel.id)) return state.filter(s => s.id !== sel.id)
      const rest = state.filter(s => !(s.game_id === sel.game_id && s.market === sel.market))
      return [...rest, sel].slice(-MAX_SELECTIONS)
    }
    case 'remove':
      return state.filter(s => s.id !== action.id)
    case 'clear':
      return []
  }
}

export function loadSlip(storage: Pick<Storage, 'getItem'> | undefined = globalThis.localStorage): SlipSelection[] {
  try {
    const raw = storage?.getItem(SLIP_KEY)
    const parsed: unknown = raw ? JSON.parse(raw) : []
    return Array.isArray(parsed)
      ? parsed
        .filter((s): s is SlipSelection => !!s && typeof s === 'object' && typeof (s as SlipSelection).id === 'string')
        .map(s => ({ ...s, market: s.market ?? 'moneyline', line: s.line ?? null }))
      : []
  } catch {
    return []
  }
}

export function saveSlip(slip: SlipSelection[], storage: Pick<Storage, 'setItem'> | undefined = globalThis.localStorage): void {
  try { storage?.setItem(SLIP_KEY, JSON.stringify(slip)) } catch { /* private mode: the slip lives for the visit */ }
}
