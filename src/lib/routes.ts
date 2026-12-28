export type RouteKind = 'home' | 'lesson' | 'tool'
export type RouteGroup = 'home' | 'learn' | 'tools'

export interface Route {
  path: string
  id: string
  kind: RouteKind
  group: RouteGroup
  nav: string
  short: string
  kicker: string
  title: string
  blurb: string
}

export const ROUTES: Route[] = [
  {
    path: '/',
    id: 'home',
    kind: 'home',
    group: 'home',
    nav: '学习总览',
    short: '总览',
    kicker: '首页',
    title: '学习总览',
    blurb: '从真实链上事件切入，由浅入深搞懂 Bitcoin 交易底层原理。',
  },
  {
    path: '/learn/utxo',
    id: 'utxo',
    kind: 'lesson',
    group: 'learn',
    nav: 'UTXO 模型与交易结构',
    short: 'UTXO',
    kicker: '模块 1',
    title: 'UTXO 模型与交易结构',
    blurb: '收钱是 Output，花钱是 Input。余额、找零、Dust 和隐式手续费都从这里长出来。',
  },
  {
    path: '/learn/fees',
    id: 'fees',
    kind: 'lesson',
    group: 'learn',
    nav: '手续费、Mempool、区块与 RBF',
    short: '手续费',
    kicker: '模块 2',
    title: '手续费、Mempool、区块与 RBF',
    blurb: '矿工按 sat/vB 排序。用一笔真实的零存整取，读懂体积、区块奖励和加价替换。',
  },
  {
    path: '/learn/addresses',
    id: 'addresses',
    kind: 'lesson',
    group: 'learn',
    nav: '私钥、公钥、地址与脚本',
    short: '地址',
    kicker: '模块 3',
    title: '私钥 → 公钥 → 地址与脚本演进',
    blurb: '六种地址类型、公钥何时上链，以及 SegWit、Taproot 这些名字从哪来。',
  },
  {
    path: '/learn/security',
    id: 'security',
    kind: 'lesson',
    group: 'learn',
    nav: '多签、冷钱包与签名算法',
    short: '安全',
    kicker: '模块 4',
    title: '多签、冷钱包安全红线与签名算法',
    blurb: '多签是花钱规则。冷钱包上线前，不要对大额目标地址做链上小额回转。',
  },
  {
    path: '/learn/lab',
    id: 'lab',
    kind: 'lesson',
    group: 'learn',
    nav: '本地安全动手实验',
    short: '实验',
    kicker: '模块 5',
    title: '本地安全动手实验指南',
    blurb: '用 Signet、Testnet4 和 Regtest 练习验收。绝不导入真实私钥或助记词。',
  },
  {
    path: '/tools/simulator',
    id: 'simulator',
    kind: 'tool',
    group: 'tools',
    nav: 'UTXO 与手续费率模拟器',
    short: '模拟器',
    kicker: '互动工具 1',
    title: 'UTXO 与手续费率交互模拟器',
    blurb: '选币、找零、三种预设、vByte 与 sat/vB，以及矿工优先级对比。',
  },
  {
    path: '/tools/addresses',
    id: 'compare',
    kind: 'tool',
    group: 'tools',
    nav: '地址类型 JSON 对照器',
    short: '对照器',
    kicker: '互动工具 2',
    title: '地址类型 & 公钥暴露 JSON 对照器',
    blurb: '并排看收钱 Output 和花钱 Input / Witness，标出公钥暴露时机。',
  },
  {
    path: '/tools/quiz',
    id: 'quiz',
    kind: 'tool',
    group: 'tools',
    nav: '随堂小测验',
    short: '测验',
    kicker: '互动工具 3',
    title: '随堂小测验',
    blurb: '6 道单选题，选完立刻看到对错、解析和得分。',
  },
]

export const LEARN_ROUTES = ROUTES.filter((route) => route.group === 'learn')
export const TOOL_ROUTES = ROUTES.filter((route) => route.group === 'tools')

export function parseHash(hash: string): string {
  const raw = hash.replace(/^#/, '').split('?')[0] ?? ''
  if (raw === '' || raw === '/') return '/'
  return raw.startsWith('/') ? raw : `/${raw}`
}

export function resolveRoute(hash: string): Route | undefined {
  const path = parseHash(hash)
  return ROUTES.find((route) => route.path === path)
}

/** Path-style URLs such as /learn/utxo can be rewritten to the hash route. */
export function hashForPathname(pathname: string): string | null {
  if (pathname === '/' || pathname === '') return null
  const route = ROUTES.find((item) => item.path === pathname)
  return route ? `#${route.path}` : null
}

export function routeHref(path: string): string {
  return `#${path}`
}
