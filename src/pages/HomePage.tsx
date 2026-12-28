import { RichText } from '../components/RichText'
import { MODULES, OPENING_CASE } from '../lib/curriculum'
import { TRACKED_MODULES, type TrackedModuleId } from '../lib/progress'
import { LEARN_ROUTES, TOOL_ROUTES, routeHref } from '../lib/routes'

interface HomePageProps {
  done: TrackedModuleId[]
}

export function HomePage({ done }: HomePageProps) {
  const next = MODULES.find((item) => !done.includes(item.id))
  const percent = Math.round((done.length / TRACKED_MODULES.length) * 100)

  return (
    <div className="site-frame">
      <section className="hero">
        <div>
          <p className="kicker">从真实链上事件切入</p>
          <h1>BTC 小白学习站</h1>
          <p className="subtitle">
            给零基础和运维背景的读者。中文讲解，技术名词保留英文。由浅入深搞懂 Bitcoin 交易底层原理：UTXO、手续费、地址类型、多签和冷钱包红线。
          </p>
          <div className="hero-actions">
            <a className="cta" href={routeHref(next ? `/learn/${next.id}` : '/tools/quiz')}>
              {next ? `继续学习 · 模块 ${next.index}` : '去做随堂测验'}
            </a>
            <a className="cta secondary" href="#/tools/simulator">
              打开 UTXO 模拟器
            </a>
          </div>
        </div>
        <aside className="progress-card">
          <p className="kicker">本地进度</p>
          <strong>
            {done.length} / {TRACKED_MODULES.length}
          </strong>
          <div
            className="bar"
            role="progressbar"
            aria-valuemin={0}
            aria-valuemax={TRACKED_MODULES.length}
            aria-valuenow={done.length}
            aria-label="知识模块进度"
          >
            <span style={{ width: `${percent}%` }} />
          </div>
          <p className="muted">进度只保存在这台浏览器的 localStorage，不会上传。</p>
        </aside>
      </section>

      <section className="case-card">
        <p className="kicker">开篇引子 · {OPENING_CASE.date}</p>
        <h2>{OPENING_CASE.title}</h2>
        {OPENING_CASE.paragraphs.map((paragraph) => (
          <p key={paragraph}>
            <RichText text={paragraph} />
          </p>
        ))}
      </section>

      <section className="roadmap-block">
        <header className="section-head">
          <div>
            <p className="kicker">学习路线</p>
            <h2>五个模块，再动手，再自测</h2>
          </div>
        </header>
        <ol className="roadmap">
          {LEARN_ROUTES.map((route) => {
            const lesson = MODULES.find((item) => item.id === route.id)
            const finished = done.includes(route.id as TrackedModuleId)
            return (
              <li key={route.path}>
                <a className={`step ${finished ? 'done' : ''}`} href={routeHref(route.path)}>
                  <span className="step-index">{String(lesson?.index ?? '').padStart(2, '0')}</span>
                  <span>
                    <strong>{route.nav}</strong>
                    <small>{lesson?.summary ?? route.blurb}</small>
                  </span>
                  <em>{finished ? '已学' : '未学'}</em>
                </a>
              </li>
            )
          })}
        </ol>
      </section>

      <section className="roadmap-block">
        <header className="section-head">
          <div>
            <p className="kicker">互动工具</p>
            <h2>看懂之后，亲手点一遍</h2>
          </div>
        </header>
        <div className="tool-grid">
          {TOOL_ROUTES.map((route) => (
            <a key={route.path} className="tool-card" href={routeHref(route.path)}>
              <p className="kicker">{route.kicker}</p>
              <strong>{route.nav}</strong>
              <span>{route.blurb}</span>
            </a>
          ))}
        </div>
      </section>
    </div>
  )
}
