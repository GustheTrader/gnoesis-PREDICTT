// Small shared pieces: the betting banner, price buttons and game cards.
import { Link } from 'react-router-dom'
import { formatAmerican, formatPct } from '../lib/odds'
import { categoryName, kickoff } from '../lib/format'
import { fromSide, selectionId } from '../lib/slip'
import { useApp } from '../state'
import type { BettingState, Game, Market, Side } from '../types'

export function BettingBanner({ betting }: { betting: BettingState | null | undefined }) {
  if (!betting || betting.available) return null
  return (
    <div className="banner" role="status">
      <strong>Preview.</strong> {betting.message} Browse games and build your slip in the meantime.
    </div>
  )
}

export function StatusPill({ status }: { status: Game['status'] }) {
  return <span className={`pill pill-${status}`}>{status === 'live' ? '● Live' : status === 'final' ? 'Final' : 'Upcoming'}</span>
}

export function PriceButton({ game, side, market = 'moneyline' }: { game: Game; side: Side; market?: Market }) {
  const { slip, dispatch, setSlipOpen } = useApp()
  const id = selectionId(game.id, market, side.code)
  const picked = slip.some(s => s.id === id)
  const disabled = side.price === null || game.status === 'final'
  const indicative = side.price_source?.kind === 'indicative'
  return (
    <button
      type="button"
      className={`price ${picked ? 'price-picked' : ''}`}
      disabled={disabled}
      aria-pressed={picked}
      title={side.price_source ? `${indicative ? 'Indicative price from' : 'Price from'} ${side.price_source.venue_name}` : 'No price yet'}
      onClick={() => { dispatch({ type: 'toggle', selection: fromSide(game, side, Date.now(), market) }); if (!picked) setSlipOpen(true) }}
    >
      <span className="price-name">{side.name}</span>
      <span className="price-odds">{formatAmerican(side.american)}</span>
      <span className="price-pct">{formatPct(side.price)}{indicative ? '*' : ''}</span>
    </button>
  )
}

export function GameCard({ game }: { game: Game }) {
  const indicative = game.moneyline.some(s => s.price_source?.kind === 'indicative')
  return (
    <article className="card game-card">
      <header className="game-card-head">
        <span className="muted">{categoryName(game.category)}{game.league ? ` · ${game.league}` : ''}</span>
        <StatusPill status={game.status} />
      </header>
      <Link to={`/game/${encodeURIComponent(game.id)}`} className="game-title">{game.title}</Link>
      <div className="muted small">{kickoff(game.start_ts)}</div>
      <div className="prices">
        {game.moneyline.map(side => <PriceButton key={side.code} game={game} side={side} />)}
      </div>
      {indicative && <div className="muted tiny">* indicative price from another exchange</div>}
      {game.price_note && <div className="muted tiny">No price: {game.price_note}.</div>}
    </article>
  )
}

export function Loading({ what = 'Loading' }: { what?: string }) {
  return <div className="muted pad">{what}…</div>
}

export function ErrorNote({ error }: { error: unknown }) {
  return <div className="error pad">{error instanceof Error ? error.message : String(error)}</div>
}
