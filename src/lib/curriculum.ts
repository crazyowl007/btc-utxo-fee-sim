export const FEE_FORMULA = '手续费 = 所有 Input 总金额 − 所有 Output 总金额'

export const CONSOLIDATION_TX = {
  block: 979914,
  txid: 'ff875a0a63befde01e258b28cf8379a8c82242dd193362e3b0e23a78a5a03d6b',
  url: 'https://mempool.space/tx/ff875a0a63befde01e258b28cf8379a8c82242dd193362e3b0e23a78a5a03d6b',
  inputs: 65,
  outputs: 1,
  inputBtc: '6.63587325',
  outputBtc: '6.63564695',
  feeSats: 22630,
  weightWu: 17815,
  vsizeVb: 4453.75,
  feeRate: 5.08,
  type: 'v0_p2wpkh',
} as const

export const BLOCK_979918 = {
  height: 979918,
  pool: 'ViaBTC',
  size: '1.45 MB',
  weight: '3.99 MWU',
  txCount: 2298,
  feeLabel: '4.2M sats',
  rewardLabel: '316.7M sats',
  feeSatsApprox: 4_200_000,
  subsidySats: 312_500_000,
} as const

export const SIZE_REFERENCE = {
  overheadVb: 10.5,
  p2wpkhInputVb: 68,
  p2wpkhOutputVb: 31,
  blockWeight: '4.00 MWU',
} as const

export const HALVINGS = [
  { subsidy: '50', note: '最初的区块补贴' },
  { subsidy: '25', note: '第一次减半' },
  { subsidy: '12.5', note: '第二次减半' },
  { subsidy: '6.25', note: '2020 年，区块高度 630,000' },
  { subsidy: '3.125', note: '当前。2024 年 4 月，区块高度 840,000' },
  { subsidy: '1.5625', note: '下次。区块高度 1,050,000，预计 2028 年' },
] as const

export const OPENING_CASE = {
  date: '2026-12-12',
  title: '小额回转测试，把公钥提前送上了链',
  paragraphs: [
    '2026-12-12，一家交易所在冷钱包迁移前做了「小额回转测试」：先向准备使用的目标地址打一小笔钱，再从这枚地址转回去，想确认地址可控。',
    '问题出在「转回去」这一步。目标地址一旦花出这笔小钱，花费时就要交出公钥。具体放在 {{scriptSig}} 还是 {{Witness}}，取决于地址类型，但公钥已经写上链。这枚地址本来是准备以后存大额的，公钥却提前暴露了。',
    '这条真实记录就是本站的入口：先搞懂 UTXO、地址类型，以及公钥到底在哪一刻上链，再谈冷钱包怎么验收。',
  ],
} as const

export const LAB_LINKS = {
  nigiri: 'https://github.com/vulpemventures/nigiri',
  explorer: 'https://github.com/janoside/btc-rpc-explorer',
} as const

export type Block =
  | { type: 'p'; text: string }
  | { type: 'ul'; items: string[] }
  | { type: 'ol'; items: string[] }
  | { type: 'formula'; text: string }
  | { type: 'table'; caption?: string; headers: string[]; rows: string[][] }
  | { type: 'facts'; items: { label: string; value: string }[] }
  | { type: 'callout'; tone: 'info' | 'warn' | 'danger'; title: string; body: string }
  | { type: 'links'; items: { href: string; label: string }[] }
  | { type: 'cta'; href: string; label: string; note?: string }
  | { type: 'timeline'; caption: string; items: { label: string; detail: string; kind: 'future' | 'past' }[] }
  | { type: 'consolidation' }
  | { type: 'halving' }
  | { type: 'block-sample' }
  | { type: 'address-table' }

export interface Section {
  id: string
  heading: string
  blocks: Block[]
}

export interface Lesson {
  id: 'utxo' | 'fees' | 'addresses' | 'security' | 'lab'
  index: number
  title: string
  summary: string
  sections: Section[]
}

export const MODULES: Lesson[] = [
  {
    id: 'utxo',
    index: 1,
    title: 'UTXO 模型与交易结构',
    summary: '先站在交易自己的角度看：消费旧的 UTXO 作为 Input，铸造新的 UTXO 作为 Output。',
    sections: [
      {
        id: 'in-out',
        heading: '为什么收钱是 Output，花钱是 Input',
        blocks: [
          {
            type: 'p',
            text: '钱包界面上的「收款」「付款」是给人看的。链上的一笔交易只做两件事：把已经存在、还没花掉的钱拿来当 {{Input}}，再造出新的钱作为 {{Output}}。',
          },
          {
            type: 'p',
            text: '所以要换一个站位。**收钱是 Output**：别人的交易把你写成一个新的 Output，这枚还没被花掉的 Output 就叫 UTXO。**花钱是 Input**：你的下一笔交易把这枚 UTXO 拿来消费，它就出现在 Input 里。',
          },
          {
            type: 'ul',
            items: [
              'UTXO 的全称是 Unspent Transaction Output，未花费的交易输出。TX 是 Transaction 的缩写。',
              '一枚 UTXO 只能被花掉一次。花掉之后，它就不再是 UTXO，取而代之的是新交易造出来的新 Output。',
              '链上没有一个叫「账户余额」的字段。钱包显示的余额，是它能花的全部未花费 UTXO 之和。',
            ],
          },
          {
            type: 'callout',
            tone: 'info',
            title: '最小单位',
            body: '1 BTC = 100,000,000 satoshi。链上记账用的最小单位是 1 satoshi，不是 1 BTC。',
          },
        ],
      },
      {
        id: 'dust',
        heading: 'Dust：太小的 Output 节点不愿意转发',
        blocks: [
          {
            type: 'p',
            text: '如果一枚 Output 小到「将来花掉它的手续费」可能比它本身还贵，节点会把它当成 Dust，也就是粉尘，默认不转发。常见阈值大约是：',
          },
          {
            type: 'table',
            caption: '教学里常用的 Dust 转发阈值',
            headers: ['地址类型', '大约阈值'],
            rows: [
              ['Legacy，例如 P2PKH 的 1...', '546 sats'],
              ['bc1q... 的单签 P2WPKH', '294 sats'],
              ['bc1p... 的 P2TR', '330 sats'],
            ],
          },
          {
            type: 'p',
            text: '同一个 {{bc1q}} 前缀里，42 位的 {{P2WPKH}} 和 62 位的 {{P2WSH}} 不是同一种输出，粉尘阈值不要混用。上面 294 sats 说的是 P2WPKH。模拟器里用的就是 546 / 294 / 330 这三档。',
          },
        ],
      },
      {
        id: 'change',
        heading: '找零，以及那笔看不见的手续费',
        blocks: [
          {
            type: 'p',
            text: 'UTXO 必须整枚花掉，不能只撕下一角。你有一枚 10 BTC 的 UTXO，要付给对方 0.5 BTC，正确的做法是造两个 Output：一个给对方 0.5 BTC，一个把剩下的钱找零回你自己的地址。手续费没有单独的 Output，它就是没被写进任何 Output 的那一截。',
          },
          { type: 'formula', text: FEE_FORMULA },
          {
            type: 'p',
            text: '如果忘了写找零，Input 是 10 BTC，Output 只有对方的 0.5 BTC，差额约 9.5 BTC 会全部成为矿工费。这不是矿工「多收了」，是交易自己把没分配的钱留在了手续费里。',
          },
          {
            type: 'p',
            text: '找零不要打回刚刚花掉的那枚地址。HD 钱包按 {{BIP-32}} 自动派生新的找零地址，原因有两层：',
          },
          {
            type: 'ul',
            items: [
              '**隐私**：找零如果回到刚花出的地址，外面的人更容易把收支归到同一个人。',
              '**防公钥暴露**：刚花掉的地址，公钥往往已经上链。再把找零打回去，就是继续使用一枚已经暴露公钥的地址。新地址在下一次花出之前，链上仍然只有哈希。',
            ],
          },
          {
            type: 'callout',
            tone: 'warn',
            title: '手写交易时先检查找零',
            body: '模拟器里有一个预设，专门演示「10 BTC 单 Input 支付 0.5 BTC，关闭找零」。打开后可以看到有效费率被抬到离谱的程度。',
          },
        ],
      },
      {
        id: 'multi-input',
        heading: '多个 Input 怎么一起生效',
        blocks: [
          {
            type: 'p',
            text: '一笔交易可以有很多个 Input。每个 Input 指向一枚旧 UTXO，并且**各自带自己的签名**。节点对每个 Input **独立验签**。',
          },
          {
            type: 'p',
            text: '验签是分开做的，生效却是整笔一起的。只要有一个 Input 的签名不对，整笔交易失败，不会出现「只花掉其中一部分」的半成功。这就是原子生效：要么全部 Input 都成立，要么整笔都不进账本。',
          },
        ],
      },
      {
        id: 'practice',
        heading: '动手：把这些数字看一遍',
        blocks: [
          {
            type: 'p',
            text: '下面的模拟器不连接 Bitcoin 网络，也不广播交易。你可以手动选币、开关找零、改费率，看 vByte 和 sat/vB 怎么变。',
          },
          {
            type: 'cta',
            href: '#/tools/simulator',
            label: '打开 UTXO 与手续费率交互模拟器',
            note: '建议先点「手写交易忘写找零的惨剧」，再点「50 个碎 UTXO 合并」。',
          },
        ],
      },
    ],
  },
  {
    id: 'fees',
    index: 2,
    title: '手续费、Mempool、区块与 RBF',
    summary: '矿工卖的是区块空间。排序看 sat/vB，不看你转了多少 BTC。',
    sections: [
      {
        id: 'rate',
        heading: '交易体积和费率',
        blocks: [
          {
            type: 'p',
            text: '矿工打包时比较的是费率，不是转账金额。费率的单位是 {{sat/vB}}：总手续费除以交易的虚拟体积 {{vsize}}。转 100 BTC 但体积很小，可以比转 0.1 BTC 但有 50 个 Input 的交易更优先。',
          },
          {
            type: 'facts',
            items: [
              { label: '固定开销', value: `约 ${SIZE_REFERENCE.overheadVb} vB` },
              { label: 'P2WPKH 每个 Input', value: `约 ${SIZE_REFERENCE.p2wpkhInputVb} vB` },
              { label: 'P2WPKH 每个 Output', value: `约 ${SIZE_REFERENCE.p2wpkhOutputVb} vB` },
              { label: '单块权重上限', value: SIZE_REFERENCE.blockWeight },
            ],
          },
          {
            type: 'p',
            text: '这些是经验体积，方便心算。{{vByte}} 是虚拟字节：Legacy 数据按 1 字节约 1 vB 计，Witness 数据更便宜。真正计费时，权重单位 {{WU}} 除以 4 得到 vsize。一个区块最多 4,000,000 WU，也就是 4.00 MWU。',
          },
          {
            type: 'p',
            text: '模拟器还会对比 {{P2PKH}} 和 {{P2TR}} 的典型体积。这里先记住 P2WPKH 这一组，后面看真实交易时用得上。',
          },
        ],
      },
      {
        id: 'consolidation',
        heading: '一笔真实的零存整取',
        blocks: [
          {
            type: 'p',
            text: `区块 ${CONSOLIDATION_TX.block} 里有一笔合并交易：把很多碎 UTXO 收成一笔。它有 ${CONSOLIDATION_TX.inputs} 个 Input、${CONSOLIDATION_TX.outputs} 个 Output，类型是 {{${CONSOLIDATION_TX.type}}}。下面这些数字来自学习记录，可以打开浏览器核对。`,
          },
          { type: 'consolidation' },
          {
            type: 'p',
            text: '输入 6.63587325 BTC，输出 6.63564695 BTC，差额就是手续费 22,630 sats。权重 17,815 WU，除以 4 得到 vsize 4,453.75 vB。22,630 ÷ 4,453.75 ≈ 5.08 sat/vB。Input 一多，体积就大；费率不高时，这种合并会排在更小的交易后面。',
          },
          {
            type: 'links',
            items: [{ href: CONSOLIDATION_TX.url, label: '在 mempool.space 打开这笔交易' }],
          },
        ],
      },
      {
        id: 'mempool',
        heading: '读懂 Mempool 与区块',
        blocks: [
          {
            type: 'p',
            text: '{{Mempool}} 是节点暂存、还没进区块的交易池。浏览器上的区块时间轴通常**从右往左读**：右侧是已经挖出的区块，左侧是还在排队、预计进入未来块的交易。',
          },
          {
            type: 'timeline',
            caption: '从右往左读。右侧已出块，左侧是 Mempool 里预计进入未来块的交易。',
            items: [
              { kind: 'future', label: '更远的未来块', detail: '费率不够的交易还在等' },
              { kind: 'future', label: '预计下一区块', detail: '当前 Mempool 里费率够高的交易' },
              { kind: 'past', label: '刚刚出块', detail: '已经写进链上的最新区块' },
              { kind: 'past', label: '更早的区块', detail: '确认数随时间增加' },
            ],
          },
          {
            type: 'p',
            text: '矿工拿到的区块奖励 = 区块补贴（Subsidy）+ 这笔区块里所有交易的手续费。补贴会按高度减半，手续费则随 Mempool 拥堵变化。',
          },
          { type: 'halving' },
          {
            type: 'p',
            text: '当前补贴是 **3.125 BTC**。下一次减半在高度 1,050,000，补贴降到 1.5625 BTC，预计 2028 年。',
          },
        ],
      },
      {
        id: 'block-sample',
        heading: '一个真实区块长什么样',
        blocks: [
          {
            type: 'p',
            text: `学习记录里的区块 ${BLOCK_979918.height} 由 ${BLOCK_979918.pool} 挖出。大小和权重是两把尺子：大小是序列化后的字节，权重才是计费用的那把。因为 Witness 字节权重更低，序列化大小可以到 1 MB 以上，权重仍不超过 4.00 MWU。`,
          },
          { type: 'block-sample' },
          {
            type: 'p',
            text: '当前补贴 3.125 BTC 等于 312.5M sats。资料里记下的总手续费是 4.2M sats，补贴加手续费是 316.7M sats，和 312.5M + 4.2M 对得上。这里的 4.2M 是记录里的数量级写法。',
          },
          {
            type: 'callout',
            tone: 'info',
            title: '为什么有的区块没填满',
            body: '区块上限是 4.00 MWU，但矿池的打包策略不同：有的会等到空间和费率都合适，有的会先把当前池子里的交易装进去。所以并不是每个区块都会顶满。这个 ViaBTC 区块的权重是 3.99 MWU，已经非常接近上限。',
          },
        ],
      },
      {
        id: 'rbf',
        heading: 'RBF：未确认交易可以被加价替换',
        blocks: [
          {
            type: 'p',
            text: '{{RBF}} 是 Replace-By-Fee，加价替换。一笔交易还是 0 确认、还在 Mempool 里时，发送方可以花**同一批 UTXO**，重签一笔手续费更高的新交易，把旧交易顶掉。新交易是另一笔交易，所以会产生新的 {{TxID}}。',
          },
          {
            type: 'ul',
            items: [
              '**BIP-125 声明式 RBF**：交易自己声明「我允许被替换」。节点看到声明后，才按这套规则接受更高费率的替换。',
              '**Full RBF**：即使旧交易没有声明，也可以被更高费率的交易替换。Bitcoin Core 28 起默认开启 {{mempoolfullrbf}}。',
            ],
          },
          {
            type: 'p',
            text: '交易所充值不认 0 确认，原因就在这里。0 确认只说明交易还没进区块。在此之前，同一批 UTXO 可以被一笔费率更高的新交易花掉，原来那笔充值从 Mempool 消失。所以要等区块确认，而不是只看浏览器里出现了一笔未确认交易。',
          },
          {
            type: 'callout',
            tone: 'warn',
            title: '0 确认不是到账',
            body: '对收款方来说，未确认交易随时可能被替换或挤出。大额到账以确认数为准。',
          },
          {
            type: 'cta',
            href: '#/tools/simulator',
            label: '用模拟器对比两笔交易的 sat/vB',
            note: '打开「矿工打包优先级对比」，看 1 个 Input 和 50 个 Input 在相同总手续费下谁更靠前。',
          },
        ],
      },
    ],
  },
  {
    id: 'addresses',
    index: 3,
    title: '私钥 → 公钥 → 地址与脚本演进',
    summary: '地址是花费条件的简写。公钥什么时候上链，取决于 Output 里到底写了什么。',
    sections: [
      {
        id: 'derive',
        heading: '两步单向推导',
        blocks: [
          {
            type: 'p',
            text: '从私钥到地址，中间有两步，而且都只能往前算，不能倒推：',
          },
          {
            type: 'ol',
            items: [
              '私钥经过 {{secp256k1}} 椭圆曲线，得到公钥。',
              '多数地址再对公钥或脚本做哈希。{{P2PKH}} 用 HASH160，也就是先 SHA256 再 RIPEMD160；{{P2WSH}} 用 SHA256。哈希结果写进地址。',
            ],
          },
          {
            type: 'p',
            text: '有两个例外要单独记住。{{P2PK}} 的 Output 直接写公钥。{{P2TR}} 的 Output 直接放 32 字节微调公钥，也不是哈希。其余几种，收钱时链上看到的是哈希。',
          },
          {
            type: 'p',
            text: '从地址推不回公钥，从公钥推不回私钥。这是在当前公开研究的前提下这样用。公钥一旦上链，就要开始考虑更远期的风险，模块 4 会分开讲。',
          },
        ],
      },
      {
        id: 'no-register',
        heading: '离线生成的地址，为什么不用注册就能收钱',
        blocks: [
          {
            type: 'p',
            text: '地址不用向任何机构开户。你离线就能算出私钥、公钥和地址。别人给你转账，只是在他自己的交易 Output 里写下花费条件：通常是你的公钥哈希，或者你的脚本哈希。',
          },
          {
            type: 'p',
            text: '链上不存在「注册地址」这一步。钱到了，是因为那条 Output 现在可以被你的私钥满足。所以离线生成的地址可以直接收钱。也正因为收钱只是写入条件，**收钱这一刻链上写了什么**，决定了公钥有没有提前暴露。',
          },
        ],
      },
      {
        id: 'six-types',
        heading: '六种地址类型',
        blocks: [
          {
            type: 'p',
            text: '{{P2PKH}} 和 {{P2SH}} **并未淘汰**，仍然可以使用，只是体积更贵、手续费更高。{{P2SH}} 的 {{3...}} 既可能是老的多签，也可能是 nested SegWit，不能只看前缀。',
          },
          { type: 'address-table' },
          {
            type: 'ul',
            items: [
              '**P2PK**：早期中本聪挖矿。Output 直接写公钥，收钱即暴露。',
              '**P2PKH**（{{1...}}，Legacy）：Output 存 20 字节公钥哈希。第一次花出时才暴露公钥。',
              '**P2SH**（{{3...}}）：Output 存 20 字节脚本哈希。第一次花出时暴露完整脚本和公钥。',
              '**P2WPKH**（{{bc1q...}} 42 位，SegWit v0 单签）：签名和公钥移入 {{Witness}}。Witness 打 25 折计重，1 字节 = 1 WU。{{TxID}} 不含 Witness，用来修复交易延展性；含 Witness 的哈希叫 {{WTxID}}。公钥在第一次花出时暴露。',
              '**P2WSH**（{{bc1q...}} 62 位，SegWit v0 多签或脚本）：Output 存 32 字节 {{SHA256(witnessScript)}}。第一次花出时，一次性暴露全部 n 个公钥和多签门限规则。',
              '**P2TR**（{{bc1p...}}，Taproot / SegWit v1）：Output 直接放 32 字节微调公钥 {{Q = P + t * G}}（x-only），收钱那一刻即暴露。走 Key-path 花费时，Witness 只需要 1 个 64 字节 Schnorr 签名。',
            ],
          },
          {
            type: 'cta',
            href: '#/tools/addresses',
            label: '打开地址类型 JSON 对照器',
            note: '并排看交易 A 的收钱 Output，和交易 B 的花钱 Input / Witness。',
          },
        ],
      },
      {
        id: 'names',
        heading: '这些名字是谁起的',
        blocks: [
          {
            type: 'p',
            text: '没有一个「BTC 基金会」负责给协议功能起名。名字都是开发者通过 BIP 提出来的。BIP 是 Bitcoin Improvement Proposal，比特币改进提案。',
          },
          {
            type: 'p',
            text: '**SegWit** 是 Segregated Witness，隔离见证，写在 {{BIP-141}}。作者是 Eric Lombrozo、Johnson Lau、Pieter Wuille。概念源自 Blockstream Elements 侧链，2015 年 12 月公开。它把签名和公钥从交易主体里挪到 Witness，并让 TxID 不再被 Witness 改动。',
          },
          {
            type: 'p',
            text: '**Taproot** 由 Gregory Maxwell 于 2018-01-23 在 bitcoin-dev 邮件列表提出。名字取自植物的「主根」：一条高概率的主路径，藏住旁边细小的备用路径。技术上它是 SegWit v1，包含 {{BIP-340}} Schnorr、{{BIP-341}} Taproot、{{BIP-342}} Tapscript。',
          },
        ],
      },
    ],
  },
  {
    id: 'security',
    index: 4,
    title: '多签、冷钱包安全红线与签名算法',
    summary: '多签是花钱规则。冷钱包上线前，不要对将来存大额的目标地址做链上小额回转。',
    sections: [
      {
        id: 'multisig',
        heading: '多签是什么',
        blocks: [
          {
            type: 'p',
            text: '多签（Multisig）是一种**花钱规则**，例如 2-of-3、3-of-5：一共准备了几把钥匙，花这笔钱至少要几个人签名。它不是一种地址类型，也不是一种签名算法。',
          },
          {
            type: 'p',
            text: '同一条多签规则，可以放进 {{P2WSH}}，也可以放进 {{Taproot}}。放进哪里，决定了收钱时链上能看到什么，以及第一次花出时会暴露什么。',
          },
        ],
      },
      {
        id: 'privacy-vs-quantum',
        heading: '防隐私，和防远期攻击，不是同一件事',
        blocks: [
          {
            type: 'p',
            text: '两个目标经常被混在一起，选型却相反：',
          },
          {
            type: 'ul',
            items: [
              '**想隐蔽参与者**：选 Taproot。走 Key-path 时，链上看起来像单签，看不出背后是几个人。',
              '**想囤很多年，防公钥上链后被将来的量子或更强计算从公钥反推私钥**：选一直没有花过的 {{P2WSH}}。花出之前，链上只有 32 字节脚本哈希，推不回脚本，也推不回里面的公钥。',
            ],
          },
          {
            type: 'callout',
            tone: 'warn',
            title: 'Taproot 收钱时已经暴露微调公钥',
            body: 'P2TR 的 Output 直接放着 Q。它适合隐藏「这是不是多签」，不适合「收钱后公钥仍然完全不在链上」。',
          },
        ],
      },
      {
        id: 'red-line',
        heading: '冷钱包上线验收红线',
        blocks: [
          {
            type: 'p',
            text: '回到 2026-12-12 的交易所案例。迁移前对目标地址做小额回转，本意是确认地址能花。结果是：目标地址第一次花出，公钥提前上链。如果这枚地址接下来要存大额，这次测试就把本该更晚才暴露的信息提前公开了。',
          },
          {
            type: 'callout',
            tone: 'danger',
            title: '红线',
            body: '绝不对将来存大额的目标地址做链上小额回转测试。',
          },
          {
            type: 'p',
            text: '三种干净的替代方案：',
          },
          {
            type: 'ol',
            items: [
              '离线构造 {{PSBT}} 并签名，再用本地 Bitcoin Core 的 {{testmempoolaccept}} 验签，**但不广播**。验完把这笔测试交易丢弃。',
              '测试地址与大额存储地址严格隔离。要做链上试验，只用专门的测试地址。',
              '多台隔离的离线设备独立重算目标地址，并互相核对。地址对得上，不需要先花一笔链上的钱。',
            ],
          },
        ],
      },
      {
        id: 'signatures',
        heading: '签名算法全景',
        blocks: [
          {
            type: 'table',
            caption: '和 Bitcoin 学习直接相关的几种签名',
            headers: ['算法', '曲线与长度', '用在哪里'],
            rows: [
              ['ECDSA', 'secp256k1，(r, s) 约 70–72 字节', 'Bitcoin 传统交易与 SegWit v0'],
              ['Schnorr', 'BIP-340，secp256k1，固定 64 字节', 'Bitcoin Taproot。支持线性聚合，多签在链上可以看起来像单签'],
              ['EdDSA', '例如 Ed25519，Edwards 曲线', 'Solana、Cardano 常用。Bitcoin 主网不用'],
            ],
          },
          {
            type: 'p',
            text: '区块链世界没有一个固定的算法总数。除了上面这些，还有以太坊共识层使用的 {{BLS}}（BLS12-381），以及未来研究方向里的抗量子、基于哈希的签名。看到一种新链，先问它用的是哪条曲线、签名多长、会不会在收钱时就把公钥写上链。',
          },
        ],
      },
    ],
  },
  {
    id: 'lab',
    index: 5,
    title: '本地安全动手实验指南',
    summary: '在本地链上练习验收。真实私钥和助记词不要进实验环境。',
    sections: [
      {
        id: 'networks',
        heading: '测试网络怎么选',
        blocks: [
          {
            type: 'table',
            caption: '练习时常见的三种网络',
            headers: ['网络', '适合做什么'],
            rows: [
              ['Signet', '有人维护的公共测试网，适合看真实出块节奏，币没有主网价值。'],
              ['Testnet4', '新的公共测试网。用来替代正在淘汰、而且不稳定的老 Testnet3。'],
              ['Regtest', '完全本地的回归测试链。你自己出块，不依赖外部水龙头，最适合反复练习。'],
            ],
          },
          {
            type: 'p',
            text: '老的 {{Testnet3}} 正在淘汰，而且不稳定。新的练习不要再把它当成默认环境。本模块推荐在本地 {{Regtest}} 上做，出块和重置都由你控制。',
          },
        ],
      },
      {
        id: 'explorers',
        heading: '本地 Regtest 和开源区块浏览器',
        blocks: [
          {
            type: 'p',
            text: '光有命令行不够直观。配一个能看交易结构的浏览器，才能看到 Output、Input 和 Witness。',
          },
          {
            type: 'ul',
            items: [
              '**Nigiri**：开箱即用。内置现代 {{bitcoind}}、{{electrs}} 和 Esplora。Regtest 从 0 块就激活 SegWit 和 Taproot，可以展示 P2PK 到 P2TR。',
              '**btc-rpc-explorer**：轻量的两容器方案。配合现代 {{bitcoind}}，也可以展示 P2PK 到 P2TR。',
            ],
          },
          {
            type: 'links',
            items: [
              { href: LAB_LINKS.nigiri, label: 'Nigiri 仓库' },
              { href: LAB_LINKS.explorer, label: 'btc-rpc-explorer 仓库' },
            ],
          },
        ],
      },
      {
        id: 'two-steps',
        heading: '在 Regtest 上练习验收的两步法',
        blocks: [
          {
            type: 'p',
            text: '目标是分清两件事：签名对不对，以及一旦广播，链上会多出什么。',
          },
          {
            type: 'ol',
            items: [
              '**验签但不广播**：离线构造交易或 PSBT，签名后交给本地 Bitcoin Core 的 {{testmempoolaccept}}。它会告诉你这笔交易能不能被节点接受，但不会把它送进网络。看完结果就丢弃。这一步用来确认「签名和花费条件是对的」，同时不让公钥因为测试而上链。',
              '**故意广播，观察暴露**：另用一枚专门的测试地址，故意广播一笔花费，再在浏览器里看 {{scriptSig}} 或 {{Witness}}。你会亲眼看到公钥或完整脚本是在花出时才出现的。这一步只用于测试地址。',
            ],
          },
          {
            type: 'callout',
            tone: 'danger',
            title: '安全边界',
            body: '绝不把真实私钥或助记词导入实验用的钱包、浏览器或虚拟机。Regtest 和测试网只使用当场新生成的测试密钥。实验结束就丢弃。',
          },
        ],
      },
      {
        id: 'after-lab',
        heading: '学完之后',
        blocks: [
          {
            type: 'p',
            text: '五个模块读完，可以用随堂小测验检查：找零、矿工排序、RBF、冷钱包红线、地址是否淘汰，以及三种签名算法。',
          },
          {
            type: 'cta',
            href: '#/tools/quiz',
            label: '去做随堂小测验',
            note: '6 道单选题，选完立刻看到解析和得分。',
          },
        ],
      },
    ],
  },
]

export function getModule(id: string): Lesson | undefined {
  return MODULES.find((item) => item.id === id)
}

export function moduleNeighbors(id: string): { prev?: Lesson; next?: Lesson } {
  const index = MODULES.findIndex((item) => item.id === id)
  if (index < 0) return {}
  return {
    prev: index > 0 ? MODULES[index - 1] : undefined,
    next: index < MODULES.length - 1 ? MODULES[index + 1] : undefined,
  }
}
