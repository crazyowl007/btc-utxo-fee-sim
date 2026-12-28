import { SATS_PER_BTC, type ScriptType, SCRIPT_META } from './bitcoin'

export function formatSats(sats: number): string {
  return Math.round(sats).toLocaleString('en-US')
}

export function formatBtc(sats: number, digits = 8): string {
  const sign = sats < 0 ? '-' : ''
  return `${sign}${(Math.abs(sats) / SATS_PER_BTC).toFixed(digits)}`
}

export function formatVb(value: number): string {
  return Number.isInteger(value) ? String(value) : value.toFixed(2).replace(/0$/, '').replace(/\.$/, '')
}

export function formatRate(rate: number): string {
  if (!Number.isFinite(rate)) return '—'
  if (rate >= 1000) return rate.toLocaleString('en-US', { maximumFractionDigits: 0 })
  if (rate >= 100) return rate.toFixed(1)
  return rate.toFixed(2)
}

export function scriptLabel(type: ScriptType): string {
  return SCRIPT_META[type].label
}

export function shortAddress(address: string): string {
  if (address.length <= 18) return address
  return `${address.slice(0, 10)}…${address.slice(-6)}`
}
