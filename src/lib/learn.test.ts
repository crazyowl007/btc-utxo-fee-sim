import { describe, expect, it } from 'vitest'
import { ADDRESS_PROFILES, exposureMatchesLabel, toPrettyJson } from './addresses'
import {
  BLOCK_979918,
  CONSOLIDATION_TX,
  FEE_FORMULA,
  HALVINGS,
  LAB_LINKS,
  MODULES,
  OPENING_CASE,
  SIZE_REFERENCE,
  getModule,
  moduleNeighbors,
} from './curriculum'
import {
  PROGRESS_KEY,
  loadProgress,
  sanitizeProgress,
  saveProgress,
  toggleProgress,
  type KeyValueStore,
} from './progress'
import { QUIZ, gradeQuiz } from './quiz'
import { tokenizeRich } from './richtext'
import { LEARN_ROUTES, ROUTES, TOOL_ROUTES, hashForPathname, parseHash, resolveRoute } from './routes'

const ALLOWED_TXID = CONSOLIDATION_TX.txid
const ALLOWED_URLS = new Set([CONSOLIDATION_TX.url, LAB_LINKS.nigiri, LAB_LINKS.explorer])

function memoryStore(initial: Record<string, string> = {}): KeyValueStore {
  const map = new Map(Object.entries(initial))
  return {
    getItem: (key) => map.get(key) ?? null,
    setItem: (key, value) => {
      map.set(key, value)
    },
  }
}

function collectStrings(value: unknown, out: string[] = []): string[] {
  if (typeof value === 'string') out.push(value)
  else if (Array.isArray(value)) value.forEach((item) => collectStrings(item, out))
  else if (value && typeof value === 'object') {
    Object.values(value).forEach((item) => collectStrings(item, out))
  }
  return out
}

function learningBlob(): string {
  return collectStrings({
    MODULES,
    ADDRESS_PROFILES,
    QUIZ,
    OPENING_CASE,
    CONSOLIDATION_TX,
    BLOCK_979918,
    HALVINGS,
    LAB_LINKS,
  }).join('\n')
}

describe('routes', () => {
  it('exposes the overview, five modules, and three tools', () => {
    expect(ROUTES).toHaveLength(9)
    expect(new Set(ROUTES.map((route) => route.path)).size).toBe(9)
    expect(LEARN_ROUTES.map((route) => route.id)).toEqual(MODULES.map((item) => item.id))
    expect(TOOL_ROUTES.map((route) => route.id)).toEqual(['simulator', 'compare', 'quiz'])
  })

  it('parses hash routes and rewrites path-style deep links', () => {
    expect(parseHash('')).toBe('/')
    expect(parseHash('#/learn/fees')).toBe('/learn/fees')
    expect(resolveRoute('#/tools/quiz')?.id).toBe('quiz')
    expect(resolveRoute('#/missing')).toBeUndefined()
    expect(hashForPathname('/learn/utxo')).toBe('#/learn/utxo')
    expect(hashForPathname('/')).toBeNull()
  })
})

describe('curriculum facts', () => {
  it('keeps the five modules in learning order with sections', () => {
    expect(MODULES.map((item) => item.index)).toEqual([1, 2, 3, 4, 5])
    for (const lesson of MODULES) {
      expect(lesson.sections.length).toBeGreaterThanOrEqual(3)
      expect(getModule(lesson.id)?.title).toBe(lesson.title)
      for (const section of lesson.sections) {
        expect(section.blocks.length).toBeGreaterThan(0)
      }
    }
    expect(moduleNeighbors('utxo').next?.id).toBe('fees')
    expect(moduleNeighbors('lab').next).toBeUndefined()
  })

  it('cites only the given consolidation transaction and block samples', () => {
    const blob = learningBlob()
    const txids = blob.match(/\b[0-9a-f]{64}\b/g) ?? []
    expect(new Set(txids)).toEqual(new Set([ALLOWED_TXID]))
    expect(blob).toContain('979914')
    expect(blob).toContain('979918')
    expect(blob).toContain('ViaBTC')
    expect(blob).toContain('2026-12-12')
    expect(blob).toContain(FEE_FORMULA)
    expect(blob).toContain('mempoolfullrbf')
    expect(blob).toContain('testmempoolaccept')
    expect(blob).toContain('Gregory Maxwell')
    expect(blob).toContain('Eric Lombrozo')
    expect(blob).toContain('Johnson Lau')
    expect(blob).toContain('Pieter Wuille')
    expect(blob).toContain('2018-01-23')
    expect(blob).toContain('BIP-340')
    expect(blob).toContain('BIP-341')
    expect(blob).toContain('BIP-342')
    expect(blob).toContain('BLS12-381')
    expect(blob).toContain('Testnet3')
    expect(blob).toContain('Signet')
    expect(blob).toContain('Testnet4')
    expect(blob).not.toMatch(/BTC 基金会负责/)
  })

  it('keeps the consolidation arithmetic consistent with the recorded figures', () => {
    const inputSats = Math.round(Number(CONSOLIDATION_TX.inputBtc) * 100_000_000)
    const outputSats = Math.round(Number(CONSOLIDATION_TX.outputBtc) * 100_000_000)
    expect(inputSats - outputSats).toBe(CONSOLIDATION_TX.feeSats)
    expect(CONSOLIDATION_TX.weightWu / 4).toBe(CONSOLIDATION_TX.vsizeVb)
    expect(CONSOLIDATION_TX.feeSats / CONSOLIDATION_TX.vsizeVb).toBeCloseTo(CONSOLIDATION_TX.feeRate, 2)
    expect(CONSOLIDATION_TX.inputs).toBe(65)
    expect(CONSOLIDATION_TX.outputs).toBe(1)
    expect(CONSOLIDATION_TX.type).toBe('v0_p2wpkh')
  })

  it('records the fee-size reference, dust thresholds, and halving schedule', () => {
    expect(SIZE_REFERENCE).toEqual({
      overheadVb: 10.5,
      p2wpkhInputVb: 68,
      p2wpkhOutputVb: 31,
      blockWeight: '4.00 MWU',
    })
    const blob = learningBlob()
    expect(blob).toContain('546')
    expect(blob).toContain('294')
    expect(blob).toContain('330')
    expect(HALVINGS.map((item) => item.subsidy)).toEqual(['50', '25', '12.5', '6.25', '3.125', '1.5625'])
    expect(blob).toContain('630,000')
    expect(blob).toContain('840,000')
    expect(blob).toContain('1,050,000')
    expect(BLOCK_979918.subsidySats + BLOCK_979918.feeSatsApprox).toBe(316_700_000)
    expect(BLOCK_979918.txCount).toBe(2298)
    expect(BLOCK_979918.size).toBe('1.45 MB')
    expect(BLOCK_979918.weight).toBe('3.99 MWU')
  })

  it('only links to the recorded transaction and the two lab repositories', () => {
    const urls = learningBlob().match(/https?:\/\/[^\s"'）)]+/g) ?? []
    expect(urls.length).toBeGreaterThan(0)
    for (const url of urls) expect(ALLOWED_URLS.has(url)).toBe(true)
  })
})

describe('address comparator data', () => {
  it('covers the six address types with consistent exposure labels', () => {
    expect(ADDRESS_PROFILES.map((item) => item.id)).toEqual([
      'P2PK',
      'P2PKH',
      'P2SH',
      'P2WPKH',
      'P2WSH',
      'P2TR',
    ])
    for (const profile of ADDRESS_PROFILES) {
      expect(exposureMatchesLabel(profile)).toBe(true)
      expect(profile.coldHint.length).toBeGreaterThan(10)
      expect(profile.signature.length).toBeGreaterThan(0)
      expect(profile.segwit.length).toBeGreaterThan(0)
      expect(() => JSON.parse(toPrettyJson(profile.receive))).not.toThrow()
      expect(() => JSON.parse(toPrettyJson(profile.spend))).not.toThrow()
      expect(toPrettyJson(profile.receive)).toContain('scriptPubKey')
    }
    expect(
      ADDRESS_PROFILES.filter((item) => item.exposure === 'on-receive').map((item) => item.id),
    ).toEqual(['P2PK', 'P2TR'])
  })

  it('shows the spend-side witness or script details each type actually reveals', () => {
    const byId = Object.fromEntries(ADDRESS_PROFILES.map((item) => [item.id, item]))
    expect(toPrettyJson(byId.P2PKH.spend)).toContain('pubkey')
    expect(toPrettyJson(byId.P2SH.spend)).toContain('redeemScript')
    expect(toPrettyJson(byId.P2WPKH.spend)).toContain('witness')
    expect(toPrettyJson(byId.P2WPKH.spend)).toContain('wtxid')
    expect(toPrettyJson(byId.P2WSH.spend)).toContain('3 of 5')
    expect(toPrettyJson(byId.P2WSH.spend)).toContain('公钥 5')
    expect(toPrettyJson(byId.P2TR.receive)).toContain('Q = P + t * G')
    expect(toPrettyJson(byId.P2TR.spend)).toContain('64 字节 Schnorr')
    expect(byId.P2PKH.status).toContain('并未淘汰')
    expect(byId.P2SH.status).toContain('并未淘汰')
    expect(byId.P2SH.prefix).toContain('nested SegWit')
  })
})

describe('quiz grading', () => {
  it('has six single-choice questions with exactly one correct option', () => {
    expect(QUIZ).toHaveLength(6)
    for (const question of QUIZ) {
      expect(question.options.length).toBeGreaterThanOrEqual(4)
      expect(new Set(question.options.map((option) => option.id)).size).toBe(question.options.length)
      expect(question.options.filter((option) => option.id === question.answerId)).toHaveLength(1)
      expect(question.explanation.length).toBeGreaterThan(20)
    }
  })

  it('scores a perfect paper, an empty paper, and a mixed paper', () => {
    const perfect = Object.fromEntries(QUIZ.map((question) => [question.id, question.answerId]))
    expect(gradeQuiz(QUIZ, perfect)).toMatchObject({ score: 6, total: 6, answered: 6 })
    expect(gradeQuiz(QUIZ, {})).toMatchObject({ score: 0, total: 6, answered: 0 })

    const mixed = { ...perfect, signatures: 'all-bitcoin' }
    const grade = gradeQuiz(QUIZ, mixed)
    expect(grade.score).toBe(5)
    expect(grade.results.find((item) => item.id === 'signatures')?.correct).toBe(false)
  })

  it('keeps each question tied to the lesson it checks', () => {
    const blob = collectStrings(QUIZ).join('\n')
    expect(blob).toContain('9.5 BTC')
    expect(blob).toContain('sat/vB')
    expect(blob).toContain('RBF')
    expect(blob).toContain('P2WSH')
    expect(blob).toContain('testmempoolaccept')
    expect(blob).toContain('并没有淘汰')
    expect(blob).toContain('Schnorr')
    expect(blob).toContain('EdDSA')
  })
})

describe('local progress and rich text', () => {
  it('round-trips completed modules and ignores unknown ids', () => {
    const store = memoryStore()
    expect(loadProgress(store)).toEqual([])
    saveProgress(store, ['utxo', 'fees'])
    expect(loadProgress(store)).toEqual(['utxo', 'fees'])
    expect(toggleProgress(['utxo'], 'utxo')).toEqual([])
    expect(toggleProgress(['utxo'], 'lab')).toEqual(['utxo', 'lab'])
    expect(sanitizeProgress(['utxo', 'nope', 'utxo', 3])).toEqual(['utxo'])

    const broken = memoryStore({ [PROGRESS_KEY]: '{not json' })
    expect(loadProgress(broken)).toEqual([])
  })

  it('tokenizes bold and code markers without eating unmatched text', () => {
    expect(tokenizeRich('看 **sat/vB** 和 {{Witness}}。')).toEqual([
      { kind: 'text', text: '看 ' },
      { kind: 'strong', text: 'sat/vB' },
      { kind: 'text', text: ' 和 ' },
      { kind: 'code', text: 'Witness' },
      { kind: 'text', text: '。' },
    ])
    expect(tokenizeRich('没有标记')).toEqual([{ kind: 'text', text: '没有标记' }])
    expect(tokenizeRich('')).toEqual([])
  })
})
