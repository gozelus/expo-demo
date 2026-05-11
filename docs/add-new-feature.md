# 加一个新能力页的 prompt 模板

跟 Claude Code 配合时，直接复制下面这段对话给它（`<feature>` 替换成你要做的，例如 `location`）：

---

我要加一个 `<feature>` 能力页，参考 `CLAUDE.md` 的标准 prompt 模板：

1. 在 `app/(tabs)/<feature>.tsx` 创建新 Tab，参考 `contacts.tsx` 的结构
2. 如果需要权限，在 `lib/permissions.ts` 加一个 `request<Feature>Permission` 函数
3. 数据获取用 `hooks/use<Feature>.ts` 封装；异步用 React Query
4. UI 用 NativeWind className；动画用 Reanimated `useSharedValue` + `useAnimatedStyle`
5. 列表用 `FlashList`，每个 cell 包 `SpringPressable`
6. 如有详情页：`app/<feature>/[id].tsx`，用 `sharedTransitionTag` 做共享元素过场
7. 在 `app/(tabs)/_layout.tsx` 注册新 Tab，加合适的 SF Symbol icon 名
8. 文件顶部加 20-30 行中文头注释
9. 跑 `npm run typecheck` 必过
10. 自己跑一遍 `docs/manual-test.md` 的清单确认 fps 不掉

---

## 几个示例 prompt

### 加定位 + 地图

> 我要加 location Tab。
> 用 `expo-location` 取当前坐标，用 `react-native-maps` 显示地图，标一个红色 marker。

### 加录音

> 我要加 audio Tab。
> 用 `expo-audio` 录音（注意：SDK 51+ 已从 `expo-av` 拆出）。
> UI：一个大圆按钮，按住录、松开停止；停止后下方出现录音列表，点击播放。

### 加二维码生成

> 我要加 qr Tab。
> 用 `react-native-qrcode-svg` 生成二维码；TextInput 输入文字 → 实时生成。
> 加分享按钮，用 `expo-sharing` 保存到相册。

## 通用提醒

- 如果新能力 Expo Go 不支持（如蓝牙），不要直接装包；先问用户是否要切 Dev Build
- 一律走 NativeWind，禁止 StyleSheet
- 不要重复造轮子；优先复用 `components/ui/` 与 `lib/`
