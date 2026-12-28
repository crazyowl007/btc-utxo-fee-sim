export type Json = null | string | number | boolean | Json[] | { [key: string]: Json }

export type AddressKind = 'P2PK' | 'P2PKH' | 'P2SH' | 'P2WPKH' | 'P2WSH' | 'P2TR'

export type Exposure = 'on-receive' | 'on-first-spend'

export interface AddressProfile {
  id: AddressKind
  name: string
  switchLabel: string
  prefix: string
  segwit: string
  signature: string
  exposure: Exposure
  exposureLabel: string
  status: string
  coldHint: string
  note: string
  receive: Json
  spend: Json
}

const TEACHING = '简化教学 JSON，不是链上原始交易，也没有真实 TxID'

export const ADDRESS_PROFILES: AddressProfile[] = [
  {
    id: 'P2PK',
    name: 'P2PK',
    switchLabel: 'P2PK',
    prefix: '早期挖矿输出，没有后来那种地址前缀',
    segwit: '无 · Legacy',
    signature: 'ECDSA',
    exposure: 'on-receive',
    exposureLabel: '收钱即暴露',
    status: '早期形式，新钱包不要用',
    coldHint: 'Output 直接写公钥，收钱那一刻公钥就上链。不适合作为新的冷钱包目标地址。',
    note: '早期中本聪挖矿用的就是这种写法。Output 里放的是公钥本身，不是哈希。',
    receive: {
      教学标记: TEACHING,
      交易: 'A · 收钱',
      vout: [
        {
          n: 0,
          value_sats: 5000000000,
          scriptPubKey: {
            type: 'P2PK',
            花费条件: '拿出对应私钥的 ECDSA 签名就能花',
            pubkey: '<压缩公钥，33 字节。收钱时就写在 Output 里>',
          },
        },
      ],
    },
    spend: {
      教学标记: TEACHING,
      交易: 'B · 花钱',
      vin: [
        {
          prevout: '<交易 A 的第 0 个 Output>',
          scriptSig: {
            signature: '<ECDSA (r, s)，约 70–72 字节>',
          },
        },
      ],
      说明: '公钥在收钱时已经公开，花钱时只需要补上签名。',
    },
  },
  {
    id: 'P2PKH',
    name: 'P2PKH',
    switchLabel: 'P2PKH',
    prefix: '1... · Legacy',
    segwit: '无 · Legacy',
    signature: 'ECDSA',
    exposure: 'on-first-spend',
    exposureLabel: '首次花出才暴露',
    status: '并未淘汰，只是体积更贵',
    coldHint: '收钱时链上只有 20 字节公钥哈希。不要对准备存大额的地址做链上小额回转，第一次花出就会暴露公钥。',
    note: 'P2PKH 仍然可以使用。它比 SegWit 和 Taproot 更占 vByte，同样一笔转账手续费更高。',
    receive: {
      教学标记: TEACHING,
      交易: 'A · 收钱',
      vout: [
        {
          n: 0,
          value_sats: 50000000,
          scriptPubKey: {
            type: 'P2PKH',
            address: '1...',
            pubkey_hash: '<20 字节 HASH160(公钥)>',
          },
        },
      ],
      说明: '收钱时链上看到的是哈希，不是公钥。',
    },
    spend: {
      教学标记: TEACHING,
      交易: 'B · 花钱',
      vin: [
        {
          prevout: '<交易 A 的第 0 个 Output>',
          scriptSig: {
            signature: '<ECDSA (r, s)，约 70–72 字节>',
            pubkey: '<这时公钥才第一次上链>',
          },
        },
      ],
      说明: '节点把公钥做同样的哈希，核对是不是 Output 里那 20 字节，再验签名。',
    },
  },
  {
    id: 'P2SH',
    name: 'P2SH',
    switchLabel: 'P2SH',
    prefix: '3... · 可能是老多签，也可能是 nested SegWit',
    segwit: '无；若是 nested SegWit，外层仍是 P2SH',
    signature: '看脚本内容，传统多签多为 ECDSA',
    exposure: 'on-first-spend',
    exposureLabel: '首次花出才暴露',
    status: '并未淘汰，只是体积更贵',
    coldHint: '收钱时链上只有 20 字节脚本哈希。第一次花出会暴露完整脚本和公钥。3... 不能单看前缀就断定内部结构。',
    note: 'P2SH 仍然可以使用。对照器这里展示的是经典 P2SH：花出时在 scriptSig 里公开赎回脚本。若它是 nested SegWit，签名会改放到 Witness 里，外层仍然是 P2SH。',
    receive: {
      教学标记: TEACHING,
      交易: 'A · 收钱',
      vout: [
        {
          n: 0,
          value_sats: 50000000,
          scriptPubKey: {
            type: 'P2SH',
            address: '3...',
            script_hash: '<20 字节 HASH160(赎回脚本)>',
          },
        },
      ],
      说明: '收钱时看不到脚本全文，也看不到里面的公钥。',
    },
    spend: {
      教学标记: TEACHING,
      交易: 'B · 花钱',
      vin: [
        {
          prevout: '<交易 A 的第 0 个 Output>',
          scriptSig: {
            signatures: ['<按脚本要求给出的签名>'],
            redeemScript: '<完整赎回脚本。首次花出时，脚本和里面的公钥一起公开>',
          },
        },
      ],
      说明: '节点先哈希这段脚本，核对是不是 Output 里那 20 字节，再按脚本规则验签。',
    },
  },
  {
    id: 'P2WPKH',
    name: 'P2WPKH',
    switchLabel: 'P2WPKH',
    prefix: 'bc1q... · 42 位 · SegWit v0 单签',
    segwit: 'v0',
    signature: 'ECDSA',
    exposure: 'on-first-spend',
    exposureLabel: '首次花出才暴露',
    status: '日常单签常用',
    coldHint: '体积小，但公钥仍会在第一次花出时进入 Witness。大额冷钱包不要靠链上小额回转来验收。',
    note: '签名和公钥移入 Witness。Witness 字节按 1 字节 = 1 WU 计重，相对 Legacy 打 25 折。TxID 不含 Witness，用来修复交易延展性；把 Witness 也算进去的哈希叫 WTxID。',
    receive: {
      教学标记: TEACHING,
      交易: 'A · 收钱',
      vout: [
        {
          n: 0,
          value_sats: 50000000,
          scriptPubKey: {
            type: 'witness_v0_keyhash',
            address: 'bc1q...（42 位）',
            witness_program: '<20 字节公钥哈希>',
          },
        },
      ],
      说明: '收钱时链上仍然只有哈希。',
    },
    spend: {
      教学标记: TEACHING,
      交易: 'B · 花钱',
      vin: [
        {
          prevout: '<交易 A 的第 0 个 Output>',
          scriptSig: '',
          witness: ['<ECDSA 签名>', '<公钥，首次花出才出现在 Witness 里>'],
        },
      ],
      txid: '对不含 Witness 的交易体做哈希',
      wtxid: '把 Witness 也算进去的哈希，和 TxID 不是同一个值',
      说明: 'scriptSig 留空。签名和公钥都在 Witness 里。',
    },
  },
  {
    id: 'P2WSH',
    name: 'P2WSH',
    switchLabel: 'P2WSH (3-of-5)',
    prefix: 'bc1q... · 62 位 · SegWit v0 多签或脚本',
    segwit: 'v0',
    signature: '多为 ECDSA，由 witnessScript 决定',
    exposure: 'on-first-spend',
    exposureLabel: '首次花出才暴露',
    status: '多签常用；花出前只暴露哈希',
    coldHint: '要囤多年、又担心公钥上链后被反推私钥，优先选一直没有花过的 P2WSH。第一次花出会一次性暴露全部 n 个公钥和多签门限。',
    note: 'Output 存的是 32 字节 SHA256(witnessScript)，不是 20 字节 HASH160。42 位和 62 位的 bc1q 不是同一种输出。',
    receive: {
      教学标记: TEACHING,
      交易: 'A · 收钱',
      vout: [
        {
          n: 0,
          value_sats: 50000000,
          scriptPubKey: {
            type: 'witness_v0_scripthash',
            address: 'bc1q...（62 位）',
            witness_program: '<32 字节 SHA256(witnessScript)>',
          },
        },
      ],
      说明: '收钱时看不到 5 个公钥，也看不到 3-of-5 这条规则。',
    },
    spend: {
      教学标记: TEACHING,
      交易: 'B · 花钱',
      vin: [
        {
          prevout: '<交易 A 的第 0 个 Output>',
          scriptSig: '',
          witness: [
            '',
            '<签名 1>',
            '<签名 2>',
            '<签名 3>',
            {
              witnessScript: '3-of-5',
              threshold: '3 of 5',
              pubkeys: ['<公钥 1>', '<公钥 2>', '<公钥 3>', '<公钥 4>', '<公钥 5>'],
            },
          ],
        },
      ],
      说明:
        '第一次花出时，Witness 里会一次性出现 3 个签名、全部 5 个公钥，以及 3-of-5 这条门限。开头那个空项是多签脚本留下的占位，不是又一个签名。',
    },
  },
  {
    id: 'P2TR',
    name: 'P2TR',
    switchLabel: 'P2TR (Taproot)',
    prefix: 'bc1p... · Taproot · SegWit v1',
    segwit: 'v1',
    signature: 'Schnorr（Key-path）',
    exposure: 'on-receive',
    exposureLabel: '收钱即暴露',
    status: 'Key-path 花费在链上看起来像单签',
    coldHint: '想隐藏多签参与者时选 Taproot。但 Output 直接放着 32 字节微调公钥 Q，收钱那一刻就已经暴露。走 Key-path 花费时，Witness 只需要 1 个 64 字节 Schnorr 签名。',
    note: 'Q = P + t * G，链上放的是 x-only 的 32 字节。这不是哈希，所以不能指望「收钱时还不暴露公钥」。',
    receive: {
      教学标记: TEACHING,
      交易: 'A · 收钱',
      vout: [
        {
          n: 0,
          value_sats: 50000000,
          scriptPubKey: {
            type: 'witness_v1_taproot',
            address: 'bc1p...',
            output_key: '<32 字节 x-only 微调公钥 Q = P + t * G。收钱时就公开>',
          },
        },
      ],
      说明: '和 P2WPKH 不同，这里放的是公钥本身，不是公钥哈希。',
    },
    spend: {
      教学标记: TEACHING,
      交易: 'B · 花钱 · Key-path',
      vin: [
        {
          prevout: '<交易 A 的第 0 个 Output>',
          scriptSig: '',
          witness: ['<1 个 64 字节 Schnorr 签名>'],
        },
      ],
      说明: 'Key-path 花费不必再把公钥放进 Witness，因为收钱时 Q 已经在 Output 里。',
    },
  },
]

export function getProfile(id: string): AddressProfile | undefined {
  return ADDRESS_PROFILES.find((item) => item.id === id)
}

export function toPrettyJson(value: Json): string {
  return JSON.stringify(value, null, 2)
}

export function exposureMatchesLabel(profile: AddressProfile): boolean {
  if (profile.exposure === 'on-receive') return profile.exposureLabel.includes('收钱')
  return profile.exposureLabel.includes('首次花出')
}
