import { useMemo, useState, type FormEvent } from 'react'
import {
  SCRIPT_META,
  SCRIPT_TYPES,
  isDust,
  parseBtcInput,
  type ScriptType,
  type Utxo,
} from '../lib/bitcoin'
import { formatBtc, formatSats, shortAddress } from '../lib/format'
import { PRESETS, type PresetId } from '../lib/samples'

interface UtxoPoolProps {
  utxos: Utxo[]
  selectedIds: Set<string>
  activePreset: PresetId | null
  onToggle: (id: string) => void
  onSelectAll: () => void
  onClearSelection: () => void
  onAdd: (valueSats: number, type: ScriptType, label: string) => void
  onReset: () => void
  onPreset: (id: PresetId) => void
}

export function UtxoPool({
  utxos,
  selectedIds,
  activePreset,
  onToggle,
  onSelectAll,
  onClearSelection,
  onAdd,
  onReset,
  onPreset,
}: UtxoPoolProps) {
  const [amount, setAmount] = useState('0.025')
  const [type, setType] = useState<ScriptType>('P2WPKH')
  const [label, setLabel] = useState('')
  const [error, setError] = useState('')

  const selectedTotal = useMemo(
    () => utxos.filter((item) => selectedIds.has(item.id)).reduce((sum, item) => sum + item.valueSats, 0),
    [utxos, selectedIds],
  )

  function submitCustom(event: FormEvent) {
    event.preventDefault()
    const sats = parseBtcInput(amount)
    if (sats === null || sats <= 0) {
      setError('请输入大于 0 的 BTC 金额，最多 8 位小数。')
      return
    }
    setError('')
    onAdd(sats, type, label)
    setLabel('')
  }

  return (
    <section className="panel">
      <header className="panel-head">
        <div>
          <p className="kicker">01 · Coin Selection</p>
          <h2>UTXO 钱包池</h2>
        </div>
        <button type="button" className="btn ghost" onClick={onReset}>
          重置钱包池
        </button>
      </header>

      <div className="preset-row">
        {PRESETS.map((preset) => (
          <button
            key={preset.id}
            type="button"
            className={`preset ${activePreset === preset.id ? 'active' : ''}`}
            onClick={() => onPreset(preset.id)}
          >
            <strong>{preset.title}</strong>
            <span>{preset.summary}</span>
          </button>
        ))}
      </div>

      <div className="pool-toolbar">
        <div className="stat-inline">
          已选 <b>{selectedIds.size}</b> / {utxos.length} · {formatBtc(selectedTotal)} BTC
        </div>
        <div className="toolbar-actions">
          <button type="button" className="btn tiny" onClick={onSelectAll}>
            全选
          </button>
          <button type="button" className="btn tiny" onClick={onClearSelection}>
            清空选择
          </button>
        </div>
      </div>

      <ul className="utxo-list">
        {utxos.map((item) => {
          const selected = selectedIds.has(item.id)
          const dust = isDust(item.valueSats, item.type)
          return (
            <li key={item.id}>
              <button
                type="button"
                className={`utxo-card ${selected ? 'selected' : ''} ${dust ? 'dust' : ''}`}
                onClick={() => onToggle(item.id)}
                aria-pressed={selected}
              >
                <span className="check">{selected ? '●' : '○'}</span>
                <span className="utxo-main">
                  <span className="utxo-top">
                    <strong>{item.label}</strong>
                    <em className={`badge ${item.type.toLowerCase()}`}>{SCRIPT_META[item.type].short}</em>
                    {dust ? <em className="badge dust">Dust</em> : null}
                  </span>
                  <span className="mono muted">{shortAddress(item.address)}</span>
                </span>
                <span className="utxo-amt">
                  <b>{formatBtc(item.valueSats)}</b>
                  <small>{formatSats(item.valueSats)} sats</small>
                </span>
              </button>
            </li>
          )
        })}
      </ul>

      <form className="add-form" onSubmit={submitCustom}>
        <h3>添加自定义 UTXO</h3>
        <div className="form-grid">
          <label>
            金额 (BTC)
            <input value={amount} onChange={(e) => setAmount(e.target.value)} inputMode="decimal" />
          </label>
          <label>
            地址类型
            <select value={type} onChange={(e) => setType(e.target.value as ScriptType)}>
              {SCRIPT_TYPES.map((item) => (
                <option key={item} value={item}>
                  {SCRIPT_META[item].label}
                </option>
              ))}
            </select>
          </label>
          <label>
            备注
            <input value={label} onChange={(e) => setLabel(e.target.value)} placeholder="可选" />
          </label>
        </div>
        {error ? <p className="form-error">{error}</p> : null}
        <button type="submit" className="btn primary">
          加入钱包池
        </button>
      </form>
    </section>
  )
}
