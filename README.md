# BTC 小白学习站

给零基础和运维背景读者的中文 Bitcoin 交易原理学习站。从 2026-12-12 的冷钱包小额回转案例讲起，由浅入深说明 UTXO、手续费、地址类型、多签和冷钱包红线。

原来的 **UTXO 与手续费率交互模拟器**完整保留，作为站点里的互动工具 1。另外两个工具是地址类型 JSON 对照器，和 6 道随堂小测验。

本站不连接 Bitcoin 网络，不广播交易。模块 2 引用的区块 `979914`、`979918` 和交易 `ff875a0a63befde01e258b28cf8379a8c82242dd193362e3b0e23a78a5a03d6b` 来自学习记录。其余地址和 JSON 都是简化示例。

## 页面

- 学习总览：路线图、开篇案例、本地进度（`localStorage`）
- 模块 1：UTXO 模型与交易结构
- 模块 2：手续费、Mempool、区块与 RBF
- 模块 3：私钥 → 公钥 → 地址与脚本演进
- 模块 4：多签、冷钱包安全红线与签名算法
- 模块 5：本地安全动手实验指南
- 互动工具：UTXO 模拟器、地址 JSON 对照器、随堂小测验

路由使用 hash，例如 `#/learn/utxo`、`#/tools/simulator`，方便静态托管时直接打开。

## 模拟器仍保留的功能

- **UTXO 钱包池**：预置不同金额与脚本类型的示例 UTXO（`P2WPKH` SegWit `bc1q`、`P2TR` Taproot `bc1p`、`P2PKH` Legacy `1...`），支持手动选币、添加自定义 UTXO 和重置。
- **三种预设场景**：常规转账 + 自动找零；手写交易忘写找零；50 个碎 UTXO 合并。
- **交易构造器**：对比已选 Inputs 与 Recipient 金额；可开关找零输出；找零低于 Dust 阈值时给出警告（`P2PKH` 546 sats、`P2WPKH` 294 sats、`P2TR` 330 sats）。
- **vByte 与费率引擎**：1–200 sat/vB 滑杆和 Low / Medium / High / Urgent 预设，实时显示体积、手续费和资金流向。
- **矿工打包优先级对比**：经典对照为 100 BTC、1 Input、2 Outputs 与 0.1 BTC、50 Inputs、1 Output；也可把当前构造交易与基准交易对比。

体积按典型已签名交易估算：`P2PKH` Input ≈ 148 vB，`P2WPKH` ≈ 68 vB，`P2TR` ≈ 57.5 vB；Output 分别为 34 / 31 / 43 vB。计费虚拟体积取 `ceil(weight / 4)`，手续费为 `ceil(vBytes × sat/vB)`。这是教学近似，不是对某一笔真实交易的精确序列化。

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
npm run lint
npm run build
```

`npm test` 覆盖原来的 vByte、找零、Dust、有效费率，以及新增的课程数据、地址对照、测验计分和本地进度。`npm run build` 生成生产构建到 `dist/`。
