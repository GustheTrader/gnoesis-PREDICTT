import { NavLink, Route, Routes, Link } from 'react-router-dom'
import { BetSlip } from './components/BetSlip'
import { Account } from './pages/Account'
import { GamePage } from './pages/Game'
import { Home } from './pages/Home'
import { Help, Limits, MyBets, Wallet } from './pages/Info'
import { Sports } from './pages/Sports'
import { useApp } from './state'

function Header() {
  const { slip, setSlipOpen, account } = useApp()
  return (
    <header className="topbar">
      <Link to="/" className="brand" aria-label="Gnoesis Predict home">
        <img src="/favicon.svg" alt="" width={26} height={26} />
        <span>Gnoesis <em>Predict</em></span>
      </Link>
      <nav className="nav">
        <NavLink to="/sports">Sports</NavLink>
        <NavLink to="/bets">My bets</NavLink>
        <NavLink to="/wallet">Wallet</NavLink>
        <NavLink to="/help">Help</NavLink>
      </nav>
      <div className="row gap">
        <button type="button" className="btn slip-toggle" onClick={() => setSlipOpen(true)}>Slip <span className="badge">{slip.length}</span></button>
        <NavLink to="/account" className="btn">{account ? 'Account' : 'Sign in'}</NavLink>
      </div>
    </header>
  )
}

export function App() {
  return (
    <div className="app">
      <Header />
      <div className="layout">
        <main>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/sports" element={<Sports />} />
            <Route path="/sports/:category" element={<Sports />} />
            <Route path="/game/:id" element={<GamePage />} />
            <Route path="/bets" element={<MyBets />} />
            <Route path="/wallet" element={<Wallet />} />
            <Route path="/limits" element={<Limits />} />
            <Route path="/account" element={<Account />} />
            <Route path="/help" element={<Help />} />
            <Route path="*" element={<div className="page"><h1>Not found</h1><Link to="/">Home</Link></div>} />
          </Routes>
        </main>
        <BetSlip />
      </div>
      <footer className="footer muted small">
        <span>Gnoesis Predict · bets are placed and held by ProphetX</span>
        <Link to="/limits">Limits &amp; responsible play</Link>
        <Link to="/help">Help</Link>
        <span>18+ / 21+ where required. Call 1-800-GAMBLER.</span>
      </footer>
    </div>
  )
}
