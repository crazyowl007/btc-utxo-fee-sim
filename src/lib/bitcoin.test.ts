import { describe, expect, it } from 'vitest'
import {
  DUST_SATS,
  buildTransaction,
  compareTransaction,
  estimateTxSize,
  feeForSize,
  isDust,
  pickHigherPriority,
  repeatType,
} from './bitcoin'

describe('vByte / weight engine', () => {
  it('sizes a SegWit P2WPKH 1-in 2-out payment at 141 vB', () => {
    const size = estimateTxSize(['P2WPKH'], ['P2WPKH', 'P2WPKH'])
    expect(size.segwit).toBe(true)
    expect(size.overheadWeight).toBe(42)
    expect(size.inputWeight).toBe(272)
    expect(size.outputWeight).toBe(248)
    expect(size.totalWeight).toBe(562)
    expect(size.exactVbytes).toBe(140.5)
    expect(size.vbytes).toBe(141)
  })

  it('sizes a Legacy P2PKH 1-in 2-out payment at 226 vB', () => {
    const size = estimateTxSize(['P2PKH'], ['P2PKH', 'P2PKH'])
    expect(size.segwit).toBe(false)
    expect(size.overheadWeight).toBe(40)
    expect(size.totalWeight).toBe(904)
    expect(size.exactVbytes).toBe(226)
    expect(size.vbytes).toBe(226)
  })

  it('sizes a Taproot P2TR 1-in 2-out payment from 57.5 vB inputs', () => {
    const size = estimateTxSize(['P2TR'], ['P2TR', 'P2TR'])
    expect(size.inputWeight).toBe(230)
    expect(size.exactVbytes).toBe(154)
    expect(size.vbytes).toBe(154)
  })

  it('uses SegWit overhead when any input is witness, and empty witness for nested P2PKH', () => {
    const size = estimateTxSize(['P2PKH', 'P2WPKH'], ['P2WPKH', 'P2WPKH'])
    expect(size.segwit).toBe(true)
    expect(size.overheadWeight).toBe(42)
    expect(size.inputWeight).toBe(593 + 272)
    expect(size.vbytes).toBe(Math.ceil((42 + 593 + 272 + 248) / 4))
  })

  it('shows vByte explosion for 50 P2WPKH inputs', () => {
    const size = estimateTxSize(repeatType('P2WPKH', 50), ['P2WPKH'])
    expect(size.exactVbytes).toBe(10.5 + 50 * 68 + 31)
    expect(size.vbytes).toBe(3442)
  })
})

describe('change output and forgotten change', () => {
  it('returns change = inputs - recipient - fee when change is enabled', () => {
    const result = buildTransaction({
      inputs: [{ valueSats: 50_000_000, type: 'P2WPKH' }],
      recipientSats: 35_000_000,
      recipientType: 'P2WPKH',
      changeType: 'P2WPKH',
      includeChange: true,
      feeRateSatVb: 10,
    })
    expect(result.insufficientFunds).toBe(false)
    expect(result.changeOutputPresent).toBe(true)
    expect(result.vbytes).toBe(141)
    expect(result.feeSats).toBe(feeForSize(141, 10))
    expect(result.changeSats).toBe(50_000_000 - 35_000_000 - result.feeSats)
    expect(result.effectiveFeeRate).toBeCloseTo(result.feeSats / 141, 8)
  })

  it('sends the entire remainder to miners when change is disabled', () => {
    const result = buildTransaction({
      inputs: [{ valueSats: 1_000_000_000, type: 'P2WPKH' }],
      recipientSats: 50_000_000,
      recipientType: 'P2WPKH',
      changeType: 'P2WPKH',
      includeChange: false,
      feeRateSatVb: 10,
    })
    expect(result.changeOutputPresent).toBe(false)
    expect(result.feeSats).toBe(950_000_000)
    expect(result.vbytes).toBe(110)
    expect(result.effectiveFeeRate).toBeCloseTo(950_000_000 / 110, 6)
    expect(result.forgottenChangeDanger).toBe(true)
    expect(result.overpaySats).toBeGreaterThan(900_000_000)
  })

  it('does not flag forgotten change when a single-output payment only leaves the target fee', () => {
    const size = estimateTxSize(['P2WPKH'], ['P2WPKH'])
    const fee = feeForSize(size.vbytes, 12)
    const result = buildTransaction({
      inputs: [{ valueSats: 7_639_475, type: 'P2WPKH' }],
      recipientSats: 7_639_475 - fee,
      recipientType: 'P2WPKH',
      changeType: 'P2WPKH',
      includeChange: false,
      feeRateSatVb: 12,
    })
    expect(result.feeSats).toBe(fee)
    expect(result.forgottenChangeDanger).toBe(false)
    expect(result.effectiveFeeRate).toBeCloseTo(12, 1)
  })
})

describe('dust thresholds', () => {
  it('uses 546 / 294 / 330 sat dust limits by script type', () => {
    expect(DUST_SATS.P2PKH).toBe(546)
    expect(DUST_SATS.P2WPKH).toBe(294)
    expect(DUST_SATS.P2TR).toBe(330)
    expect(isDust(545, 'P2PKH')).toBe(true)
    expect(isDust(546, 'P2PKH')).toBe(false)
    expect(isDust(293, 'P2WPKH')).toBe(true)
    expect(isDust(294, 'P2WPKH')).toBe(false)
    expect(isDust(329, 'P2TR')).toBe(true)
    expect(isDust(330, 'P2TR')).toBe(false)
  })

  it('drops a dust change output and warns', () => {
    const recipientSats = 10_000
    const feeRateSatVb = 1
    const probe = buildTransaction({
      inputs: [{ valueSats: 20_000, type: 'P2WPKH' }],
      recipientSats,
      recipientType: 'P2WPKH',
      changeType: 'P2WPKH',
      includeChange: true,
      feeRateSatVb,
    })
    const intended = feeForSize(141, feeRateSatVb)
    const dustChangeInputs = recipientSats + intended + 200
    const result = buildTransaction({
      inputs: [{ valueSats: dustChangeInputs, type: 'P2WPKH' }],
      recipientSats,
      recipientType: 'P2WPKH',
      changeType: 'P2WPKH',
      includeChange: true,
      feeRateSatVb,
    })
    expect(probe.changeOutputPresent).toBe(true)
    expect(result.dustWarning).toBe(true)
    expect(result.changeOutputPresent).toBe(false)
    expect(result.changeDroppedAsDust).toBe(true)
    expect(result.feeSats).toBe(dustChangeInputs - recipientSats)
  })
})

describe('effective fee rate and miner priority', () => {
  it('keeps effective rate near the selected sat/vB when change is present', () => {
    const result = buildTransaction({
      inputs: [{ valueSats: 50_000_000, type: 'P2WPKH' }],
      recipientSats: 35_000_000,
      recipientType: 'P2WPKH',
      changeType: 'P2WPKH',
      includeChange: true,
      feeRateSatVb: 12,
    })
    expect(result.effectiveFeeRate).toBeGreaterThanOrEqual(12)
    expect(result.effectiveFeeRate).toBeLessThan(12.1)
  })

  it('ranks the classic 100 BTC vs 50-input 0.1 BTC pair by sat/vB, not amount', () => {
    const sharedFee = 10_000
    const txA = compareTransaction({
      id: 'A',
      name: 'Tx A',
      amountSats: 10_000_000_000,
      inputTypes: ['P2WPKH'],
      outputTypes: ['P2WPKH', 'P2WPKH'],
      feeSats: sharedFee,
    })
    const txB = compareTransaction({
      id: 'B',
      name: 'Tx B',
      amountSats: 10_000_000,
      inputTypes: repeatType('P2WPKH', 50),
      outputTypes: ['P2WPKH'],
      feeSats: sharedFee,
    })
    expect(txA.vbytes).toBe(141)
    expect(txB.vbytes).toBe(3442)
    expect(txA.feeRate).toBeGreaterThan(txB.feeRate)
    expect(pickHigherPriority(txA, txB)?.id).toBe('A')
  })
})
