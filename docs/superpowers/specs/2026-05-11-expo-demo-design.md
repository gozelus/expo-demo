# Expo + Claude Code 团队 0-1 Demo 仓库设计

**日期**：2026-05-11
**作者**：通过 brainstorming skill 与 Claude Code 协作
**状态**：Draft，待用户 review

---

## 1. 背景与目标

### 1.1 团队现状

- 团队成员**无客户端开发经验**（既无 iOS 也无 Android 经验）。
- 团队目标：用 **Expo + Claude Code** 快速做 0-1 demo / MVP。
- 当前仓库 `/Users/zhengli/Desktop/xvc/expo-demo` 是半空目录：只有 `.env`（已配 DashScope/通义千问 key）、`.env.example`、`.gitignore`、`.expo` 缓存。无 `package.json`、无代码、非 git 仓库。

### 1.2 目标

构建一个 **demo + 文档**仓库，满足以下硬性要求：

1. **新人按指南一定能跑通**——这是首要目标，重于任何其他考量。
2. 覆盖典型原生能力：相机、通讯录、网络交互、AI 调用。
3. 真机 + 模拟器都能跑，iOS + Android 一套代码复用。
4. 引入「酷炫且流畅」的过场动画，证明 Expo 的性能与流畅度。
5. 仓库即 Claude Code 友好的 onboarding 资源——团队成员复制此模板即可启动自己的 MVP。

### 1.3 范围与非范围

**范围**：

- 单一 Expo Router App，多 Tab 展示 4 项核心能力。
- 双运行路径文档：Expo Go（默认）+ Development Build（升级）。
- 完整 `README.md` + `CLAUDE.md` + 故障排查 + 环境预检脚本。
- Apple 风过场动画（共享元素、spring 物理、iOS 18 Liquid Glass tabs）。

**非范围**：

- 不包含后端实现（AI 调用走前端直连 DashScope，README 标注生产环境替换方案）。
- 不包含单元测试 / E2E 测试基建（Jest / Detox 对零经验团队是负担）。仅提供手测清单。
- 不包含 CI/CD pipeline（先聚焦本地跑通；EAS Workflows 留给后续）。
- 不包含状态管理的复杂样例（仅演示 Zustand 最小用法）。

---

## 2. 技术栈选型

| 维度 | 选型 | 理由 |
|---|---|---|
| 框架 | Expo SDK 最新稳定版 + Expo Router v4 | 文件路由，约定大于配置 |
| 语言 | TypeScript（`strict: true`） | claude code 生成的代码可被类型校验拦住一大半错误 |
| 样式 | NativeWind v5 / react-native-css | Tailwind 语义复用 web 经验，claude 也写得更准 |
| 状态管理 | Zustand（跨页）+ React Query（异步）+ useState（本地） | 避开 Redux/Jotai 的认知开销 |
| 动画 | react-native-reanimated v4 + moti | UI 线程 worklets，60 fps |
| 列表 | @shopify/flash-list | 万级数据流畅滚动 |
| AI | `openai` SDK 走兼容模式调 DashScope | 已有 key，streaming chat 直出 |
| HTTP | fetch + React Query | 不引入 axios |
| 包管理 | npm | 团队零经验，不引入 pnpm/bun 工具链负担 |
| Node 版本 | `.nvmrc` 锁定 | 「机器不同跑不通」最常见根因 |

### 2.1 双运行路径

**默认路径 = Expo Go**：

- `npm install` → `npx expo start` → 手机装 Expo Go → 扫码即开
- 零原生工具链、零 Apple Developer 账号、Android/iOS 共用一份二进制
- 覆盖全部 4 个核心能力

**升级路径 = Development Build**：

- 当某 feature 用到 Expo Go 不支持的原生模块时（如蓝牙、HealthKit、IAP）
- 通过 `eas build --profile development` 云端打包
- 文档落在 `docs/upgrade-to-dev-build.md`，**默认不强制**

---

## 3. 仓库目录结构

```
expo-demo/
├── app/                          # Expo Router 文件路由
│   ├── _layout.tsx               # 根 layout：Reanimated/QueryClient/字体 provider
│   ├── (tabs)/
│   │   ├── _layout.tsx           # Native Tabs (iOS Liquid Glass)
│   │   ├── index.tsx             # 🏠 Home — 性能展示页
│   │   ├── camera.tsx            # 📷 相机
│   │   ├── contacts.tsx          # 👥 通讯录
│   │   ├── network.tsx           # 🌐 网络
│   │   └── chat.tsx              # 🤖 AI 聊天
│   └── contacts/[id].tsx         # 联系人详情（共享元素过场目的地）
├── components/
│   ├── ui/                       # Button/Card/Skeleton/FpsMeter/SpringPressable
│   └── animated/                 # AnimatedHeader/SharedAvatar 等
├── hooks/                        # useCameraPermission/useContacts/useChat 等
├── lib/
│   ├── ai/                       # DashScope client（streaming SSE）
│   ├── api/                      # fetch wrapper + React Query keys
│   └── permissions.ts            # 权限请求统一封装 + 文案
├── assets/                       # 图标、字体、占位图、mock-feed.json
├── docs/
│   ├── preflight.md              # 环境检查清单
│   ├── upgrade-to-dev-build.md   # 双路径切换指南
│   ├── add-new-feature.md        # claude code prompt 模板
│   ├── manual-test.md            # 手测 10 步清单
│   └── troubleshooting.md        # 常见问题与对策
├── scripts/
│   └── preflight.sh              # 自动环境检查
├── .nvmrc                        # 锁 Node 版本
├── .env                          # 已存在（git 忽略）
├── .env.example                  # 已存在
├── .gitignore                    # 已存在
├── app.json                      # iOS infoPlist、Android permissions
├── CLAUDE.md                     # claude code 项目指南
├── README.md                     # 三屏跑通 + 反向检查清单
├── package.json
└── tsconfig.json                 # strict + 路径别名 @/
```

### 3.1 结构约束

- **每个 Tab 文件 ≤ 250 行**。超过强制拆 `hooks/` 与 `components/`，给 claude code 留出干净的修改边界。
- **`lib/permissions.ts` 是单一权限入口**。所有页面通过 `requestCameraPermission()`、`requestContactsPermission()` 等调用，统一拒绝态文案与 settings deeplink。
- **`@/` 路径别名指向仓库根**（`@/components/...`），避免相对路径噩梦。
- **`scripts/preflight.sh` 是「跑不通」的最后防线**：新人第一步是跑它，不是 `npm install`。

---

## 4. 4 个能力 Tab 的实现要点

### 4.1 🏠 Home / 性能展示（`app/(tabs)/index.tsx`）

- **FlashList 1 万条假数据**：用 faker.js 生成一次缓存到 `assets/mock-feed.json`，避免每次启动重新生成。
- **FpsMeter 组件**：Reanimated `useFrameCallback` 取每帧 fps，右上角实时显示（≥58 绿 / 50–57 黄 / <50 红）。仅 `__DEV__` 模式可见。
- **每个 cell 包 `SpringPressable`**：press 时 scale → 0.96，`withSpring({ damping: 15 })` 回弹。
- **Pull-to-refresh**：Reanimated 自定义弹簧拉伸，超过阈值 `runOnJS(refetch)`，不用默认 `RefreshControl`。

### 4.2 📷 相机（`app/(tabs)/camera.tsx`）

- 用 **`expo-camera` v16+ 的 `CameraView`**（新 API，避开 deprecated `Camera`）。
- 三个交互：拍照、切换前后摄、扫二维码。
- **快门按钮**：press 时圆环收缩 + `expo-haptics` 触觉反馈。
- 拍完照片：**Hero 动画**——快门飞到右下角缩略图，共享元素 + spring。
- 权限拒绝态有专门 UI（非 alert），引导去系统设置。

### 4.3 👥 通讯录（`app/(tabs)/contacts.tsx`）

- `expo-contacts` 读全量 → SectionList 按拼音首字母分组 + 右侧字母索引。
- 搜索框 Reanimated 展开/收起动画（点搜索图标 → 输入框从 0 宽度弹出）。
- **共享元素过场（招牌动画）**：点头像 → 头像放大平滑过渡到 `contacts/[id].tsx` 详情页背景，使用 Reanimated 4 `sharedTransitionTag`。
- 详情页展示电话、邮箱、生日等字段。数据完全本地处理，**不外发任何联系人信息**。

### 4.4 🌐 网络（`app/(tabs)/network.tsx`）

- 调 **PokéAPI**（`https://pokeapi.co/api/v2/pokemon?limit=151`）——无需 key、图片好看、数据量适中。
- **React Query** 演示四态：
  - loading：Skeleton + Reanimated shimmer
  - error：重试按钮 + 错误说明
  - success：卡片网格 + 离线缓存提示
  - refetching：顶部进度条
- **Stale-while-revalidate**：第二次进入瞬间显示缓存，后台静默刷新。
- 卡片点击 → 共享元素过场到详情页放大显示。

### 4.5 🤖 AI 聊天（`app/(tabs)/chat.tsx`）

- 用 **`openai` SDK** 的 `baseURL` 改写指向 DashScope 兼容模式（`https://dashscope.aliyuncs.com/compatible-mode/v1`，已在 `.env.example` 配好）。
- **流式打字效果**：每收到 chunk 追加，配合 Reanimated 实现光标闪烁 + 字符淡入。
- **键盘交互**：`useAnimatedKeyboard()` 接键盘高度，整页用 worklet 平滑上推（不抖动）。这是 RN 里最容易翻车的点，做对了即流畅。
- 模型回复 message 出现时：从底部向上 spring + 透明度 0→1。
- 实现细节：streaming 用 `fetch` + `ReadableStream`，不要 `EventSource`（RN 不支持）。

---

## 5. 动画策略（Apple 风）

### 5.1 层次 1 — 全局过场（开箱即对）

- **Tabs 用 `expo-router/unstable-native-tabs`**：iOS 18 自动获得 Liquid Glass 模糊效果，Android fallback Material 3。零代码差异。
- **Stack 页面过场**：`_layout.tsx` 统一配 `animation: 'default'`（iOS 原生 push / Android fade-in），iOS gestures 默认开。
- **状态栏 + 安全区**：`expo-status-bar` + `react-native-safe-area-context`。

### 5.2 层次 2 — 共享元素过场（"哇时刻"）

Reanimated 4 原生支持，**不引入** `react-native-shared-element` 老库。具体场景：

- 通讯录头像 → 详情页背景（demo 第一次给同事看必看）
- 网络 Tab 卡片 → 详情页放大

### 5.3 层次 3 — 手势 + 物理（流畅度证据）

- **`SpringPressable` 通用组件**：所有按钮替换 `Pressable`。
- **`FpsMeter` 右上常驻**（仅 `__DEV__`）：最直接的 60 fps 证据。
- **下拉刷新**橡皮筋（见 4.1）。
- **键盘跟随**（见 4.5）。

### 5.4 性能预算（写进 README）

- 60 fps 目标设备线：iPhone 12 / Pixel 5 及以上
- FlashList 起步数据 = 1 万；超出请分页（README 提到「超过 5 万换 LegendList」）
- 不在 JS 线程跑动画——`CLAUDE.md` 强制要求所有动画走 `useSharedValue` + `useAnimatedStyle`，禁用 `Animated.Value`

---

## 6. 文档体系

### 6.1 `README.md`（三屏跑通）

1. **30 秒预览**：一张动图 GIF（后续录制）
2. **准备工作**：一句话「跑 `./scripts/preflight.sh`，绿了继续」，附故障对照表
3. **三步跑起来**：
   ```
   $ nvm use && npm install
   $ cp .env.example .env && 填入 DashScope key（链接附上）
   $ npm start  → 手机装 Expo Go → 扫码
   ```
4. **反向检查清单**：
   - ☐ 首屏 fps 仪表 ≥58
   - ☐ 相机能拍照、二维码能扫
   - ☐ 通讯录点头像有共享元素过场
   - ☐ 网络 Tab 能加载宝可梦
   - ☐ AI 聊天能流式吐字
5. **给 Claude Code 改东西时怎么说话** → 跳转 `CLAUDE.md`
6. **升级到 Dev Build** → 跳转 `docs/upgrade-to-dev-build.md`
7. **AI 安全说明（醒目段）**：⚠️ 当前 `EXPO_PUBLIC_DASHSCOPE_API_KEY` 会打进 client bundle，**仅 demo 用，生产请改成走自家后端代理**。

### 6.2 `CLAUDE.md`

```
# 项目简介
Expo + Claude Code 0-1 demo / MVP 模板，团队大多无客户端经验。

# 技术栈与边界
- 默认路径 Expo Go。未问过不要加需要 Dev Build 的依赖。
- 添加 npm 包前先确认是否在 Expo Go 兼容清单内。
- 样式只用 NativeWind className，禁止 StyleSheet.create。
- 动画只用 Reanimated useSharedValue + useAnimatedStyle，禁用 Animated.Value。
- 状态：本地 useState；跨页 Zustand；异步 React Query。禁用 Redux。
- 所有权限请求走 lib/permissions.ts。
- 禁止把任何第三方 API key 用 EXPO_PUBLIC_ 前缀暴露（除非设计上允许公开，如 Mapbox public token）。

# 项目结构地图（链接到各文件）

# 加新能力页的标准 prompt 模板
"在 app/(tabs)/ 下加一个 <feature>.tsx，参考 contacts.tsx：
 1. 顶部用 lib/permissions.ts 申请权限
 2. 用 hooks/use<Feature>.ts 封装数据获取
 3. 列表用 FlashList，cell 包 SpringPressable
 4. 详情页用 sharedTransitionTag 做过场
 5. 在 (tabs)/_layout.tsx 注册"

# 常见 pitfalls（claude 容易踩的）
- expo-camera 用新 CameraView，不是旧 Camera
- 不要在每个文件 import 'react-native-gesture-handler'，根 _layout.tsx 已引
- Android 上 expo-contacts 需在 app.json 写 permissions
- streaming SSE 用 fetch + ReadableStream，不要 EventSource

# 验证流程（写完 feature 必跑）
1. npm run typecheck
2. iOS 模拟器 + Android 模拟器各跑一遍
3. 真机扫码确认 60fps
4. docs/manual-test.md 的 10 步过一遍

# 日常工作流
1. 在 claude code 里说"我要加 X 能力，参考 CLAUDE.md 模板"
2. typecheck → 模拟器 ×2 → 真机 → 手测
3. 通过 → commit
```

### 6.3 每个 Tab 文件顶部的中文头注释

20-30 行，讲：这页做什么、关键依赖、claude 改时注意什么。文档跟代码同步最便宜的方式。

---

## 7. "按指南一定跑通" 保障机制

### 7.1 `scripts/preflight.sh` 检查项

```
✓ node 版本匹配 .nvmrc（不匹配 → 提示 nvm use）
✓ npm 可用且版本 ≥ 9
✓ npx expo doctor 通过
✓ git 已 init
✓ .env 存在
✓ .env 里 DashScope key 非空且非占位符
✓ 端口 8081 / 19000 / 19001 / 19002 没被占用
✓ macOS：xcode-select -p 有路径、xcrun simctl 至少一个 iOS sim
✓ adb devices 检查（或跳过给提示）
✓ Watchman 已装（macOS）
✓ 能 reach https://api.expo.dev
```

**每项不通过都打印「具体修复命令」**，不打印「Error」。示例：

```
✗ Node 版本 v18.17.0，需要 v20.x（见 .nvmrc）
  修复：nvm install 20 && nvm use 20
  如果没装 nvm：brew install nvm 后 source ~/.zshrc
```

### 7.2 `package.json` scripts

- `"preflight": "bash scripts/preflight.sh"`
- `"start": "expo start"`
- `"typecheck": "tsc --noEmit"`
- `"doctor": "expo-doctor"`

不强制 husky / lint-staged。README 写「想加就跑 npm run setup-hooks」。

### 7.3 `docs/troubleshooting.md` 内容

按「症状 → 原因 → 修复命令」格式预填：

- Metro bundler 不停 reloading → Watchman 缓存 → `watchman watch-del-all`
- Expo Go 扫码后白屏 → 手机和电脑不在同 WiFi → `npx expo start --tunnel`
- iOS 模拟器黑屏 → Xcode 没装完整 → `xcode-select --install`
- Android 模拟器找不到 → 没起 emulator → `emulator -list-avds && emulator @<name>`
- expo-camera 报权限错误 → app.json 没配 plist 文案 → 模板已配，检查是否被改坏
- streaming 请求挂 → fetch polyfill → 改用 ReadableStream 方案

---

## 8. AI 调用安全边界

- `.env.example` 用 `EXPO_PUBLIC_DASHSCOPE_API_KEY` 前缀——**会被打进 client bundle**，可反编译读取
- `README.md` 顶部醒目 ⚠️ 段：「demo 用、不要上线。生产环境请改成走自家后端代理 DashScope」
- `CLAUDE.md` 铁律一条：禁止把任何第三方 API key 用 `EXPO_PUBLIC_` 前缀暴露
- 不在 demo 里实现代理。链接到 `expo:expo-api-routes` skill 作为后续延伸

---

## 9. 测试与验证

不引入 Jest / Detox。改用：

- **`npm run typecheck`**：唯一强制门槛
- **`docs/manual-test.md`**：10 步手测清单，包含「iOS 模拟器 + Android 模拟器 + 真机扫码」三个跑通条件
- **`npx expo-doctor`**：自动跑在 preflight 里，检测 SDK / 依赖版本错配

---

## 10. 风险与决策记录

| 决策 | 备选 | 选定理由 |
|---|---|---|
| Expo Go 主路径 | 直接走 Dev Build | 零经验团队入门门槛最低；4 个能力 Expo Go 全部覆盖 |
| 单 App 多 Tab | Monorepo 多 example | 新人不学 workspace 概念；调试路径单一 |
| NativeWind | RN StyleSheet | 复用 web 经验；claude 写得更准 |
| 不引入测试 | Jest + Detox | 零经验团队基建反成负担；手测清单足够 demo 范畴 |
| 前端直调 AI | 后端代理 | demo 范畴；用 README 警示 + CLAUDE.md 铁律兜底 |
| FpsMeter 常驻 | 仅在性能页显示 | 全局可见 = 60fps 最直接证据；仅 `__DEV__`，生产不出现 |

---

## 11. 待办与开放问题

- [ ] Expo SDK 版本号留到实现阶段确认（取当时最新稳定版）
- [ ] 30 秒预览 GIF 实现完成后录制
- [ ] `assets/mock-feed.json` 的生成脚本作为 `scripts/seed-mock.ts` 一起提供
- [ ] iOS 18 Liquid Glass tabs 在旧版本 iOS 的 fallback 视觉效果在实现阶段截图对比

---

## 附：决策快照

通过 brainstorming skill 与用户对话收集到的 6 个关键决策：

1. **运行形态**：两条路径都给（Expo Go 主，Dev Build 升级）
2. **代码组织**：单 App 多 Tab
3. **能力清单**：核心 4 项（相机、通讯录、网络 REST + React Query、AI 聊天）
4. **样式**：NativeWind v5
5. **文档深度**：标准版（README 反向检查清单 + CLAUDE.md prompt 模板 + 页头注释）
6. **动画风格**：Apple-风精致过场（共享元素 + spring + iOS 18 Liquid Glass）
7. **追加**：引入酷炫过场动画，用于证明 Expo 性能与流畅度
