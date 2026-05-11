# 常见问题与对策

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
