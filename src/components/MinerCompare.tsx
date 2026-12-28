import { useMemo, useState } from 'react'
import {
  compareTransaction,
  pickHigherPriority,
  repeatType,
  type ComparedTx,
  type ScriptType,
  type TxBuildResult,
} from '../lib/bitcoin'
import { formatBtc, formatRate, formatSats } from '../lib/format'

interface MinerCompareProps {
  current: TxBuildResult
  currentAmountSats: number
  currentInputTypes: ScriptType[]
}

function TxCard({ tx, winner }: { tx: ComparedTx; winner: boolean }) {
  return (
    <article className={`compare-card ${winner ? 'winner' : ''}`}>
      <header>
        <h3>{tx.name}</h3>
        {winner ? <em>矿工优先打包</em> : null}
      </header>
      <dl>
        <div>
          <dt>转账金额</dt>
          <dd>{formatBtc(tx.amountSats)} BTC</dd>
        </div>
        <div>
          <dt>Inputs / Outputs</dt>
          <dd>
            {tx.inputTypes.length} / {tx.outputTypes.length}
          </dd>
        </div>
        <div>
          <dt>vBytes</dt>
          <dd>{tx.vbytes}</dd>
        </div>
        <div>
          <dt>总手续费</dt>
          <dd>{formatSats(tx.feeSats)} sats</dd>
        </div>
        <div>
          <dt>sat/vB</dt>
          <dd className="rate">{formatRate(tx.feeRate)}</dd>
        </div>
      </dl>
    </article>
  )
}

export function MinerCompare({ current, currentAmountSats, currentInputTypes }: MinerCompareProps) {
  const [mode, setMode] = useState<'classic' | 'current'>('classic')
  const [sharedFee, setSharedFee] = useState(10_000)

  const classicA = useMemo(
    () =>
      compareTransaction({
        id: 'A',
        name: 'Tx A · 100 BTC',
        amountSats: 10_000_000_000,
        inputTypes: ['P2WPKH'],
        outputTypes: ['P2WPKH', 'P2WPKH'],
        feeSats: sharedFee,
      }),
    [sharedFee],
  )
  const classicB = useMemo(
    () =>
      compareTransaction({
        id: 'B',
        name: 'Tx B · 0.1 BTC / 50 Inputs',
        amountSats: 10_000_000,
        inputTypes: repeatType('P2WPKH', 50),
        outputTypes: ['P2WPKH'],
        feeSats: sharedFee,
      }),
    [sharedFee],
  )

  const currentTx = useMemo(
    () =>
      compareTransaction({
        id: 'current',
        name: '当前构造交易',
        amountSats: currentAmountSats,
        inputTypes: currentInputTypes.length > 0 ? currentInputTypes : ['P2WPKH'],
        outputTypes: current.outputTypes.length > 0 ? current.outputTypes : ['P2WPKH'],
        feeSats: current.feeSats,
      }),
    [current, currentAmountSats, currentInputTypes],
  )

  const benchmark = useMemo(
    () =>
      compareTransaction({
        id: 'bench',
        name: '基准交易 · 1 Input / 2 Outputs',
        amountSats: 100_000_000,
        inputTypes: ['P2WPKH'],
        outputTypes: ['P2WPKH', 'P2WPKH'],
        feeSats: current.intendedFeeSats || 1_692,
      }),
    [current.intendedFeeSats],
  )

  const left = mode === 'classic' ? classicA : currentTx
  const right = mode === 'classic' ? classicB : benchmark
  const winner = pickHigherPriority(left, right)

  return (
    <section className="panel wide">
      <header className="panel-head">
        <div>
          <p className="kicker">04 · Mempool</p>
          <h2>矿工打包优先级对比</h2>
        </div>
        <div className="mode-switch">
          <button
            type="button"
            className={mode === 'classic' ? 'active' : ''}
            onClick={() => setMode('classic')}
          >
            经典对照
          </button>
          <button
            type="button"
            className={mode === 'current' ? 'active' : ''}
            onClick={() => setMode('current')}
          >
            当前交易 vs 基准
          </button>
        </div>
      </header>

      <p className="lead">
        矿工按 <b>sat/vB</b> 竞价，因为区块空间按虚拟体积出售。转账金额更大、或总手续费相同，都不等于更高优先级。
      </p>

      {mode === 'classic' ? (
        <label className="inline-fee">
          两笔交易使用相同总手续费
          <input
            type="number"
            min={1}
            value={sharedFee}
            onChange={(e) => setSharedFee(Math.max(1, Number(e.target.value) || 1))}
          />
          sats
        </label>
      ) : (
        <p className="muted">
          基准交易按当前目标费率支付 1-in-2-out SegWit 的常规手续费；当前交易使用你正在构造的真实体积与矿工费。
        </p>
      )}

      <div className="compare-grid">
        <TxCard tx={left} winner={winner?.id === left.id} />
        <TxCard tx={right} winner={winner?.id === right.id} />
      </div>

      <div className="banner info">
        {winner ? (
          <p>
            在相同规则下，矿工会先打包 <b>{winner.name}</b>，因为它的费率是 {formatRate(winner.feeRate)} sat/vB。
            {mode === 'classic'
              ? ' Tx A 虽然转了 100 BTC，但体积小；Tx B 有 50 个 Inputs，同样总手续费被摊薄到更低的 sat/vB。'
              : ' 若当前交易因碎 UTXO 或忘记找零而改变了体积或总费用，优先级会立刻变化。'}
          </p>
        ) : (
          <p>两笔交易的 sat/vB 相同，矿工没有费率上的先后偏好。</p>
        )}
      </div>
    </section>
  )
}
