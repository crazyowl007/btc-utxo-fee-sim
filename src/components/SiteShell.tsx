import { useEffect, useRef, useState, type ReactNode } from 'react'
import { LEARN_ROUTES, TOOL_ROUTES, routeHref, type Route } from '../lib/routes'

interface SiteShellProps {
  route: Route | undefined
  doneCount: number
  children: ReactNode
}

function NavMenu({
  label,
  items,
  path,
}: {
  label: string
  items: Route[]
  path: string | undefined
}) {
  const active = items.some((item) => item.path === path)
  return (
    <details className={`nav-group ${active ? 'active' : ''}`}>
      <summary>{label}</summary>
      <div className="nav-menu">
        {items.map((item) => (
          <a
            key={item.path}
            href={routeHref(item.path)}
            className={item.path === path ? 'active' : ''}
            aria-current={item.path === path ? 'page' : undefined}
          >
            <span>{item.nav}</span>
            <small>{item.kicker}</small>
          </a>
        ))}
      </div>
    </details>
  )
}

export function SiteShell({ route, doneCount, children }: SiteShellProps) {
  const [menuFor, setMenuFor] = useState<string | null>(null)
  const navRef = useRef<HTMLElement>(null)
  const path = route?.path
  const menuOpen = menuFor !== null && menuFor === (path ?? '')

  useEffect(() => {
    navRef.current?.querySelectorAll('details[open]').forEach((node) => node.removeAttribute('open'))
    window.scrollTo(0, 0)
  }, [path])

  return (
    <div className="site">
      <header className="site-header">
        <div className="site-header-inner">
          <a className="brand" href="#/">
            <span className="brand-mark" aria-hidden="true">
              ₿
            </span>
            <span>
              <strong>BTC 小白学习站</strong>
              <small>从链上事件读懂交易</small>
            </span>
          </a>
          <span className="progress-chip" title="知识模块进度，保存在这台浏览器">
            已学 {doneCount}/5
          </span>
          <button
            type="button"
            className="nav-toggle"
            aria-expanded={menuOpen}
            aria-controls="site-nav"
            onClick={() => setMenuFor((current) => (current === (path ?? '') ? null : (path ?? '')))}
          >
            {menuOpen ? '关闭' : '菜单'}
          </button>
          <nav
            id="site-nav"
            ref={navRef}
            className={`site-nav ${menuOpen ? 'open' : ''}`}
            aria-label="站点导航"
            onClick={(event) => {
              const target = event.target
              if (target instanceof HTMLAnchorElement) {
                navRef.current?.querySelectorAll('details[open]').forEach((node) => node.removeAttribute('open'))
                setMenuFor(null)
              }
            }}
          >
            <a
              href="#/"
              className={path === '/' ? 'active' : ''}
              aria-current={path === '/' ? 'page' : undefined}
            >
              学习总览
            </a>
            <NavMenu label="知识模块" items={LEARN_ROUTES} path={path} />
            <NavMenu label="互动工具" items={TOOL_ROUTES} path={path} />
          </nav>
        </div>
      </header>
      {children}
      <footer className="site-footer">
        <p>
          本站是本地教学页面，不连接 Bitcoin 网络，不广播交易。除模块 2 标明的区块 979914、979918
          和那一笔合并交易外，地址和 JSON 都是简化示例。
        </p>
      </footer>
    </div>
  )
}
