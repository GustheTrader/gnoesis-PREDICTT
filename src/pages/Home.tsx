import { Link } from 'react-router-dom'
import { api } from '../api'
import { BettingBanner, ErrorNote, GameCard, Loading } from '../components/ui'
import { categoryName } from '../lib/format'
import { useFetch } from '../lib/useFetch'

export function Home() {
  const { data, error, loading } = useFetch(() => api.games(), [], 20_000)
  const categories = Object.entries(data?.categories ?? {}).sort((a, b) => b[1] - a[1])
  return (
    <div className="page">
      <section className="hero">
        <h1>Call the game.</h1>
        <p className="muted">Live and upcoming games across every major sport. Pick a side, see what it pays, bet with your own ProphetX account.</p>
      </section>
      <BettingBanner betting={data?.betting} />
      {categories.length > 0 && (
        <nav className="chips" aria-label="Sports">
          {categories.map(([key, n]) => (
            <Link key={key} className="chip" to={`/sports/${encodeURIComponent(key)}`}>{categoryName(key)} <span className="muted">{n}</span></Link>
          ))}
        </nav>
      )}
      <h2 className="section-title">Featured</h2>
      {loading && !data && <Loading what="Loading games" />}
      {error ? <ErrorNote error={error} /> : null}
      {data && data.featured.length === 0 && <p className="muted pad">No priced games right now. Check back closer to game time.</p>}
      <div className="grid">{data?.featured.map(g => <GameCard key={g.id} game={g} />)}</div>
      {data && <p className="center"><Link className="btn" to="/sports">All {data.count} games</Link></p>}
    </div>
  )
}
