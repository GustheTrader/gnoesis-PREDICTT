import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { api } from '../api'
import { BettingBanner, ErrorNote, GameCard, Loading } from '../components/ui'
import { categoryName } from '../lib/format'
import { useFetch } from '../lib/useFetch'

const FILTERS = [['', 'All'], ['live', 'Live'], ['upcoming', 'Upcoming']] as const

export function Sports() {
  const { category = '' } = useParams()
  const [status, setStatus] = useState<string>('')
  const { data, error, loading } = useFetch(() => api.games({ category, status }), [category, status], 20_000)
  const categories = Object.entries(data?.categories ?? {}).sort((a, b) => b[1] - a[1])
  return (
    <div className="page">
      <h1>{category ? categoryName(category) : 'All sports'}</h1>
      <BettingBanner betting={data?.betting} />
      <nav className="chips" aria-label="Sports">
        <Link className={`chip ${!category ? 'chip-on' : ''}`} to="/sports">All</Link>
        {categories.map(([key, n]) => (
          <Link key={key} className={`chip ${key === category ? 'chip-on' : ''}`} to={`/sports/${encodeURIComponent(key)}`}>
            {categoryName(key)} <span className="muted">{n}</span>
          </Link>
        ))}
      </nav>
      <div className="row gap">
        {FILTERS.map(([value, label]) => (
          <button key={value} type="button" className={`chip ${status === value ? 'chip-on' : ''}`} onClick={() => setStatus(value)}>{label}</button>
        ))}
      </div>
      {loading && !data && <Loading what="Loading games" />}
      {error ? <ErrorNote error={error} /> : null}
      {data && data.games.length === 0 && <p className="muted pad">No games here right now.</p>}
      <div className="grid">{data?.games.map(g => <GameCard key={g.id} game={g} />)}</div>
    </div>
  )
}
