import { RichText } from '../components/RichText'
import { ADDRESS_PROFILES } from '../lib/addresses'
import {
  BLOCK_979918,
  CONSOLIDATION_TX,
  HALVINGS,
  getModule,
  moduleNeighbors,
  type Block,
} from '../lib/curriculum'
import type { TrackedModuleId } from '../lib/progress'
import { routeHref } from '../lib/routes'

interface LessonPageProps {
  moduleId: string
  done: boolean
  onToggleDone: (id: TrackedModuleId) => void
}

function formatInt(value: number): string {
  return value.toLocaleString('en-US')
}

function BlockView({ block }: { block: Block }) {
  switch (block.type) {
    case 'p':
      return (
        <p>
          <RichText text={block.text} />
        </p>
      )
    case 'ul':
      return (
        <ul>
          {block.items.map((item) => (
            <li key={item}>
              <RichText text={item} />
            </li>
          ))}
        </ul>
      )
    case 'ol':
      return (
        <ol>
          {block.items.map((item) => (
            <li key={item}>
              <RichText text={item} />
            </li>
          ))}
        </ol>
      )
    case 'formula':
      return <p className="formula">{block.text}</p>
    case 'table':
      return (
        <div className="table-wrap">
          <table className="lesson-table">
            {block.caption ? <caption>{block.caption}</caption> : null}
            <thead>
              <tr>
                {block.headers.map((header) => (
                  <th key={header}>{header}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {block.rows.map((row) => (
                <tr key={row.join('|')}>
                  {row.map((cell) => (
                    <td key={cell}>
                      <RichText text={cell} />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )
    case 'facts':
      return (
        <div className="fact-grid">
          {block.items.map((item) => (
            <div key={item.label}>
              <span>{item.label}</span>
              <b>{item.value}</b>
            </div>
          ))}
        </div>
      )
    case 'callout':
      return (
        <div className={`banner ${block.tone}`}>
          <strong>{block.title}</strong>
          <p>
            <RichText text={block.body} />
          </p>
        </div>
      )
    case 'links':
      return (
        <p className="lesson-links">
          {block.items.map((item) => (
            <a key={item.href} href={item.href} target="_blank" rel="noreferrer">
              {item.label}
            </a>
          ))}
        </p>
      )
    case 'cta':
      return (
        <div className="cta-block">
          <a className="cta" href={block.href}>
            {block.label}
          </a>
          {block.note ? <p className="muted">{block.note}</p> : null}
        </div>
      )
    case 'timeline':
      return (
        <div>
          <p className="muted">{block.caption}</p>
          <div className="timeline">
            {block.items.map((item) => (
              <div key={item.label} className={`tick ${item.kind}`}>
                <strong>{item.label}</strong>
                <span>{item.detail}</span>
              </div>
            ))}
          </div>
        </div>
      )
    case 'consolidation':
      return (
        <div className="fact-grid wide-facts">
          <div>
            <span>区块</span>
            <b>{CONSOLIDATION_TX.block}</b>
          </div>
          <div className="fact-span">
            <span>TxID</span>
            <b className="txid">{CONSOLIDATION_TX.txid}</b>
          </div>
          <div>
            <span>Inputs / Outputs</span>
            <b>
              {CONSOLIDATION_TX.inputs} / {CONSOLIDATION_TX.outputs}
            </b>
          </div>
          <div>
            <span>输入</span>
            <b>{CONSOLIDATION_TX.inputBtc} BTC</b>
          </div>
          <div>
            <span>输出</span>
            <b>{CONSOLIDATION_TX.outputBtc} BTC</b>
          </div>
          <div>
            <span>手续费</span>
            <b>{formatInt(CONSOLIDATION_TX.feeSats)} sats</b>
          </div>
          <div>
            <span>weight</span>
            <b>{formatInt(CONSOLIDATION_TX.weightWu)} WU</b>
          </div>
          <div>
            <span>vsize</span>
            <b>
              {CONSOLIDATION_TX.vsizeVb.toLocaleString('en-US', {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2,
              })}{' '}
              vB
            </b>
          </div>
          <div>
            <span>费率</span>
            <b>{CONSOLIDATION_TX.feeRate.toFixed(2)} sat/vB</b>
          </div>
          <div>
            <span>类型</span>
            <b>{CONSOLIDATION_TX.type}</b>
          </div>
        </div>
      )
    case 'halving':
      return (
        <div className="table-wrap">
          <table className="lesson-table">
            <caption>区块补贴减半</caption>
            <thead>
              <tr>
                <th>补贴</th>
                <th>说明</th>
              </tr>
            </thead>
            <tbody>
              {HALVINGS.map((item) => (
                <tr key={item.subsidy}>
                  <td>{item.subsidy} BTC</td>
                  <td>{item.note}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )
    case 'block-sample':
      return (
        <div className="fact-grid">
          <div>
            <span>区块高度</span>
            <b>{BLOCK_979918.height}</b>
          </div>
          <div>
            <span>矿池</span>
            <b>{BLOCK_979918.pool}</b>
          </div>
          <div>
            <span>大小</span>
            <b>{BLOCK_979918.size}</b>
          </div>
          <div>
            <span>权重</span>
            <b>{BLOCK_979918.weight}</b>
          </div>
          <div>
            <span>交易数</span>
            <b>{formatInt(BLOCK_979918.txCount)}</b>
          </div>
          <div>
            <span>总手续费</span>
            <b>{BLOCK_979918.feeLabel}</b>
          </div>
          <div>
            <span>补贴 + 手续费</span>
            <b>{BLOCK_979918.rewardLabel}</b>
          </div>
        </div>
      )
    case 'address-table':
      return (
        <div className="table-wrap">
          <table className="lesson-table">
            <caption>六种地址：前缀、公钥暴露时机、现状</caption>
            <thead>
              <tr>
                <th>类型</th>
                <th>前缀 / 形态</th>
                <th>公钥暴露</th>
                <th>SegWit</th>
                <th>现状</th>
              </tr>
            </thead>
            <tbody>
              {ADDRESS_PROFILES.map((profile) => (
                <tr key={profile.id}>
                  <td>{profile.switchLabel}</td>
                  <td>{profile.prefix}</td>
                  <td>{profile.exposureLabel}</td>
                  <td>{profile.segwit}</td>
                  <td>{profile.status}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )
    default: {
      const exhaustive: never = block
      return exhaustive
    }
  }
}

export function LessonPage({ moduleId, done, onToggleDone }: LessonPageProps) {
  const lesson = getModule(moduleId)
  if (!lesson) return null
  const neighbors = moduleNeighbors(lesson.id)

  return (
    <div className="site-frame lesson-frame">
      <div className="lesson-wrap">
        <aside className="toc">
          <p className="kicker">本模块目录</p>
          {lesson.sections.map((section) => (
            <button
              key={section.id}
              type="button"
              className="toc-link"
              onClick={() =>
                document.getElementById(section.id)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
              }
            >
              {section.heading}
            </button>
          ))}
        </aside>
        <article className="lesson">
          <p className="kicker">模块 {lesson.index} / 5</p>
          <h1>{lesson.title}</h1>
          <p className="subtitle">{lesson.summary}</p>
          {lesson.sections.map((section) => (
            <section key={section.id} id={section.id} className="lesson-section">
              <h2>{section.heading}</h2>
              {section.blocks.map((block, index) => (
                <BlockView key={`${section.id}-${index}`} block={block} />
              ))}
            </section>
          ))}
          <div className="lesson-end">
            <button
              type="button"
              className={`btn ${done ? 'ghost' : 'primary'}`}
              aria-pressed={done}
              onClick={() => onToggleDone(lesson.id)}
            >
              {done ? '已标记为学完，点击取消' : '标记本模块已学完'}
            </button>
            <nav className="pager" aria-label="模块翻页">
              {neighbors.prev ? (
                <a href={routeHref(`/learn/${neighbors.prev.id}`)}>上一模块 · {neighbors.prev.title}</a>
              ) : (
                <a href="#/">返回学习总览</a>
              )}
              {neighbors.next ? (
                <a href={routeHref(`/learn/${neighbors.next.id}`)}>下一模块 · {neighbors.next.title}</a>
              ) : (
                <a href="#/tools/quiz">去做随堂测验</a>
              )}
            </nav>
          </div>
        </article>
      </div>
    </div>
  )
}
