import {
  FEE_PRESETS,
  confirmationPriority,
  type TxBuildResult,
} from '../lib/bitcoin'
import { formatBtc, formatRate, formatSats, formatVb } from '../lib/format'

interface FeeEngineProps {
  feeRate: number
  result: TxBuildResult
  onFeeRate: (value: number) => void
}

export function FeeEngine({ feeRate, result, onFeeRate }: FeeEngineProps) {
  const priority = confirmationPriority(feeRate)
  const input = result.inputTotalSats || 1
  const recipientPct = Math.max(0, (result.recipientSats / input) * 100)
  const changePct = Math.max(0, (result.changeSats / input) * 100)
  const feePct = Math.max(0, (result.feeSats / input) * 100)

  return (
    <section className="panel">
      <header className="panel-head">
        <div>
          <p className="kicker">03 · Fee Market</p>
          <h2>vByte 体积与费率引擎</h2>
        </div>
      </header>

      <label className="slider-block">
        <span>
          目标费率 <b className="mono">{feeRate} sat/vB</b>
        </span>
        <input
          type="range"
          min={1}
          max={200}
          value={feeRate}
          onChange={(e) => onFeeRate(Number(e.target.value))}
        />
      </label>

      <div className="preset-chips">
        {FEE_PRESETS.map((preset) => (
          <button
            key={preset.id}
            type="button"
            className={`chip ${feeRate === preset.satVb ? 'active' : ''}`}
            onClick={() => onFeeRate(preset.satVb)}
            title={preset.hint}
          >
            {preset.label}
            <small>{preset.satVb} sat/vB</small>
          </button>
        ))}
      </div>

      <p className="priority">
        预估确认优先级：<b>{priority.level}</b> · {priority.detail}
      </p>

      <div className="metric-grid">
        <article className="metric">
          <span>Total vBytes</span>
          <strong>{result.vbytes}</strong>
          <small>
            {formatVb(result.exactVbytes)} vB 精确值 · {formatSats(result.weight)} WU
          </small>
        </article>
        <article className="metric">
          <span>Total Fee</span>
          <strong>{formatSats(result.feeSats)} sats</strong>
          <small>{formatBtc(result.feeSats)} BTC</small>
        </article>
        <article className={`metric ${result.forgottenChangeDanger ? 'alert' : ''}`}>
          <span>Effective Fee Rate</span>
          <strong>{formatRate(result.effectiveFeeRate)}</strong>
          <small>sat/vB · 目标 {feeRate} sat/vB</small>
        </article>
      </div>

      <div className="size-break">
        <div>
          <span>序列化</span>
          <b>{result.size.segwit ? 'SegWit · 10.5 vB overhead' : 'Legacy · 10 vB overhead'}</b>
        </div>
        <div>
          <span>Inputs</span>
          <b>
            {result.size.inputCount} · {formatVb(result.size.inputWeight / 4)} vB
          </b>
        </div>
        <div>
          <span>Outputs</span>
          <b>
            {result.size.outputCount} · {formatVb(result.size.outputWeight / 4)} vB
          </b>
        </div>
      </div>

      <div className="flow">
        <p className="flow-title">资金流向 · Inputs → Recipient Output + Change Output + Miner Fee</p>
        <div className="flow-bar" role="img" aria-label="交易资金流向">
          <span className="seg recipient" style={{ width: `${recipientPct}%` }} />
          <span className="seg change" style={{ width: `${changePct}%` }} />
          <span className="seg fee" style={{ width: `${feePct}%` }} />
        </div>
        <ul className="flow-legend">
          <li>
            <i className="recipient" /> Recipient {formatBtc(result.recipientSats)} BTC
          </li>
          <li>
            <i className="change" /> Change {formatBtc(result.changeSats)} BTC
          </li>
          <li>
            <i className="fee" /> Miner Fee {formatBtc(result.feeSats)} BTC
          </li>
        </ul>
      </div>

      <p className="fineprint">
        体积按典型已签名交易估算：P2PKH Input ≈ 148 vB，P2WPKH ≈ 68 vB，P2TR ≈ 57.5 vB；Output 分别为 34 / 31 / 43
        vB。计费虚拟体积取 ceil(weight / 4)。手续费 = ceil(vBytes × sat/vB)。
      </p>
    </section>
  )
}
