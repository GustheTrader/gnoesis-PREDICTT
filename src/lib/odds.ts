// Price arithmetic for display. A price p (0–1) buys a contract that pays $1
// if it wins. Fees are ProphetX's and only known from its estimate, so the
// numbers here are always "before fees".

export function formatAmerican(american: number | null | undefined): string {
  if (american === null || american === undefined || !Number.isFinite(american)) return '—'
  return american > 0 ? `+${american}` : `${american}`
}

export function formatPct(price: number | null | undefined): string {
  if (price === null || price === undefined) return '—'
  return `${Math.round(price * 100)}%`
}

export function formatUsd(value: number): string {
  return value.toLocaleString('en-US', { style: 'currency', currency: 'USD', minimumFractionDigits: 2 })
}

export interface Payout {
  stake: number
  contracts: number
  payout: number                // returned if it wins (stake included)
  profit: number
}

/** What a stake returns at a price, before fees. Null when it cannot be priced. */
export function payout(stake: number, price: number | null): Payout | null {
  if (!Number.isFinite(stake) || stake <= 0 || price === null || !(price > 0 && price < 1)) return null
  const contracts = stake / price
  const round = (x: number) => Math.round(x * 100) / 100
  return { stake: round(stake), contracts: round(contracts), payout: round(contracts), profit: round(contracts - stake) }
}

/** Parse a stake typed by a user: dollars, two decimals at most, positive. */
export function parseStake(text: string): number | null {
  const clean = text.trim().replace(/^\$/, '')
  if (!/^\d{1,6}(\.\d{1,2})?$/.test(clean)) return null
  const value = Number(clean)
  return value > 0 ? value : null
}
