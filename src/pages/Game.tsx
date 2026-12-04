import { Link, useParams } from 'react-router-dom'
import { api } from '../api'
import { BettingBanner, ErrorNote, Loading, PriceButton, StatusPill } from '../components/ui'
import { ago, categoryName, kickoff } from '../lib/format'
import { useFetch } from '../lib/useFetch'
import type { Game, LineQuote, Market } from '../types'

function LineMarket({ title, game, quote, market }: { title: string; game: Game; quote: LineQuote | null; market: Market }) {
  return (
    <section className="card">
      <h2 className="section-title">{title}</h2>
      {!quote || quote.sides.length === 0
        ? <p className="muted small">Not offered yet.</p>
        : (
          <>
            <div className="prices">{quote.sides.map(side => <PriceButton key={side.code} game={game} side={side} market={market} />)}</div>
            {quote.price_note && <p className="muted tiny">No price: {quote.price_note}.</p>}
            {quote.kind === 'indicative' && !quote.price_note && (
              <p className="muted tiny">* Indicative line from {quote.venue_name}. ProphetX prices your bet when you place it.</p>
            )}
          </>
        )}
    </section>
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
      <LineMarket title="Spread" game={game} quote={game.spread} market="spread" />
      <LineMarket title="Total" game={game} quote={game.total} market="total" />
      <p className="muted tiny">Prices updated {ago(game.as_of_ms)}.</p>
    </div>
  )
}
