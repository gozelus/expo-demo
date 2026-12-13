# CLAUDE.md · Expo Demo 项目指南

> 给 Claude Code 在这个仓库工作时的导航与边界。**先读这份再动手**。

## 项目简介

零经验团队的 Expo + Claude Code 0-1 demo / MVP 模板。

- 默认路径：**Expo Go**（不依赖 Xcode/Android Studio，扫码即跑）
- 升级路径：Development Build（仅在用户明确要求或需要不被 Expo Go 支持的原生模块时切）

## 技术栈与边界

- **样式**：只用 NativeWind className（Tailwind 语法），**禁止** `StyleSheet.create`。
- **动画**：只用 `react-native-reanimated` 的 `useSharedValue` + `useAnimatedStyle`，**禁用** RN 内置 `Animated.Value`。
- **状态管理**：
  - 本地：`useState`
  - 跨页：Zustand store
  - 异步：React Query
  - **禁止引入 Redux / Mobx**
- **权限请求**：所有页面通过 `lib/permissions.ts` 调用，**不要在页面里散写** `Camera.requestCameraPermissionsAsync()`。
- **API key 安全**：禁止把任何第三方 API key 用 `EXPO_PUBLIC_` 前缀暴露，**除非**这个 key 设计上允许公开（如 Mapbox public token）。当前 DashScope key 是 demo 边界例外。
- **添加 npm 包前**：先确认它在 Expo Go 兼容清单内。需要 Dev Build 的包要先问用户。

## 项目结构地图

```
app/
  _layout.tsx                  根 layout：GestureHandler/SafeArea/QueryClient
  (tabs)/
    _layout.tsx                Native Tabs（5 个 Tab 注册在这）
    index.tsx                  🏠 Home 性能展示（FlashList 1 万条 + FpsMeter）
    camera.tsx                 📷 相机（CameraView + 快门触觉）
    contacts.tsx               👥 通讯录（SectionList 字母分组）
    network.tsx                🌐 网络（Hacker News + React Query）
    chat.tsx                   🤖 AI 聊天（DashScope streaming）
  contacts/[id].tsx            联系人详情（sharedTransitionTag 共享元素）

components/ui/
  SpringPressable.tsx          按压时 spring scale，所有按钮替换 Pressable
  FpsMeter.tsx                 右上 fps 仪表（仅 __DEV__）
  Skeleton.tsx                 shimmer 占位
  Card.tsx                     通用卡片容器

hooks/
  useContacts.ts               权限 + 读取 + 排序
  useChat.ts                   AI streaming 状态机
  useTopNews.ts                Hacker News + React Query

lib/
  permissions.ts               权限请求 + settings deeplink（唯一入口）
  api/client.ts                apiFetch（走 fetchWithRetry，非 2xx 抛 ApiError）
  api/fetchWithRetry.ts        统一超时 / 重试 / 取消（数值只在这里定义）
  api/errors.ts                ApiError
  api/queryKeys.ts             React Query keys 命名空间
  ai/dashscope.ts              OpenAI 兼容模式调 DashScope，streamChat

scripts/
  preflight.sh                 环境预检（新人第一步）
  seed-mock.mjs                生成 10000 条性能页假数据

assets/
  mock-feed.json               性能页数据（不要手改，跑 npm run seed）
```

## 加一个新能力页（标准 prompt 模板）

复制下面这段，把 `<feature>` 换成你要做的（如 `location`）：

> 在 `app/(tabs)/` 下加一个 `<feature>.tsx`，参考 `contacts.tsx` 的结构：
>
> 1. 顶部用 `lib/permissions.ts` 申请权限（如需要权限时在该文件加新函数）
> 2. 用 `hooks/use<Feature>.ts` 封装数据获取
> 3. 列表用 `FlashList`，每个 cell 包 `SpringPressable`
> 4. 详情页用 `sharedTransitionTag` 做过场（在 `app/<feature>/[id].tsx`）
> 5. 在 `(tabs)/_layout.tsx` 注册新 Tab
> 6. 文件顶部加一段中文头注释，讲：这页做什么 / 关键依赖 / 改时注意什么

## 常见 pitfalls（claude 容易踩的）

- `expo-camera` 用 **`CameraView`** 不是旧的 `Camera`（已 deprecated）。注意 v17 的 import 形态是 `import { CameraView, useCameraPermissions } from 'expo-camera'`
- 网络请求一律走 `lib/api/client.ts` 的 `apiFetch`（或 `fetchWithRetry`），**不要直接写 `fetch`**（AI 聊天走 OpenAI SDK，是例外），也不要在 React Query 里再配 `retry`；详见 `docs/networking.md`
- 不要在每个文件 `import 'react-native-gesture-handler'`，根 `_layout.tsx` 已经引了
- Android 上 `expo-contacts` 需要在 `app.json` 写 `permissions: ["android.permission.READ_CONTACTS"]`
- streaming SSE 用 `fetch` + `ReadableStream`（或 OpenAI SDK），**不要 EventSource**（RN 不支持）
- 添加路由后跑 `npx expo start --clear` 清 metro 缓存，否则 typed routes 不更新
- `FlashList` v2 已经移除 `estimatedItemSize`，自动测量

## 验证流程（写完一个 feature 后必跑）

```bash
npm run typecheck    # tsc --noEmit
npm start            # 起 Metro
```

然后：

1. 按 `i` 在 iOS 模拟器跑一遍
2. 按 `a` 在 Android 模拟器跑一遍
3. 手机扫码在真机跑一遍 → 看右上 FpsMeter 是否还稳 60
4. 跑一遍 `docs/manual-test.md` 的 10 步清单

## 日常工作流

1. 在 claude code 里说：「我要加 X 能力，参考 CLAUDE.md 的 prompt 模板」
2. 改完跑 typecheck
3. iOS + Android 模拟器 + 真机各跑一遍
4. fps 仪表保持 60
5. 通过就 commit
