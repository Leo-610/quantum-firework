# 量子烟火 (Quantum Fireworks)

> **「烟火」**＝把此刻压力在 30 秒内炸开释放；**「量子」**＝你点亮的一缕微光会跨越时空照亮同频陌生人。

AI 驱动的校园/社区轻量化压力释放与微光互助空间应用 — **里世界**（30 秒压力释放站 + 3D 治愈花园 + 微光漂流池）× **表世界**（12 种文豪改写 + 五维战力雷达 + 吐槽排行榜 + 分享海报），支持 **校园（北交大/北大）↔ 社区示范版（北下关·明光村）** 一键切换，内置 **Gemini 直连 + Coze 回退** 双引擎后端、**高德 3D 地图** 与 **Three.js 山谷庄园 3D 治愈花园**。

| | |
|---|---|
| **在线体验（北交大校园版）** | https://bjtu.app |
| **满血演示模式（答辩/评审推荐）** | https://bjtu.app/?demo=1 |
| **社区示范版直达（北下关·明光村）** | https://bjtu.app/?scene=community |
| **GitHub 仓库** | https://github.com/Leo-610/quantum-firework |
| **参赛赛事** | 首届「火山杯」AI 应用创新大赛 · 北京交通大学 |

---

## 核心特性（v5.0）

- **首屏 3 秒零门槛启动器（`QuickLauncher`）**：一句话讲透「量子烟火」品牌含义，一键直达 **「📢 大喊放烟火」「🧒 8岁小学生答」「🌿 3D 治愈花园」** 及全校/社区领跑片区战力榜。
- **电子喇叭 · 喊出量子烟火**：22 柱实时分贝频谱可视化 + 麦克风大喊 / 静音蓄力双模式 + 全屏 60fps 三档几何烟火秀（星尘蒲公英 / 量子双环莲花 / 超新星连环烟火）。
- **AI 8 岁小学生神回复 + 30 秒微行动处方**：用纯真直白视角降维解构复杂压力（论文/DDL/内卷），自动生成 1 条立刻能做的 30 秒减压微行动；支持 3 轮轻续聊、语音倾诉与天气/深夜现实共振。
- **山谷庄园级 Three.js 3D 治愈花园**：6 种情绪植物 × 3 阶段程序化 PBR 纹理（叶脉/丝绸花瓣/树皮/菌褶/双星环/金果）、固定 9 格槽位映射、4 秒正念深呼吸浇水、一键免写字采摘、红瓦桁架炊烟小木屋、波光小溪木桥、380 簇立体草地与日夜星穹切换。
- **全校/社区片区战力 PK 榜 & 公益实效看板**：1 秒压力前后测 + 云端聚合接口 `/api/stats`（支持 Vercel KV / Upstash Redis，未配置时自动内存回退），实时展示**累计释压次数、平均降压分、善意微光数**与**片区战力 PK 进度条**。
- **「只传微光、不传心事」公共善意漂流池 & 帮助者情绪护盾**：内置 55 条北交大专属语料，支持 **AI 语义同频匹配** + 本地正则/AI 语义双重隐私脱敏审核；帮助者永不接触负面原文，保护情绪不被反噬。
- **表世界社区文化抓手**：12 种官方文体改写 + ECharts 五维雷达图 + 一键高清海报生成 + 右下角黑金徽章 **「🏆 榜单」** 悬浮按钮（随里/表世界智能切换：里世界展示片区战力 PK 榜，表世界展示热梗/避坑/性价比吐槽排行榜并支持展开完整评论）。
- **隐私与危机安全护栏**：个人心事 100% 仅存本机，支持「不关联地点」「不留本地记录」「一键撤回/清空」；内置本地/语义双层危机关键词引导，直达校内免费心理中心与 24h 公益热线。

---

## 参赛提交材料索引

| 材料 | 路径 | 说明 |
|------|------|------|
| 作品介绍文档（v5.0） | [`量子烟火/竞赛提交文档.md`](./量子烟火/竞赛提交文档.md) | 简介 / 设计 / 技术 / 功能 / 公益价值对账（≤5MB） |
| 演示 PPT 大纲（v3.0） | [`量子烟火/docs/竞赛PPT大纲.md`](./量子烟火/docs/竞赛PPT大纲.md) | 18 页答辩结构 + 竞品 5 维差异表 + Q&A（≤20MB） |
| 录屏分镜脚本（v2.0） | [`量子烟火/docs/竞赛录屏脚本.md`](./量子烟火/docs/竞赛录屏脚本.md) | 3–4 分钟黄金动线分镜与导出参数（≤50MB） |
| Coze 复现手册 | [`量子烟火/Coze配置手册.md`](./量子烟火/Coze配置手册.md) | Bot / 工作流配置说明 |
| 部署指南 | [`量子烟火/VERCEL.md`](./量子烟火/VERCEL.md) | Vercel 环境变量与域名配置 |

---

## 目录结构

```text
projects/
├── 量子烟火/                 # 前端 React/Vite/Three.js + Vercel Serverless API（部署根目录）
│   ├── api/                 # Serverless 接口：inner/stream, emotion, food, glimmers, stats, weather, health
│   ├── src/components/      # InnerWorld, OuterWorld, Garden3D, MapCanvas, QuickLauncher, Weather, Music
│   ├── scripts/             # test-core.mjs 核心自动化单元测试（8 项全通过）
│   └── docs/                # 竞赛 PPT 大纲与录屏脚本
└── 量子烟火-server/          # 本地开发 Express API 代理
```

---

## 快速开始与自动化测试

```bash
# 1. 配置环境变量
cp 量子烟火/.env.example 量子烟火/.env
cp 量子烟火-server/.env.example 量子烟火-server/.env

# 2. 安装依赖
cd 量子烟火 && pnpm install

# 3. 运行核心单元测试（安全护栏、微光隐私审核、AI同频匹配、公益实效聚合、现实共振）
node --test scripts/test-core.mjs

# 4. 本地开发与生产构建
pnpm dev
pnpm build
```

---

## 部署与环境变量（Vercel + GitHub）

- **主生产项目**：`quantum-fireworks`（Root Directory = `量子烟火`，绑定 `https://bjtu.app`，Push `main` 自动部署）
- **北大示范项目**：`quantum-fireworks-pku`（`VITE_CAMPUS=pku`）
- **核心环境变量**（仅存放在 Vercel Dashboard 与本地 `.env`，不入库）：
  - `GEMINI_API_KEY`（可选，默认 `gemini-3.5-flash-lite`，配置后优先走 Gemini 直连；未配置时自动回退 Coze 代理）
  - `COZE_API_TOKEN` / `COZE_BOT_*` / `COZE_WORKFLOW_*`（Coze 回退与工作流配置）
  - `UPSTASH_REDIS_REST_URL` & `UPSTASH_REDIS_REST_TOKEN`（可选，配置后微光池与全校战力榜永久落库云端 Redis）
  - 高德地图 Web Key：建议在高德控制台配置 Referer 域名白名单（`bjtu.app/*`、`*.vercel.app/*`、`localhost:*`）与每日安全配额上限。
