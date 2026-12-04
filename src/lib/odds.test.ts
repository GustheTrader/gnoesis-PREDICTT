import { describe, expect, it } from 'vitest'
import { formatAmerican, formatPct, parseStake, payout } from './odds'

describe('odds', () => {
  it('formats American odds with a sign', () => {
    expect(formatAmerican(150)).toBe('+150')
    expect(formatAmerican(-111)).toBe('-111')
    expect(formatAmerican(null)).toBe('—')
  })

  it('formats a price as a percentage', () => {
    expect(formatPct(0.415)).toBe('42%')
    expect(formatPct(null)).toBe('—')
  })

  it('computes returns before fees', () => {
    // $10 at 40c buys 25 contracts that pay $1 each.
    expect(payout(10, 0.4)).toEqual({ stake: 10, contracts: 25, payout: 25, profit: 15 })
    expect(payout(10, null)).toBeNull()
    expect(payout(0, 0.4)).toBeNull()
    expect(payout(10, 1)).toBeNull()
  })

  it('parses stakes strictly', () => {
    expect(parseStake('25')).toBe(25)
    expect(parseStake('$12.50')).toBe(12.5)
    expect(parseStake('12.505')).toBeNull()
    expect(parseStake('-5')).toBeNull()
    expect(parseStake('0')).toBeNull()
    expect(parseStake('abc')).toBeNull()
  })
})
