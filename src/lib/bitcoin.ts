export type ScriptType = 'P2PKH' | 'P2WPKH' | 'P2TR'

export const SATS_PER_BTC = 100_000_000

export const SCRIPT_TYPES: ScriptType[] = ['P2WPKH', 'P2TR', 'P2PKH']

export const SCRIPT_META: Record<
  ScriptType,
  { label: string; short: string; prefix: string; family: string }
> = {
  P2WPKH: { label: 'P2WPKH · SegWit bc1q', short: 'P2WPKH', prefix: 'bc1q', family: 'SegWit' },
  P2TR: { label: 'P2TR · Taproot bc1p', short: 'P2TR', prefix: 'bc1p', family: 'Taproot' },
  P2PKH: { label: 'P2PKH · Legacy 1...', short: 'P2PKH', prefix: '1', family: 'Legacy' },
}

/** Typical signed input virtual size, for display. Billing uses weight. */
export const INPUT_VBYTES: Record<ScriptType, number> = {
  P2PKH: 148,
  P2WPKH: 68,
  P2TR: 57.5,
}

export const OUTPUT_VBYTES: Record<ScriptType, number> = {
  P2PKH: 34,
  P2WPKH: 31,
  P2TR: 43,
}

/**
 * Bitcoin Core default dustRelayFee = 3000 sat/kvB.
 * Dust if spending the output would cost more than 1/3 of its value.
 */
export const DUST_SATS: Record<ScriptType, number> = {
  P2PKH: 546,
  P2WPKH: 294,
  P2TR: 330,
}

export const FEE_PRESETS = [
  { id: 'low', label: 'Low', satVb: 2, hint: '低优先级，可能等待较久' },
  { id: 'medium', label: 'Medium', satVb: 12, hint: '中等，通常数个区块内' },
  { id: 'high', label: 'High', satVb: 40, hint: '高优先级，争取尽快确认' },
  { id: 'urgent', label: 'Urgent', satVb: 120, hint: '紧急，目标下一区块' },
] as const

export interface Utxo {
  id: string
  label: string
  valueSats: number
  type: ScriptType
  address: string
}

export interface SizeBreakdown {
  segwit: boolean
  overheadWeight: number
  inputWeight: number
  outputWeight: number
  totalWeight: number
  exactVbytes: number
  vbytes: number
  inputCount: number
  outputCount: number
}

export interface TxBuildParams {
  inputs: Array<Pick<Utxo, 'valueSats' | 'type'>>
  recipientSats: number
  recipientType: ScriptType
  changeType: ScriptType
  includeChange: boolean
  feeRateSatVb: number
}

export interface TxBuildResult {
  inputTotalSats: number
  recipientSats: number
  changeSats: number
  feeSats: number
  intendedFeeSats: number
  overpaySats: number
  vbytes: number
  exactVbytes: number
  weight: number
  size: SizeBreakdown
  targetFeeRate: number
  effectiveFeeRate: number
  includeChange: boolean
  changeOutputPresent: boolean
  changeDroppedAsDust: boolean
  dustWarning: boolean
  recipientDustWarning: boolean
  insufficientFunds: boolean
  forgottenChangeDanger: boolean
  underpaying: boolean
  outputTypes: ScriptType[]
}

export function isWitnessType(type: ScriptType): boolean {
  return type === 'P2WPKH' || type === 'P2TR'
}

export function txUsesSegwit(inputTypes: ScriptType[]): boolean {
  return inputTypes.some(isWitnessType)
}

export function compactSizeBytes(n: number): number {
  if (n < 0xfd) return 1
  if (n <= 0xffff) return 3
  if (n <= 0xffffffff) return 5
  return 9
}

export function overheadWeight(
  segwit: boolean,
  inputCount: number,
  outputCount: number,
): number {
  const vin = compactSizeBytes(inputCount)
  const vout = compactSizeBytes(outputCount)
  if (segwit) {
    // version(4*4) + marker(1) + flag(1) + vin + vout + locktime(4*4)
    return 16 + 1 + 1 + vin * 4 + vout * 4 + 16
  }
  return (4 + vin + vout + 4) * 4
}

export function inputWeight(type: ScriptType, segwitTx: boolean): number {
  switch (type) {
    case 'P2PKH':
      // 148-byte legacy input; SegWit tx adds a 1-WU empty witness stack.
      return 148 * 4 + (segwitTx ? 1 : 0)
    case 'P2WPKH':
      // non-witness 41 bytes, witness ≈ 108 bytes (stack + 72-byte sig + 33-byte pubkey)
      return 41 * 4 + 108
    case 'P2TR':
      // non-witness 41 bytes, key-path witness ≈ 66 bytes (64-byte Schnorr sig)
      return 41 * 4 + 66
  }
}

export function outputWeight(type: ScriptType): number {
  return OUTPUT_VBYTES[type] * 4
}

export function estimateTxSize(
  inputTypes: ScriptType[],
  outputTypes: ScriptType[],
): SizeBreakdown {
  const segwit = txUsesSegwit(inputTypes)
  const overhead = overheadWeight(segwit, inputTypes.length, outputTypes.length)
  const inputs = inputTypes.reduce((sum, type) => sum + inputWeight(type, segwit), 0)
  const outputs = outputTypes.reduce((sum, type) => sum + outputWeight(type), 0)
  const totalWeight = overhead + inputs + outputs
  const exactVbytes = totalWeight / 4
  return {
    segwit,
    overheadWeight: overhead,
    inputWeight: inputs,
    outputWeight: outputs,
    totalWeight,
    exactVbytes,
    vbytes: Math.ceil(exactVbytes),
    inputCount: inputTypes.length,
    outputCount: outputTypes.length,
  }
}

export function feeForSize(vbytes: number, feeRateSatVb: number): number {
  if (vbytes <= 0 || feeRateSatVb <= 0) return 0
  return Math.ceil(vbytes * feeRateSatVb)
}

export function isDust(valueSats: number, type: ScriptType): boolean {
  return valueSats > 0 && valueSats < DUST_SATS[type]
}

export function btcToSats(btc: number): number {
  if (!Number.isFinite(btc)) return 0
  return Math.round(btc * SATS_PER_BTC)
}

export function satsToBtc(sats: number): number {
  return sats / SATS_PER_BTC
}

export function parseBtcInput(raw: string): number | null {
  const trimmed = raw.trim()
  if (trimmed === '') return null
  if (!/^\d+(\.\d{0,8})?$/.test(trimmed)) return null
  const value = Number(trimmed)
  if (!Number.isFinite(value) || value < 0) return null
  return btcToSats(value)
}

export function confirmationPriority(feeRateSatVb: number): {
  level: string
  detail: string
} {
  if (feeRateSatVb < 5) {
    return { level: '低', detail: '可能需要等待较长时间，Mempool 拥堵时更容易被挤出' }
  }
  if (feeRateSatVb < 20) {
    return { level: '中', detail: '通常可在数个区块内确认，适合常规转账' }
  }
  if (feeRateSatVb < 80) {
    return { level: '高', detail: '矿工更愿意优先打包，适合希望尽快确认的交易' }
  }
  return { level: '紧急', detail: '目标进入下一区块，费率明显高于常见 Mempool 水平' }
}

function forgottenChangeDanger(feeSats: number, intendedFeeSats: number): boolean {
  if (intendedFeeSats <= 0) return feeSats > 10_000
  return feeSats >= intendedFeeSats * 3 && feeSats - intendedFeeSats >= 10_000
}

export function buildTransaction(params: TxBuildParams): TxBuildResult {
  const inputTypes = params.inputs.map((input) => input.type)
  const inputTotalSats = params.inputs.reduce((sum, input) => sum + input.valueSats, 0)
  const recipientSats = Math.max(0, Math.round(params.recipientSats))
  const feeRate = Math.max(0, params.feeRateSatVb)
  const recipientDustWarning = isDust(recipientSats, params.recipientType)

  const emptySize = estimateTxSize(inputTypes, [params.recipientType])

  const fail = (partial: Partial<TxBuildResult> = {}): TxBuildResult => ({
    inputTotalSats,
    recipientSats,
    changeSats: 0,
    feeSats: 0,
    intendedFeeSats: 0,
    overpaySats: 0,
    vbytes: emptySize.vbytes,
    exactVbytes: emptySize.exactVbytes,
    weight: emptySize.totalWeight,
    size: emptySize,
    targetFeeRate: feeRate,
    effectiveFeeRate: 0,
    includeChange: params.includeChange,
    changeOutputPresent: false,
    changeDroppedAsDust: false,
    dustWarning: false,
    recipientDustWarning,
    insufficientFunds: true,
    forgottenChangeDanger: false,
    underpaying: false,
    outputTypes: [params.recipientType],
    ...partial,
  })

  if (params.inputs.length === 0 || recipientSats <= 0) {
    return fail({ insufficientFunds: params.inputs.length === 0 || recipientSats > inputTotalSats })
  }

  if (!params.includeChange) {
    const size = estimateTxSize(inputTypes, [params.recipientType])
    const intendedFeeSats = feeForSize(size.vbytes, feeRate)
    const feeSats = inputTotalSats - recipientSats
    if (feeSats < 0) {
      return fail({ intendedFeeSats, vbytes: size.vbytes, exactVbytes: size.exactVbytes, weight: size.totalWeight, size })
    }
    const effectiveFeeRate = size.vbytes > 0 ? feeSats / size.vbytes : 0
    return {
      inputTotalSats,
      recipientSats,
      changeSats: 0,
      feeSats,
      intendedFeeSats,
      overpaySats: Math.max(0, feeSats - intendedFeeSats),
      vbytes: size.vbytes,
      exactVbytes: size.exactVbytes,
      weight: size.totalWeight,
      size,
      targetFeeRate: feeRate,
      effectiveFeeRate,
      includeChange: false,
      changeOutputPresent: false,
      changeDroppedAsDust: false,
      dustWarning: false,
      recipientDustWarning,
      insufficientFunds: false,
      forgottenChangeDanger: forgottenChangeDanger(feeSats, intendedFeeSats),
      underpaying: feeSats < intendedFeeSats,
      outputTypes: [params.recipientType],
    }
  }

  const sizeWithChange = estimateTxSize(inputTypes, [params.recipientType, params.changeType])
  const intendedFeeSats = feeForSize(sizeWithChange.vbytes, feeRate)
  const changeSats = inputTotalSats - recipientSats - intendedFeeSats

  if (changeSats >= DUST_SATS[params.changeType]) {
    const feeSats = intendedFeeSats
    return {
      inputTotalSats,
      recipientSats,
      changeSats,
      feeSats,
      intendedFeeSats,
      overpaySats: 0,
      vbytes: sizeWithChange.vbytes,
      exactVbytes: sizeWithChange.exactVbytes,
      weight: sizeWithChange.totalWeight,
      size: sizeWithChange,
      targetFeeRate: feeRate,
      effectiveFeeRate: sizeWithChange.vbytes > 0 ? feeSats / sizeWithChange.vbytes : 0,
      includeChange: true,
      changeOutputPresent: true,
      changeDroppedAsDust: false,
      dustWarning: false,
      recipientDustWarning,
      insufficientFunds: false,
      forgottenChangeDanger: false,
      underpaying: false,
      outputTypes: [params.recipientType, params.changeType],
    }
  }

  const sizeNoChange = estimateTxSize(inputTypes, [params.recipientType])
  const minFeeNoChange = feeForSize(sizeNoChange.vbytes, feeRate)
  const remainder = inputTotalSats - recipientSats

  if (remainder < minFeeNoChange) {
    return fail({
      intendedFeeSats,
      changeSats: Math.max(0, changeSats),
      dustWarning: changeSats > 0 && changeSats < DUST_SATS[params.changeType],
      vbytes: sizeWithChange.vbytes,
      exactVbytes: sizeWithChange.exactVbytes,
      weight: sizeWithChange.totalWeight,
      size: sizeWithChange,
    })
  }

  const feeSats = remainder
  const dustWarning = changeSats > 0 && changeSats < DUST_SATS[params.changeType]
  return {
    inputTotalSats,
    recipientSats,
    changeSats: 0,
    feeSats,
    intendedFeeSats: minFeeNoChange,
    overpaySats: Math.max(0, feeSats - minFeeNoChange),
    vbytes: sizeNoChange.vbytes,
    exactVbytes: sizeNoChange.exactVbytes,
    weight: sizeNoChange.totalWeight,
    size: sizeNoChange,
    targetFeeRate: feeRate,
    effectiveFeeRate: sizeNoChange.vbytes > 0 ? feeSats / sizeNoChange.vbytes : 0,
    includeChange: true,
    changeOutputPresent: false,
    changeDroppedAsDust: dustWarning || changeSats === 0,
    dustWarning,
    recipientDustWarning,
    insufficientFunds: false,
    forgottenChangeDanger: forgottenChangeDanger(feeSats, minFeeNoChange),
    underpaying: false,
    outputTypes: [params.recipientType],
  }
}

export interface ComparedTx {
  id: string
  name: string
  amountSats: number
  inputTypes: ScriptType[]
  outputTypes: ScriptType[]
  feeSats: number
  vbytes: number
  exactVbytes: number
  weight: number
  feeRate: number
}

export function compareTransaction(spec: {
  id: string
  name: string
  amountSats: number
  inputTypes: ScriptType[]
  outputTypes: ScriptType[]
  feeSats: number
}): ComparedTx {
  const size = estimateTxSize(spec.inputTypes, spec.outputTypes)
  return {
    ...spec,
    vbytes: size.vbytes,
    exactVbytes: size.exactVbytes,
    weight: size.totalWeight,
    feeRate: size.vbytes > 0 ? spec.feeSats / size.vbytes : 0,
  }
}

export function pickHigherPriority(a: ComparedTx, b: ComparedTx): ComparedTx | null {
  if (a.feeRate === b.feeRate) return null
  return a.feeRate > b.feeRate ? a : b
}

export function repeatType(type: ScriptType, count: number): ScriptType[] {
  return Array.from({ length: count }, () => type)
}
