import { useMemo, useState } from 'react'
import { FeeEngine } from './components/FeeEngine'
import { MinerCompare } from './components/MinerCompare'
import { TxBuilder } from './components/TxBuilder'
import { UtxoPool } from './components/UtxoPool'
import {
  buildTransaction,
  feeForSize,
  estimateTxSize,
  parseBtcInput,
  type ScriptType,
  type Utxo,
} from './lib/bitcoin'
import {
  INITIAL_UTXOS,
  makeConsolidationUtxos,
  makeCustomUtxo,
  type PresetId,
} from './lib/samples'
import './App.css'

const DEFAULT_SELECTED = ['daily-05']

export default function App() {
  const [utxos, setUtxos] = useState<Utxo[]>(INITIAL_UTXOS)
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set(DEFAULT_SELECTED))
  const [recipientBtc, setRecipientBtc] = useState('0.35')
  const [recipientType, setRecipientType] = useState<ScriptType>('P2WPKH')
  const [changeType, setChangeType] = useState<ScriptType>('P2WPKH')
  const [includeChange, setIncludeChange] = useState(true)
  const [feeRate, setFeeRate] = useState(12)
  const [activePreset, setActivePreset] = useState<PresetId | null>('normal')
  const [customCount, setCustomCount] = useState(1)

  const selected = useMemo(
    () => utxos.filter((item) => selectedIds.has(item.id)),
    [utxos, selectedIds],
  )

  const recipientSats = parseBtcInput(recipientBtc) ?? 0

  const result = useMemo(
    () =>
      buildTransaction({
        inputs: selected,
        recipientSats,
        recipientType,
        changeType,
        includeChange,
        feeRateSatVb: feeRate,
      }),
    [selected, recipientSats, recipientType, changeType, includeChange, feeRate],
  )

  function applyPreset(id: PresetId) {
    setActivePreset(id)
    if (id === 'normal') {
      setUtxos(INITIAL_UTXOS)
      setSelectedIds(new Set(['daily-05']))
      setRecipientBtc('0.35')
      setRecipientType('P2WPKH')
      setChangeType('P2WPKH')
      setIncludeChange(true)
      setFeeRate(12)
      return
    }
    if (id === 'forgotten-change') {
      setUtxos(INITIAL_UTXOS)
      setSelectedIds(new Set(['vault-10']))
      setRecipientBtc('0.5')
      setRecipientType('P2WPKH')
      setChangeType('P2WPKH')
      setIncludeChange(false)
      setFeeRate(12)
      return
    }
    const fragments = makeConsolidationUtxos(50)
    const total = fragments.reduce((sum, item) => sum + item.valueSats, 0)
    const size = estimateTxSize(
      fragments.map((item) => item.type),
      ['P2WPKH'],
    )
    const fee = feeForSize(size.vbytes, 12)
    const pay = Math.max(0, total - fee)
    setUtxos(fragments)
    setSelectedIds(new Set(fragments.map((item) => item.id)))
    setRecipientBtc((pay / 100_000_000).toFixed(8))
    setRecipientType('P2WPKH')
    setChangeType('P2WPKH')
    setIncludeChange(false)
    setFeeRate(12)
  }

  function resetAll() {
    applyPreset('normal')
    setCustomCount(1)
  }

  return (
    <div className="app-shell">
      <header className="topbar">
        <div>
          <p className="kicker">Bitcoin Engineering Console</p>
          <h1>BTC UTXO 与手续费率交互模拟器</h1>
          <p className="subtitle">
            本地教学模拟：观察 UTXO 选择、Change Output、vByte 与 sat/vB 如何决定矿工费。不连接 Bitcoin 网络，不广播交易。
          </p>
        </div>
        <div className="top-meta">
          <span>1 BTC = 100,000,000 sats</span>
          <span>费率区间 1–200 sat/vB</span>
        </div>
      </header>

      <main className="layout">
        <UtxoPool
          utxos={utxos}
          selectedIds={selectedIds}
          activePreset={activePreset}
          onToggle={(id) => {
            setActivePreset(null)
            setSelectedIds((prev) => {
              const next = new Set(prev)
              if (next.has(id)) next.delete(id)
              else next.add(id)
              return next
            })
          }}
          onSelectAll={() => {
            setActivePreset(null)
            setSelectedIds(new Set(utxos.map((item) => item.id)))
          }}
          onClearSelection={() => {
            setActivePreset(null)
            setSelectedIds(new Set())
          }}
          onAdd={(valueSats, type, label) => {
            const created = makeCustomUtxo(valueSats, type, label, customCount)
            setCustomCount((n) => n + 1)
            setUtxos((prev) => [created, ...prev])
            setSelectedIds((prev) => new Set(prev).add(created.id))
            setActivePreset(null)
          }}
          onReset={resetAll}
          onPreset={applyPreset}
        />

        <div className="stack">
          <TxBuilder
            selectedCount={selected.length}
            recipientBtc={recipientBtc}
            recipientType={recipientType}
            changeType={changeType}
            includeChange={includeChange}
            result={result}
            onRecipientBtc={(value) => {
              setRecipientBtc(value)
              setActivePreset(null)
            }}
            onRecipientType={(value) => {
              setRecipientType(value)
              setActivePreset(null)
            }}
            onChangeType={(value) => {
              setChangeType(value)
              setActivePreset(null)
            }}
            onIncludeChange={(value) => {
              setIncludeChange(value)
              setActivePreset(null)
            }}
          />
          <FeeEngine feeRate={feeRate} result={result} onFeeRate={setFeeRate} />
        </div>
      </main>

      <MinerCompare
        current={result}
        currentAmountSats={result.recipientSats}
        currentInputTypes={selected.map((item) => item.type)}
      />
    </div>
  )
}
