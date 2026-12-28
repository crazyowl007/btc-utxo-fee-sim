import type { ScriptType, Utxo } from './bitcoin'

function fakeAddress(type: ScriptType, seed: string): string {
  const alphabet = '023456789acdefghjklmnpqrstuvwxyz'
  let hash = 2166136261
  for (let i = 0; i < seed.length; i += 1) {
    hash ^= seed.charCodeAt(i)
    hash = Math.imul(hash, 16777619)
  }
  const length = type === 'P2TR' ? 58 : type === 'P2WPKH' ? 38 : 33
  let body = ''
  let state = hash >>> 0
  for (let i = 0; i < length; i += 1) {
    state = Math.imul(state ^ (state >>> 13), 1274126177) >>> 0
    body += alphabet[state % alphabet.length]
  }
  if (type === 'P2PKH') return `1${body}`
  if (type === 'P2TR') return `bc1p${body}`
  return `bc1q${body}`
}

function utxo(
  id: string,
  label: string,
  valueSats: number,
  type: ScriptType,
): Utxo {
  return { id, label, valueSats, type, address: fakeAddress(type, id) }
}

export const INITIAL_UTXOS: Utxo[] = [
  utxo('vault-10', '冷钱包主仓', 1_000_000_000, 'P2WPKH'),
  utxo('taproot-1', 'Taproot 储蓄', 100_000_000, 'P2TR'),
  utxo('daily-05', '日常 SegWit', 50_000_000, 'P2WPKH'),
  utxo('legacy-01', 'Legacy 收款', 10_000_000, 'P2PKH'),
  utxo('change-002', '历史找零', 2_000_000, 'P2WPKH'),
  utxo('small-a', '碎币 A', 150_000, 'P2WPKH'),
  utxo('small-b', '碎币 B', 80_000, 'P2TR'),
  utxo('small-c', '碎币 C', 12_000, 'P2PKH'),
  utxo('near-dust', '接近 Dust', 800, 'P2WPKH'),
  utxo('limit-p2pkh', 'Dust 阈值 · P2PKH', 546, 'P2PKH'),
  utxo('limit-p2wpkh', 'Dust 阈值 · P2WPKH', 294, 'P2WPKH'),
  utxo('limit-p2tr', 'Dust 阈值 · P2TR', 330, 'P2TR'),
  utxo('dust-p2pkh', 'Dust · P2PKH', 545, 'P2PKH'),
  utxo('dust-p2wpkh', 'Dust · P2WPKH', 293, 'P2WPKH'),
  utxo('dust-p2tr', 'Dust · P2TR', 329, 'P2TR'),
]

export function makeCustomUtxo(
  valueSats: number,
  type: ScriptType,
  label: string,
  index: number,
): Utxo {
  const id = `custom-${index}-${valueSats}-${type}`
  return {
    id,
    label: label.trim() || `自定义 UTXO ${index}`,
    valueSats,
    type,
    address: fakeAddress(type, id),
  }
}

export function makeConsolidationUtxos(count = 50): Utxo[] {
  const types: ScriptType[] = ['P2WPKH', 'P2WPKH', 'P2WPKH', 'P2TR', 'P2PKH']
  return Array.from({ length: count }, (_, i) => {
    const type = types[i % types.length]
    const valueSats = 80_000 + ((i * 17_371) % 140_000)
    return utxo(`frag-${String(i + 1).padStart(2, '0')}`, `碎 UTXO #${i + 1}`, valueSats, type)
  })
}

export type PresetId = 'normal' | 'forgotten-change' | 'consolidate'

export interface PresetScenario {
  id: PresetId
  title: string
  summary: string
}

export const PRESETS: PresetScenario[] = [
  {
    id: 'normal',
    title: '常规转账 + 自动找零',
    summary: '选用日常 0.5 BTC，支付 0.35 BTC，剩余进入 Change Address。',
  },
  {
    id: 'forgotten-change',
    title: '手写交易忘写找零的惨剧',
    summary: '10 BTC 单 Input 支付 0.5 BTC，关闭找零后约 9.5 BTC 全部变成矿工费。',
  },
  {
    id: 'consolidate',
    title: '50 个碎 UTXO 合并',
    summary: '混合脚本类型的 50 个 Input 会让 vByte 膨胀，同样 sat/vB 下总手续费显著上升。',
  },
]
