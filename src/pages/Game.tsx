import { Link, useParams } from 'react-router-dom'
import { api } from '../api'
import { BettingBanner, ErrorNote, Loading, PriceButton, StatusPill } from '../components/ui'
import { formatAmerican } from '../lib/odds'
import { ago, categoryName, kickoff } from '../lib/format'
import { useFetch } from '../lib/useFetch'
import type { LineQuote } from '../types'

function LineRow({ label, quote, render }: { label: string; quote: LineQuote | null; render: (q: LineQuote) => string }) {
  return (
    <div className="line-row">
      <span className="muted">{label}</span>
      {quote
        ? <span>{render(quote)} <span className="muted">· {formatAmerican(quote.american)}{quote.kind === 'indicative' ? ` · indicative, ${quote.venue_name}` : ''}</span></span>
        : <span className="muted">not offered yet</span>}
    </div>
  )
}

export function GamePage() {
  const { id = '' } = useParams()
  const { data, error, loading } = useFetch(() => api.game(id), [id], 15_000)
  if (loading && !data) return <div className="page"><Loading what="Loading game" /></div>
  if (error && !data) return <div className="page"><ErrorNote error={error} /><Link to="/">Back to games</Link></div>
  if (!data) return null
  const { game, betting } = data
  return (
    <div className="page">
      <Link to={`/sports/${encodeURIComponent(game.category)}`} className="muted small">← {categoryName(game.category)}</Link>
      <header className="game-head">
        <div className="row between">
          <span className="muted">{game.league}</span>
          <StatusPill status={game.status} />
        </div>
        <h1>{game.title}</h1>
        <div className="muted">{kickoff(game.start_ts)}</div>
      </header>
      <BettingBanner betting={betting} />
      <section className="card">
        <h2 className="section-title">Winner</h2>
        <div className="prices">{game.moneyline.map(side => <PriceButton key={side.code} game={game} side={side} />)}</div>
        {game.moneyline.some(s => s.price_source?.kind === 'indicative') && (
          <p className="muted tiny">* Indicative: the best price on another exchange, shown for reference. ProphetX prices your bet when you place it.</p>
        )}
      </section>
      <section className="card">
        <h2 className="section-title">Lines</h2>
        <LineRow label="Spread" quote={game.spread} render={q => `${q.code ?? ''} ${q.line !== null && q.line > 0 ? '+' : ''}${q.line ?? ''}`} />
        <LineRow label="Total" quote={game.total} render={q => `Over ${q.line ?? ''}`} />
        <p className="muted tiny">Spread and total bets open with ProphetX betting.</p>
      </section>
      <p className="muted tiny">Prices updated {ago(game.as_of_ms)}.</p>
    </div>
  )
}
