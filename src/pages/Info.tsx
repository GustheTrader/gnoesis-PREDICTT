// My bets, Wallet, Limits and Help. The first three need a ProphetX account,
// which opens with the ISV integration; until then they say what is coming.
import { Link } from 'react-router-dom'
import { useApp } from '../state'

function NeedsAccount({ title, children }: { title: string; children: React.ReactNode }) {
  const { account } = useApp()
  return (
    <div className="page narrow">
      <h1>{title}</h1>
      {!account
        ? <div className="card"><p>Sign in to see this page.</p><Link className="btn btn-primary" to="/account">Sign in</Link></div>
        : children}
    </div>
  )
}

export function MyBets() {
  const { account } = useApp()
  return (
    <NeedsAccount title="My bets">
      <div className="card">
        <p>No bets yet.</p>
        <p className="muted small">{account?.betting.message}</p>
        <p className="muted small">Open bets, cash-out offers and your history will show here once your ProphetX account is open.</p>
      </div>
    </NeedsAccount>
  )
}

export function Wallet() {
  return (
    <NeedsAccount title="Wallet">
      <div className="card">
        <p>Your money is held by ProphetX, not by Gnoesis.</p>
        <p className="muted small">Deposits, withdrawals and your balance appear here once your ProphetX account is open and verified.</p>
        <Link to="/account" className="btn">See account steps</Link>
      </div>
    </NeedsAccount>
  )
}

export function Limits() {
  return (
    <div className="page narrow">
      <h1>Limits &amp; responsible play</h1>
      <div className="card">
        <p>Once your account is open you will be able to set:</p>
        <ul>
          <li><strong>Deposit limits</strong> per day, week or month.</li>
          <li><strong>Loss limits</strong> per day, week or month.</li>
          <li><strong>Cool-off</strong>: a break of 24 hours to 30 days.</li>
          <li><strong>Self-exclusion</strong>: close betting for six months or longer.</li>
        </ul>
      </div>
      <div className="card">
        <p className="strong">Need to talk to someone?</p>
        <p>In the US, call or text <a href="tel:18004262537">1-800-GAMBLER</a> (free, confidential, 24/7).</p>
      </div>
    </div>
  )
}

export function Help() {
  return (
    <div className="page narrow">
      <h1>Help</h1>
      <div className="card">
        <h2 className="section-title">How it works</h2>
        <p>Every game has a price for each side, between 1% and 99%. If you pick a side at 40% and it wins, each $0.40 you stake returns $1.00. The price is also the market's view of how likely that side is to win.</p>
      </div>
      <div className="card">
        <h2 className="section-title">What does * indicative mean?</h2>
        <p>Your bet is placed and priced by ProphetX. When ProphetX has not priced a game yet, we show the best price on another exchange so you can follow the game. That price is for reference: your bet slip shows the ProphetX price before you confirm.</p>
      </div>
      <div className="card">
        <h2 className="section-title">Who holds my money?</h2>
        <p>ProphetX, a regulated exchange, holds your funds and runs the identity check. Gnoesis never holds your money.</p>
      </div>
      <div className="card">
        <h2 className="section-title">Where can I play?</h2>
        <p>Only where ProphetX is allowed. Your declared location and your connection must agree; ProphetX's own checks are final.</p>
      </div>
    </div>
  )
}
