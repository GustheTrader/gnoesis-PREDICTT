// Sign in / create account with a mandatory authenticator code, then the
// account's progress: ProphetX account, KYC, funding.
import { useState } from 'react'
import { api } from '../api'
import { useApp } from '../state'
import type { AccountStep } from '../types'

const STEP_LABEL: Record<AccountStep['id'], string> = {
  signup: 'Gnoesis account',
  prophetx_account: 'ProphetX betting account',
  kyc: 'Identity check (KYC)',
  funding: 'Add funds',
}

function SignIn() {
  const { refreshAccount } = useApp()
  const [mode, setMode] = useState<'login' | 'signup'>('login')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [country, setCountry] = useState('US')
  const [state, setState] = useState('')
  const [accepted, setAccepted] = useState(false)
  const [step, setStep] = useState<{ token: string; secret?: string; uri?: string } | null>(null)
  const [code, setCode] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const run = async (fn: () => Promise<void>) => {
    setBusy(true); setError(null)
    try { await fn() } catch (e) { setError(e instanceof Error ? e.message : String(e)) } finally { setBusy(false) }
  }

  const submit = () => run(async () => {
    const res = mode === 'login'
      ? await api.login(email, password)
      : await api.signup({ email, password, country: country.trim().toUpperCase(), state: state.trim().toUpperCase() || null })
    setStep({ token: res.token, secret: res.mfa_setup?.secret, uri: res.mfa_setup?.otpauth_uri })
  })

  const verify = () => run(async () => {
    if (!step) return
    await api.mfa(step.token, code.trim())
    await refreshAccount()
  })

  if (step) {
    return (
      <form className="card form" onSubmit={e => { e.preventDefault(); void verify() }}>
        <h2>Enter your code</h2>
        {step.secret && (
          <div className="small">
            <p>Add Gnoesis to an authenticator app (Google Authenticator, 1Password, Authy) with this key, then enter the 6-digit code it shows.</p>
            <code className="secret">{step.secret}</code>
            {step.uri && <p><a href={step.uri}>Open in authenticator app</a></p>}
          </div>
        )}
        <input inputMode="numeric" autoComplete="one-time-code" placeholder="123456" value={code} onChange={e => setCode(e.target.value)} />
        {error && <div className="error small">{error}</div>}
        <button className="btn btn-primary" disabled={busy || code.trim().length < 6}>Verify</button>
        <button type="button" className="link small" onClick={() => { setStep(null); setCode('') }}>Back</button>
      </form>
    )
  }

  return (
    <form className="card form" onSubmit={e => { e.preventDefault(); void submit() }}>
      <div className="row gap">
        <button type="button" className={`chip ${mode === 'login' ? 'chip-on' : ''}`} onClick={() => setMode('login')}>Sign in</button>
        <button type="button" className={`chip ${mode === 'signup' ? 'chip-on' : ''}`} onClick={() => setMode('signup')}>Create account</button>
      </div>
      <input type="email" autoComplete="email" placeholder="Email" value={email} onChange={e => setEmail(e.target.value)} />
      <input type="password" autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
        placeholder={mode === 'signup' ? 'Password (12+ characters)' : 'Password'} value={password} onChange={e => setPassword(e.target.value)} />
      {mode === 'signup' && (
        <>
          <div className="row gap">
            <input aria-label="Country" maxLength={2} placeholder="Country (US)" value={country} onChange={e => setCountry(e.target.value)} />
            <input aria-label="State" maxLength={2} placeholder="State (NJ)" value={state} onChange={e => setState(e.target.value)} />
          </div>
          <label className="check small">
            <input type="checkbox" checked={accepted} onChange={e => setAccepted(e.target.checked)} />
            <span>I am of legal age where I live and accept the Terms, the Privacy Policy and the Risk Disclosure. Betting can lose all the money you put in.</span>
          </label>
        </>
      )}
      {error && <div className="error small">{error}</div>}
      <button className="btn btn-primary" disabled={busy || !email || !password || (mode === 'signup' && !accepted)}>
        {mode === 'login' ? 'Continue' : 'Create account'}
      </button>
    </form>
  )
}

export function Account() {
  const { account, accountLoading, signOut } = useApp()
  if (accountLoading && !account) return <div className="page"><p className="muted">Loading…</p></div>
  if (!account) {
    return (
      <div className="page narrow">
        <h1>Your account</h1>
        <SignIn />
      </div>
    )
  }
  return (
    <div className="page narrow">
      <h1>Your account</h1>
      <div className="card">
        <div className="row between"><span>{account.user.email}</span><button type="button" className="link" onClick={() => void signOut()}>Sign out</button></div>
      </div>
      <h2 className="section-title">Getting ready to bet</h2>
      <ol className="steps">
        {account.steps.map(s => (
          <li key={s.id} className={s.done ? 'step-done' : ''}>
            <span className="step-mark">{s.done ? '✓' : '○'}</span>
            <span>{STEP_LABEL[s.id] ?? s.id}</span>
            {!s.done && s.blocked_by && <span className="muted small"> — waiting on {s.blocked_by}</span>}
          </li>
        ))}
      </ol>
      <p className="muted small">{account.betting.message}</p>
    </div>
  )
}
