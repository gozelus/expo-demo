# 升级到 Development Build

> 仅在你需要 Expo Go 不支持的原生模块时（如蓝牙、HealthKit、IAP、自定义原生代码）才走这条路径。先确认 Expo Go 真的不够用再切。

## 何时需要 Dev Build

| 能力 | Expo Go | Dev Build |
|---|---|---|
| 相机 / 通讯录 / 定位 / 文件 / 传感器 | ✓ | ✓ |
| 远程推送（FCM 自定义证书） | ✗ | ✓ |
| 蓝牙 | ✗ | ✓ |
| HealthKit / Google Fit | ✗ | ✓ |
| In-App Purchase | ✗ | ✓ |
| 任何含 `withAndroidManifest` / `withInfoPlist` 的自定义 config plugin | ✗ | ✓ |

## 准备

1. Apple Developer 账号（$99/年）→ App Store Connect 创建一个 App ID
2. `npm install -g eas-cli && eas login`
3. `eas build:configure`

## 第一次构建

```bash
# iOS
eas build --platform ios --profile development

# Android
eas build --platform android --profile development
```

云端打包 10-15 分钟，构建好后扫码安装。

## 安装到设备

- **iOS**：链接打开 → 自动跳 TestFlight 或本地安装；如果是 Ad Hoc，需要把设备 UDID 加进 Apple Developer Portal
- **Android**：直接下载 `.apk` 安装

## 启动 Dev Build

装好后跟跑 Expo Go 一样：

```bash
npm start --dev-client
```

终端 QR code 扫描后会打开你的 dev build app，不是 Expo Go。

## 后续构建

修改原生配置（app.json plugins、原生代码）需要重新 build。日常 JS 修改不需要——开发服务直接热重载。

## 参考

- expo:expo-dev-client skill
- https://docs.expo.dev/develop/development-builds/introduction/
