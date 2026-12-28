import {
  DUST_SATS,
  SCRIPT_META,
  SCRIPT_TYPES,
  type ScriptType,
  type TxBuildResult,
} from '../lib/bitcoin'
import { formatBtc, formatRate, formatSats } from '../lib/format'

interface TxBuilderProps {
  selectedCount: number
  recipientBtc: string
  recipientType: ScriptType
  changeType: ScriptType
  includeChange: boolean
  result: TxBuildResult
  onRecipientBtc: (value: string) => void
  onRecipientType: (value: ScriptType) => void
  onChangeType: (value: ScriptType) => void
  onIncludeChange: (value: boolean) => void
}

export function TxBuilder({
  selectedCount,
  recipientBtc,
  recipientType,
  changeType,
  includeChange,
  result,
  onRecipientBtc,
  onRecipientType,
  onChangeType,
  onIncludeChange,
}: TxBuilderProps) {
  return (
    <section className="panel">
      <header className="panel-head">
        <div>
          <p className="kicker">02 · Transaction</p>
          <h2>交易构造器</h2>
        </div>
      </header>

      <div className="metric-grid two">
        <article className="metric">
          <span>已选 Inputs 合计</span>
          <strong>{formatBtc(result.inputTotalSats)} BTC</strong>
          <small>
            {selectedCount} Input · {formatSats(result.inputTotalSats)} sats
          </small>
        </article>
        <article className="metric">
          <span>Recipient 支付金额</span>
          <strong>{formatBtc(result.recipientSats)} BTC</strong>
          <small>{formatSats(result.recipientSats)} sats</small>
        </article>
      </div>

      <div className="form-grid">
        <label>
          支付金额 (BTC)
          <input
            value={recipientBtc}
            onChange={(e) => onRecipientBtc(e.target.value)}
            inputMode="decimal"
          />
        </label>
        <label>
          Recipient Output 类型
          <select
            value={recipientType}
            onChange={(e) => onRecipientType(e.target.value as ScriptType)}
          >
            {SCRIPT_TYPES.map((item) => (
              <option key={item} value={item}>
                {SCRIPT_META[item].label}
              </option>
            ))}
          </select>
        </label>
        <label>
          Change Address 类型
          <select value={changeType} onChange={(e) => onChangeType(e.target.value as ScriptType)}>
            {SCRIPT_TYPES.map((item) => (
              <option key={item} value={item}>
                {SCRIPT_META[item].label}
              </option>
            ))}
          </select>
        </label>
      </div>

      <label className={`toggle-card ${!includeChange && result.forgottenChangeDanger ? 'danger' : ''}`}>
        <input
          type="checkbox"
          checked={includeChange}
          onChange={(e) => onIncludeChange(e.target.checked)}
        />
        <span>
          <strong>是否包含找零输出 (Include Change Output)</strong>
          <small>
            关闭后，未分配余额 Inputs − Recipient 会全部成为矿工费，不会退回钱包。
          </small>
        </span>
      </label>

      {!includeChange && result.forgottenChangeDanger ? (
        <div className="banner danger">
          <strong>危险：找零输出已关闭</strong>
          <p>
            当前交易只有 Recipient Output。未花完的 {formatBtc(Math.max(0, result.inputTotalSats - result.recipientSats))} BTC
            将全部支付给矿工。手写交易时漏写 Change Output，是真实世界里最昂贵的失误之一。
          </p>
        </div>
      ) : null}

      {!includeChange && !result.forgottenChangeDanger && !result.insufficientFunds ? (
        <div className="banner info">
          <strong>单 Output 交易</strong>
          <p>
            找零已关闭，Inputs − Recipient 的差额 {formatSats(result.feeSats)} sats 会作为矿工费。
            合并碎 UTXO 或精确支付时可以这样做，但必须先按目标 sat/vB 扣好手续费，否则余额会全部付给矿工。
          </p>
        </div>
      ) : null}

      {result.forgottenChangeDanger ? (
        <div className="banner danger">
          <strong>找零丢失警报</strong>
          <p>
            按当前费率本只需约 {formatSats(result.intendedFeeSats)} sats，实际矿工费却是{' '}
            {formatSats(result.feeSats)} sats（{formatBtc(result.feeSats)} BTC）。有效费率被抬到{' '}
            {formatRate(result.effectiveFeeRate)} sat/vB。
          </p>
        </div>
      ) : null}

      {result.dustWarning ? (
        <div className="banner warn">
          <strong>Dust 警告</strong>
          <p>
            计算出的找零低于 {SCRIPT_META[changeType].short} 的 Dust 阈值 {DUST_SATS[changeType]} sats。
            节点会把这种 Output 视为不标准，模拟器已将这笔 Dust 并入矿工费。
          </p>
        </div>
      ) : null}

      {result.recipientDustWarning ? (
        <div className="banner warn">
          <strong>Recipient Output 低于 Dust</strong>
          <p>
            {SCRIPT_META[recipientType].short} 的 Dust 阈值是 {DUST_SATS[recipientType]} sats。过小的支付可能无法被标准节点转发。
          </p>
        </div>
      ) : null}

      {result.insufficientFunds ? (
        <div className="banner warn">
          <strong>余额不足或尚未构造完成</strong>
          <p>请选择足够的 UTXO，并填写有效的 Recipient 金额。若启用找零，Inputs 还必须覆盖目标手续费。</p>
        </div>
      ) : null}

      {result.underpaying && !result.insufficientFunds ? (
        <div className="banner warn">
          <strong>实际费率低于目标 sat/vB</strong>
          <p>
            关闭找零后，剩余 {formatSats(result.feeSats)} sats 低于按当前体积估算的目标手续费{' '}
            {formatSats(result.intendedFeeSats)} sats。交易可能长时间停留在 Mempool。
          </p>
        </div>
      ) : null}

      <div className="note">
        <strong>Change Address 不要复用原地址</strong>
        <p>
          找零应打到一枚全新地址，而不是回到原来的 Input 地址。地址复用会把收支关联到同一身份；一旦该地址再次花费，还会暴露公钥。本模拟器默认把找零视为一枚新的{' '}
          {SCRIPT_META[changeType].prefix}… Change Address。
        </p>
      </div>

      <dl className="kv">
        <div>
          <dt>Change Output</dt>
          <dd>
            {result.changeOutputPresent
              ? `${formatBtc(result.changeSats)} BTC · ${formatSats(result.changeSats)} sats`
              : '无'}
          </dd>
        </div>
        <div>
          <dt>Miner Fee</dt>
          <dd>
            {formatBtc(result.feeSats)} BTC · {formatSats(result.feeSats)} sats
          </dd>
        </div>
      </dl>
    </section>
  )
}
