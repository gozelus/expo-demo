# Expo Demo · Claude Code 团队 0-1 模板

零经验团队也能跑通的 Expo + Claude Code 起步模板。覆盖相机、通讯录、网络、AI 四个原生能力，配 Apple 风过场动画，证明 Expo 在真机上能稳 60fps。

> ⚠️ **AI 安全说明**：本仓库 `.env` 用 `EXPO_PUBLIC_DASHSCOPE_API_KEY` 直连 DashScope，**API key 会被打进 client bundle**，仅 demo 用、不要上线。生产环境请改成走自家后端代理（参考 expo:expo-api-routes skill）。

## 30 秒预览

（GIF 占位，后续补）

## 准备工作

跑一次环境预检：

```bash
npm run preflight
```

绿了就继续；红的按提示一行命令修。常见问题汇总在 [docs/troubleshooting.md](docs/troubleshooting.md)。

## 三步跑起来

```bash
# 1. Node 版本
nvm use            # 跟 .nvmrc 对齐到 Node 20

# 2. 装依赖 + 配 .env
npm install
cp .env.example .env
# 编辑 .env 填入 DashScope key：https://dashscope.console.aliyun.com

# 3. 烟雾测试：先 bundle 一次，确认 babel/metro 链能跑通（约 30 秒）
npm run smoke-test
# 看到「Exported: /tmp/expo-demo-bundle-smoke」就过了

# 4. 启动
npm start
```

终端会打出 QR code。手机装 [Expo Go](https://expo.dev/go) → 扫码 → App 启动。

- iOS 模拟器：按 `i`
- Android 模拟器：按 `a`

## 反向检查清单（"什么时候算跑通"）

- [ ] 首屏「性能」Tab：右上 fps 仪表显示 ≥58（绿色）
- [ ] 「相机」Tab：点快门有触觉反馈 + 圆环动画
- [ ] 「通讯录」Tab：列表按字母分组，点联系人有共享元素动画
- [ ] 「网络」Tab：能加载到 Hacker News 列表，下拉刷新有效
- [ ] 「AI」Tab：发消息能看到一字一字流式吐字

## 给 Claude Code 改东西时怎么说话

参见 [CLAUDE.md](CLAUDE.md)。仓库每个核心文件顶部也有中文头注释，告诉 claude 改这块时该注意什么。

## 升级到 Development Build

当你需要 Expo Go 不支持的原生能力（蓝牙、HealthKit、自定义模块等），参考 [docs/upgrade-to-dev-build.md](docs/upgrade-to-dev-build.md)。

## 项目结构

```
app/             Expo Router 文件路由（5 个 Tab + 详情页）
components/      UI 组件（SpringPressable / FpsMeter / Skeleton ...）
hooks/           业务 hook（useContacts / useChat / useTopNews ...）
lib/             基础设施（permissions / api / ai）
docs/            团队文档
scripts/         环境预检 + mock 数据生成
```

## 文档索引

- [CLAUDE.md](CLAUDE.md) · Claude Code 项目指南
- [docs/preflight.md](docs/preflight.md) · 环境预检每一项的含义
- [docs/troubleshooting.md](docs/troubleshooting.md) · 常见问题与对策
- [docs/upgrade-to-dev-build.md](docs/upgrade-to-dev-build.md) · 升级 Dev Build 步骤
- [docs/manual-test.md](docs/manual-test.md) · 10 步手测清单
- [docs/add-new-feature.md](docs/add-new-feature.md) · 加新能力页的 prompt 模板

## License

MIT
