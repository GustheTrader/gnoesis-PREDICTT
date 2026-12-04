# Gnoesis Predict

The consumer prediction app: browse live and upcoming games, pick a side, see what it pays, and bet with your own ProphetX account. Gnoesis is a white label on ProphetX's ISV API: ProphetX opens the account, runs KYC, holds the funds and settles. Gnoesis never holds money.

This repo is **the app only**. Its backend is the one QS.terminal backend (`GustheTrader/QS.terminal`, `terminal/backend/gnoesis_api.py`), served at `/api/gnoesis-predict/*`, which reuses the platform's accounts, 2-step login, key vault, eligibility rules and the ProphetX ISV client.

## Status

| Area | State |
|---|---|
| Home, sports, game pages | Working on real games from QS.terminal's sports board; team names merged across venues (NFL/NBA/NHL/MLB from the league tables) |
| Prices | Shown with their source. ProphetX prices when ProphetX lists the game; otherwise the best price on another exchange, marked **indicative**. Prices from books too thin to be fair are hidden. |
| Bet slip | Winner, spread and total picks (both sides of each line), stake and returns before fees work. **Placing a bet is closed** until the ProphetX ISV sandbox is set up (PRD tickets GP-1 to GP-3): the backend answers with the reason. |
| Accounts | Sign up / sign in with a mandatory authenticator code (shared QS.terminal accounts, role `gnoesis_user`). |
| My bets, wallet, limits | Pages are in place; they fill in once ProphetX accounts open (GP-4, GP-6, GP-7). |

## Run it

Needs Node 22 and a running QS.terminal backend (see its CLAUDE.md for the accounts and vault settings).

```bash
npm ci
cp .env.example .env          # GNOESIS_API_TARGET = the QS.terminal backend, default http://127.0.0.1:8000
npm run dev                   # http://localhost:5190, /api is proxied to the backend
```

```bash
npm run typecheck
npm test
npm run build                 # dist/
```

In production, serve `dist/` on the same domain as the QS.terminal API (for example behind one reverse proxy, `/api` to the backend), so the session cookie stays same-origin.

## Layout

```
src/
  api.ts            the only module that calls the backend
  types.ts          the API contract (keep in step with gnoesis_api.py / accounts_api.py)
  state.tsx         bet slip (localStorage) + signed-in user
  lib/odds.ts       price arithmetic: American odds, returns before fees, stake parsing
  lib/slip.ts       slip reducer + persistence
  components/       game cards, price buttons, bet slip, banners
  pages/            Home, Sports, Game, Account, My bets, Wallet, Limits, Help
```

## Responsible play

Every page links to Limits & responsible play and to 1-800-GAMBLER. Deposit and loss limits, cool-off and self-exclusion arrive with ProphetX accounts (FR-GP-7).
