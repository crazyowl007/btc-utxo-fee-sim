import { useState } from 'react'
import { ADDRESS_PROFILES, toPrettyJson, type AddressKind } from '../lib/addresses'

export function ComparePage() {
  const [selected, setSelected] = useState<AddressKind>('P2WPKH')
  const profile = ADDRESS_PROFILES.find((item) => item.id === selected) ?? ADDRESS_PROFILES[0]

  return (
    <div className="site-frame wide">
      <header className="page-head">
        <p className="kicker">互动工具 2</p>
        <h1>地址类型 & 公钥暴露 JSON 对照器</h1>
        <p className="subtitle">
          切换地址类型，并排看交易 A 的收钱 Output，和交易 B 的花钱 Input / Witness。下面是简化教学 JSON，不是链上原始交易。
        </p>
      </header>

      <div className="type-switch" role="tablist" aria-label="地址类型">
        {ADDRESS_PROFILES.map((item) => (
          <button
            key={item.id}
            type="button"
            role="tab"
            aria-selected={item.id === profile.id}
            className={item.id === profile.id ? 'active' : ''}
            onClick={() => setSelected(item.id)}
          >
            {item.switchLabel}
          </button>
        ))}
      </div>

      <section className="panel">
        <header className="panel-head">
          <div>
            <p className="kicker">{profile.name}</p>
            <h2>{profile.prefix}</h2>
          </div>
          <em className={`badge expose ${profile.exposure === 'on-receive' ? 'now' : 'later'}`}>
            {profile.exposureLabel}
          </em>
        </header>

        <div className="badge-row">
          <article className="metric">
            <span>公钥暴露时机</span>
            <strong>{profile.exposureLabel}</strong>
            <small>{profile.exposure === 'on-receive' ? '收钱写入 Output 时就公开' : '第一次花出时才公开'}</small>
          </article>
          <article className="metric">
            <span>签名算法</span>
            <strong>{profile.signature}</strong>
            <small>{profile.status}</small>
          </article>
          <article className="metric">
            <span>SegWit 版本</span>
            <strong>{profile.segwit}</strong>
            <small>{profile.note}</small>
          </article>
        </div>

        <div className="banner info">
          <strong>冷钱包选型提示</strong>
          <p>{profile.coldHint}</p>
        </div>

        <div className="json-grid">
          <article>
            <h3>交易 A · 收钱 Output</h3>
            <pre className="json-block">{toPrettyJson(profile.receive)}</pre>
          </article>
          <article>
            <h3>交易 B · 花钱 Input / Witness</h3>
            <pre className="json-block">{toPrettyJson(profile.spend)}</pre>
          </article>
        </div>
      </section>
    </div>
  )
}
