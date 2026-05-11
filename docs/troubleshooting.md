# 常见问题与对策

## 首次 `npm start` 报 `Cannot find module 'react-native-worklets/plugin'`

**原因**：Reanimated v4 把 worklet runtime 拆成独立包 `react-native-worklets`，需要直接装。
**修复**：本仓库已在 `package.json` 显式列为依赖，`npm install` 一次到位。如果你删了 lock 重装出问题，跑：

```bash
npx expo install react-native-worklets
```

## 报 `Cannot find module 'babel-preset-expo'`

**原因**：npm 在 peer dep 冲突时把 `babel-preset-expo` 当 nested dep 误删（曾经发生在 react-native-worklets 安装时）。
**修复**：

```bash
npm install babel-preset-expo@~54.0.10 --save-dev --legacy-peer-deps
```

如果反复出问题，干脆全删重装：

```bash
rm -rf node_modules package-lock.json
npm install --legacy-peer-deps
```

## 报 `Unable to resolve "expo-linking"` / `Unable to resolve "expo-constants"`

**原因**：expo-router 的 peer dep。本仓库已列在 `package.json`，但 npm 在某些版本下不会自动装 peer。
**修复**：

```bash
npx expo install expo-linking expo-constants
```

或一次性扫所有版本：`npx expo-doctor` 会列出缺什么。

## `npx expo-doctor` 报「Major version mismatches」

**原因**：某个包装到的版本超出当前 Expo SDK 范围。
**修复**：

```bash
npx expo install --check
```

按提示自动校正。

## Metro bundler 不停 reloading

**原因**：Watchman 缓存
**修复**：

```bash
watchman watch-del-all
rm -rf node_modules/.cache
npx expo start --clear
```

## Expo Go 扫码后白屏

**原因**：手机和电脑不在同一 WiFi / 公司网络封了 LAN 端口
**修复**：起 tunnel 模式

```bash
npx expo start --tunnel
```

## iOS 模拟器黑屏 / 起不来

**原因**：Xcode 没装完整 / 模拟器 runtime 缺失
**修复**：

```bash
sudo xcode-select --install
```

然后打开 Xcode → Settings → Platforms → 下载至少一个 iPhone 模拟器。

## Android 模拟器找不到

**原因**：没起 emulator
**修复**：

```bash
emulator -list-avds
emulator @<avd-name>
```

或直接在 Android Studio 的 Device Manager 里点启动。

## expo-camera 报权限错误

**原因**：`app.json` 的 `infoPlist` 文案被改坏 / Android `permissions` 缺
**修复**：对照模板的 `app.json`，确保：

```json
"ios": {
  "infoPlist": { "NSCameraUsageDescription": "..." }
},
"android": {
  "permissions": ["android.permission.CAMERA"]
},
"plugins": [["expo-camera", { "cameraPermission": "..." }]]
```

## AI 聊天报错 / streaming 不来

**原因**：
1. `.env` 里 DashScope key 是占位符 / 已过期
2. fetch polyfill 不支持 ReadableStream

**修复**：
1. 检查 https://dashscope.console.aliyun.com 看 key 状态
2. 我们用 `openai` SDK 内置实现，无需手动 polyfill。如报 stream 错，重启 Metro。

## TypeScript 报「找不到模块 '@/...'」

**修复**：

```bash
npx expo start --clear
```

如果 IDE 仍报错，重启 TS server（VS Code: Cmd+Shift+P → Restart TS Server）。

## 端口被占用

**修复**：

```bash
kill -9 $(lsof -i :8081 -t) 2>/dev/null
kill -9 $(lsof -i :19000 -t) 2>/dev/null
npm start
```

## "Cannot find native module" / linker error

通常发生在装了需要 Dev Build 的库时。

**修复**：
1. 卸载这个库：`npm uninstall <pkg>`
2. 或切到 Dev Build 路径：`docs/upgrade-to-dev-build.md`
