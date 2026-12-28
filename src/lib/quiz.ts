export interface QuizOption {
  id: string
  text: string
}

export interface QuizQuestion {
  id: string
  prompt: string
  options: QuizOption[]
  answerId: string
  explanation: string
}

export interface QuizGradeItem {
  id: string
  selected: string | null
  answered: boolean
  correct: boolean
}

export interface QuizGrade {
  score: number
  total: number
  answered: number
  results: QuizGradeItem[]
}

export const QUIZ: QuizQuestion[] = [
  {
    id: 'forgotten-change',
    prompt:
      '一笔手写交易用了 1 个 10 BTC 的 Input，只写了 1 个 Output 付给对方 0.5 BTC，忘了写找零。大约 9.5 BTC 会怎样？',
    options: [
      { id: 'auto-return', text: '协议会自动把差额退回原来的付款地址。' },
      { id: 'pending', text: '差额先挂起，等你再补一笔找零交易取回。' },
      { id: 'miner-fee', text: '差额全部成为矿工费，不会退回钱包。' },
      { id: 'burned', text: '差额被网络销毁，谁也拿不到。' },
    ],
    answerId: 'miner-fee',
    explanation:
      '链上没有「找零账户」这个字段。手续费 = 所有 Input 总金额 − 所有 Output 总金额。只写了 0.5 BTC 的 Output，剩下的约 9.5 BTC 就会全部付给矿工。钱包软件通常会自动补找零，手写交易时这一步最容易漏。',
  },
  {
    id: 'miner-priority',
    prompt:
      '两笔未确认交易都支付 10,000 sats 手续费。交易 A 只有 1 个 Input，交易 B 有 50 个 Input。矿工更愿意先打包谁？',
    options: [
      { id: 'b-more-inputs', text: '交易 B，因为 Input 越多，说明这笔交易越重要。' },
      { id: 'a-higher-rate', text: '交易 A。矿工按 sat/vB 排序，体积更小的那笔费率更高。' },
      { id: 'bigger-amount', text: '谁的转账金额更大，谁就优先。' },
      { id: 'same-fee', text: '总手续费相同，所以一定没有先后。' },
    ],
    answerId: 'a-higher-rate',
    explanation:
      '区块空间按虚拟体积出售。1 个 P2WPKH Input 的交易大约 100 多 vB，50 个 Input 会涨到三千多 vB。同样付 10,000 sats，体积大的那笔 sat/vB 更低，矿工排序时会靠后。',
  },
  {
    id: 'zero-conf-rbf',
    prompt: '为什么交易所一般不把 0 确认的充值当成已经到账？',
    options: [
      { id: 'already-mined', text: '0 确认表示交易已经写进区块，只是浏览器还没刷新。' },
      { id: 'rbf', text: '未确认交易可能被 RBF 用同一批 UTXO 重签顶掉。' },
      { id: 'no-segwit', text: '因为 SegWit 交易不能进入 Mempool。' },
      { id: 'percent-fee', text: '因为手续费按转账金额的百分比收取，小额充值会被拒绝。' },
    ],
    answerId: 'rbf',
    explanation:
      '0 确认只说明交易还没进区块。RBF（Replace-By-Fee）允许花同一批 UTXO 重签一笔更高手续费的交易，把旧交易从 Mempool 换掉，并产生新的 TxID。BIP-125 是声明式 RBF；Full RBF 在 Bitcoin Core 28 起默认开启 mempoolfullrbf。所以交易所要等确认，而不是只看 0 确认。',
  },
  {
    id: 'cold-wallet',
    prompt:
      '要做一套存放很多年、尽量防「公钥上链后被将来的量子或更强计算从公钥反推私钥」的多签超冷钱包。哪一种选型和验收方式符合这条红线？',
    options: [
      { id: 'taproot-test', text: '用 Taproot，并先对目标地址做链上小额回转测试。' },
      { id: 'p2wsh-no-roundtrip', text: '用一直不花出的 P2WSH，并且不对大额目标地址做链上回转。' },
      { id: 'p2pk-audit', text: '用 P2PK，先把公钥公开，方便审计。' },
      { id: 'legacy-dead', text: 'P2PKH 和 P2SH 已经淘汰，只能改用 bc1q 单签。' },
    ],
    answerId: 'p2wsh-no-roundtrip',
    explanation:
      '多签是花钱规则，不是地址类型。要藏住参与者，选 Taproot，链上看起来像单签；要让公钥尽量晚暴露，选还没花过的 P2WSH，因为花出前链上只有 32 字节哈希。Taproot 的 Output 直接放着微调公钥 Q，收钱那一刻就已经暴露。对目标地址做小额回转，等于提前花出，公钥或整份多签脚本会提前上链。2026-12-12 的交易所案例就是这样。干净的验收包括：离线构造 PSBT，用本地 Bitcoin Core 的 testmempoolaccept 验签但不广播，验完丢弃；测试地址与大额地址隔离；多台离线设备独立重算并核对目标地址。',
  },
  {
    id: 'legacy-alive',
    prompt: 'P2PKH（1...）和 P2SH（3...）现在还能不能用？',
    options: [
      { id: 'rejected', text: '已经淘汰，现在的节点会直接拒绝这类交易。' },
      { id: 'still-usable', text: '还能用，只是更贵。3... 可能是老多签，也可能是 nested SegWit。' },
      { id: 'only-1', text: '只有 1... 还能继续使用，3... 已经全部作废。' },
      { id: 'unused-only', text: '只有从未花出过的 1... 地址已经被网络淘汰。' },
    ],
    answerId: 'still-usable',
    explanation:
      'P2PKH 和 P2SH 并没有淘汰，仍然可以收钱和花钱。它们的问题是体积更贵，同样一笔转账要付更多手续费。P2SH 的 3... 前缀不能单独说明内部是老多签还是 nested SegWit，要看花出时公开的脚本。',
  },
  {
    id: 'signatures',
    prompt: '关于 ECDSA、Schnorr、EdDSA，哪一句是对的？',
    options: [
      { id: 'all-bitcoin', text: '三者都是 Bitcoin 主网目前的默认签名算法，只是名字不同。' },
      { id: 'correct-split', text: 'ECDSA 用于传统和 SegWit v0，Schnorr 用于 Taproot，EdDSA 不用于 Bitcoin 主网。' },
      { id: 'schnorr-longer', text: 'Schnorr 签名比 ECDSA 更长，所以 Taproot 交易一定更贵。' },
      { id: 'eddsa-taproot', text: 'EdDSA 就是 Taproot 使用的签名算法，只是对外换了一个名字。' },
    ],
    answerId: 'correct-split',
    explanation:
      'Bitcoin 传统交易和 SegWit v0 用 ECDSA，签名是 (r, s)，大约 70–72 字节。Taproot 用 BIP-340 Schnorr，固定 64 字节，并且支持线性聚合，多签在链上可以看起来像单签。EdDSA 用的是 Edwards 曲线，例如 Ed25519，Solana 和 Cardano 常用，Bitcoin 主网不用。区块链世界没有固定的算法总数：以太坊共识层用 BLS（BLS12-381），抗量子方向还有基于哈希的签名。',
  },
]

export function gradeQuiz(
  questions: QuizQuestion[],
  answers: Record<string, string>,
): QuizGrade {
  const results = questions.map((question) => {
    const selected = answers[question.id] ?? null
    const answered = selected !== null && selected !== ''
    return {
      id: question.id,
      selected: answered ? selected : null,
      answered,
      correct: answered && selected === question.answerId,
    }
  })
  return {
    score: results.filter((item) => item.correct).length,
    total: questions.length,
    answered: results.filter((item) => item.answered).length,
    results,
  }
}
