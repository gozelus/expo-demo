# 环境预检每一项的含义

`npm run preflight` 跑 `scripts/preflight.sh`，按顺序检查下列项目。如果某项失败，按它给的「修复」命令解决，重跑直到全绿。

## Node 版本

`.nvmrc` 锁定 Node 20。`nvm use` 自动切。

## npm 版本 ≥ 9

Expo SDK 53+ 要求。

## .env 存在与 DashScope key

`cp .env.example .env` 后编辑，填入：
- `EXPO_PUBLIC_DASHSCOPE_API_KEY`：在 https://dashscope.console.aliyun.com 创建
- `EXPO_PUBLIC_DASHSCOPE_BASE_URL`：保持默认 `https://dashscope.aliyuncs.com/compatible-mode/v1`
- `EXPO_PUBLIC_DASHSCOPE_MODEL`：默认 `qwen-plus`

如果占位符没改，AI 聊天 Tab 会显示错误，其他 Tab 不受影响。

## 端口占用

8081 是 Metro 默认端口；19000-19002 是 Expo CLI 的开发服务。被占用通常是上次没退干净，按提示 kill。

## macOS / Xcode

`xcode-select -p` 必须有路径。如果没装：`xcode-select --install`。完整 Xcode 装在 App Store。

`iOS 模拟器`：在 Xcode → Settings → Platforms 装至少一个 iPhone 模拟器。

`Watchman`：Metro 用它监听文件变化。`brew install watchman`。

## Android

`adb` 可选——如果你只测 iOS 就不需要。需要的话装 Android Studio，AVD Manager 建一个 Pixel 5 / API 33+ 的模拟器。

## Expo CDN

`curl https://api.expo.dev`。失败通常是网络代理问题。
