# BTC UTXO 与手续费率交互模拟器

本地教学用的 Bitcoin 交易构造控制台。用来观察 **UTXO** 选择、**Change Output**、**vByte** 体积和 **sat/vB** 费率如何共同决定矿工费，以及矿工为何按费率而不是按转账金额打包。

本应用不连接 Bitcoin 网络，不广播交易。界面中的 `bc1q` / `bc1p` / `1...` 地址均为虚构示例。

## 功能

- **UTXO 钱包池**：预置不同金额与脚本类型的示例 UTXO（`P2WPKH` SegWit `bc1q`、`P2TR` Taproot `bc1p`、`P2PKH` Legacy `1...`），支持手动选币、添加自定义 UTXO 和重置。
- **三种预设场景**：
  - 常规转账 + 自动找零
  - 手写交易忘写找零：10 BTC 单 Input 支付 0.5 BTC，关闭找零后约 9.5 BTC 变成矿工费
  - 50 个碎 UTXO 合并：展示 Input 增多导致的 vByte 膨胀
- **交易构造器**：对比已选 Inputs 与 Recipient 金额；可开关找零输出；找零低于 Dust 阈值时给出警告（`P2PKH` 546 sats、`P2WPKH` 294 sats、`P2TR` 330 sats）；并说明 Change Address 应使用全新地址。
- **vByte 与费率引擎**：按脚本类型估算体积，提供 1–200 sat/vB 滑杆和 Low / Medium / High / Urgent 预设，实时显示 Total vBytes、Total Fee、Effective Fee Rate，以及 `Inputs → Recipient Output + Change Output + Miner Fee` 资金流向。
- **矿工打包优先级对比**：经典对照为 100 BTC、1 Input、2 Outputs 与 0.1 BTC、50 Inputs、1 Output 在相同总手续费下的 sat/vB；也可把当前构造交易与基准交易对比。

## 本地运行

需要 Node.js 20 或更新版本。

```bash
npm install
npm run dev
```

开发服务器启动后，按终端提示打开本地地址。

## 测试与构建

```bash
npm test
npm run build
```

`npm test` 覆盖 vByte、找零、Dust 和有效费率计算。`npm run build` 生成生产构建到 `dist/`。

## 说明

体积按典型已签名交易估算：`P2PKH` Input ≈ 148 vB，`P2WPKH` ≈ 68 vB，`P2TR` ≈ 57.5 vB；Output 分别为 34 / 31 / 43 vB。计费虚拟体积取 `ceil(weight / 4)`，手续费为 `ceil(vBytes × sat/vB)`。这是教学近似，不是对某一笔真实交易的精确序列化。
