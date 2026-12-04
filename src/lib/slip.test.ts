import { describe, expect, it } from 'vitest'
import { fromSide, loadSlip, MAX_SELECTIONS, saveSlip, slipReducer } from './slip'
import type { Game } from '../types'

const game = (id: string): Game => ({
  id, title: `Game ${id}`, league: 'NBA', category: 'basketball', start_ts: 1, status: 'upcoming',
  away: { code: 'BOS', name: 'Boston' }, home: { code: 'NYK', name: 'New York' },
  moneyline: [
    { code: 'BOS', name: 'Boston', price: 0.56, american: -128, implied_pct: 56,
      price_source: { kind: 'indicative', venue: 'kalshi', venue_name: 'Kalshi' } },
    { code: 'NYK', name: 'New York', price: 0.46, american: 117, implied_pct: 46,
      price_source: { kind: 'indicative', venue: 'kalshi', venue_name: 'Kalshi' } },
  ],
  spread: null, total: null, on_prophetx: false, venues: ['kalshi'], as_of_ms: 1, priced: true, price_note: null,
})

describe('slip', () => {
  it('toggles a selection on and off', () => {
    const g = game('g1')
    const sel = fromSide(g, g.moneyline[0], 5)
    const one = slipReducer([], { type: 'toggle', selection: sel })
    expect(one).toHaveLength(1)
    expect(one[0]).toMatchObject({ selection: 'BOS', price: 0.56, price_kind: 'indicative', price_venue: 'Kalshi' })
    expect(slipReducer(one, { type: 'toggle', selection: sel })).toEqual([])
  })

  it('keeps one side per game: picking the other side replaces it', () => {
    const g = game('g1')
    const s = slipReducer([], { type: 'toggle', selection: fromSide(g, g.moneyline[0]) })
    const t = slipReducer(s, { type: 'toggle', selection: fromSide(g, g.moneyline[1]) })
    expect(t.map(x => x.selection)).toEqual(['NYK'])
  })

  it('keeps one pick per game AND market: a spread and a winner can sit together', () => {
    const g = game('g1')
    const spread = { code: 'BOS', name: 'Boston -4.5', line: -4.5, price: 0.5, american: -100, implied_pct: 50,
      price_source: { kind: 'indicative' as const, venue: 'kalshi', venue_name: 'Kalshi' } }
    let s = slipReducer([], { type: 'toggle', selection: fromSide(g, g.moneyline[0]) })
    s = slipReducer(s, { type: 'toggle', selection: fromSide(g, spread, 1, 'spread') })
    expect(s.map(x => [x.market, x.selection, x.line])).toEqual([['moneyline', 'BOS', null], ['spread', 'BOS', -4.5]])
    const under = { ...spread, code: 'UNDER', name: 'Under 220.5', line: 220.5 }
    const over = { ...under, code: 'OVER', name: 'Over 220.5' }
    s = slipReducer(s, { type: 'toggle', selection: fromSide(g, over, 1, 'total') })
    s = slipReducer(s, { type: 'toggle', selection: fromSide(g, under, 1, 'total') })
    expect(s.filter(x => x.market === 'total').map(x => x.selection)).toEqual(['UNDER'])
  })

  it('reads slips saved before spreads existed as winner picks', () => {
    const old = [{ id: 'g|moneyline|BOS', game_id: 'g', game_title: 'G', market: undefined, selection: 'BOS', label: 'B',
      price: 0.5, price_kind: null, price_venue: null, added_ms: 1 }]
    const storage = { getItem: () => JSON.stringify(old) }
    expect(loadSlip(storage)[0]).toMatchObject({ market: 'moneyline', line: null })
  })

  it('caps the slip', () => {
    let s = slipReducer([], { type: 'clear' })
    for (let i = 0; i < MAX_SELECTIONS + 3; i++) {
      const g = game(`g${i}`)
      s = slipReducer(s, { type: 'toggle', selection: fromSide(g, g.moneyline[0]) })
    }
    expect(s).toHaveLength(MAX_SELECTIONS)
    expect(s[0].game_id).toBe('g3')
  })

  it('persists and ignores garbage', () => {
    const store = new Map<string, string>()
    const storage = { getItem: (k: string) => store.get(k) ?? null, setItem: (k: string, v: string) => void store.set(k, v) }
    const g = game('g1')
    saveSlip([fromSide(g, g.moneyline[0])], storage)
    expect(loadSlip(storage)).toHaveLength(1)
    store.set('gnoesis.slip.v1', '{not json')
    expect(loadSlip(storage)).toEqual([])
    store.set('gnoesis.slip.v1', JSON.stringify([{ nope: 1 }, null]))
    expect(loadSlip(storage)).toEqual([])
  })
})
