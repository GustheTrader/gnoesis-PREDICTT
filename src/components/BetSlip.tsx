// The bet slip panel. Each selection shows its price and what a stake would
// return before fees. Placing a bet asks ProphetX for an estimate first; until
// betting opens the backend answers with the reason and the button says so.
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { api, ApiError } from '../api'
import { formatPct, formatUsd, parseStake, payout } from '../lib/odds'
import { useApp } from '../state'
import type { Market, SlipSelection } from '../types'

const MARKET_LABEL: Record<Market, string> = { moneyline: 'winner', spread: 'spread', total: 'total' }

function SlipRow({ sel }: { sel: SlipSelection }) {
  const { dispatch, account } = useApp()
  const [stakeText, setStakeText] = useState('10')
  const [message, setMessage] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const stake = parseStake(stakeText)
  const quote = stake ? payout(stake, sel.price) : null

  const place = async () => {
    if (!stake) return
    setBusy(true); setMessage(null)
    try {
      await api.estimate({ game_id: sel.game_id, market: sel.market, selection: sel.selection, line: sel.line, stake_usd: stake })
    } catch (e) {
      setMessage(e instanceof ApiError || e instanceof Error ? e.message : String(e))
    } finally {
      setBusy(false)
    }
  }

  return (
    <li className="slip-row">
      <div className="slip-row-head">
        <div>
          <div className="strong">{sel.label}</div>
          <div className="muted small">{sel.game_title} · {MARKET_LABEL[sel.market] ?? sel.market}</div>
        </div>
        <button type="button" className="link" aria-label={`Remove ${sel.label}`} onClick={() => dispatch({ type: 'remove', id: sel.id })}>✕</button>
      </div>
      <div className="slip-row-body">
        <label className="stake">
          <span>Stake $</span>
          <input inputMode="decimal" value={stakeText} onChange={e => setStakeText(e.target.value)} aria-invalid={!stake} />
        </label>
        <div className="slip-figures">
          <div>Price <strong>{formatPct(sel.price)}</strong>{sel.price_kind === 'indicative' ? '*' : ''}</div>
          <div>Returns <strong>{quote ? formatUsd(quote.payout) : '—'}</strong></div>
        </div>
      </div>
      {sel.price_kind === 'indicative' && (
        <div className="muted tiny">* indicative price from {sel.price_venue}. Your bet is priced by ProphetX when you place it.</div>
      )}
      <div className="muted tiny">Returns are before fees.</div>
      {account
        ? <button type="button" className="btn btn-primary" disabled={!stake || busy} onClick={() => void place()}>{busy ? 'Checking…' : 'Place bet'}</button>
        : <Link className="btn btn-primary" to="/account">Sign in to bet</Link>}
      {message && <div className="note small" role="status">{message}</div>}
    </li>
  )
}

export function BetSlip() {
  const { slip, dispatch, slipOpen, setSlipOpen } = useApp()
  return (
    <aside className={`slip ${slipOpen ? 'slip-open' : ''}`} aria-label="Bet slip">
      <div className="slip-head">
        <h2>Bet slip <span className="muted">({slip.length})</span></h2>
        <div className="row">
          {slip.length > 0 && <button type="button" className="link small" onClick={() => dispatch({ type: 'clear' })}>Clear</button>}
          <button type="button" className="link slip-close" aria-label="Close bet slip" onClick={() => setSlipOpen(false)}>✕</button>
        </div>
      </div>
      {slip.length === 0
        ? <p className="muted pad">Tap a price to add a pick.</p>
        : <ul className="slip-list">{slip.map(sel => <SlipRow key={sel.id} sel={sel} />)}</ul>}
    </aside>
  )
}
