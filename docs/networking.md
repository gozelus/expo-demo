# 网络请求：超时、重试、取消

所有网络请求共用一套策略，数值只在 `lib/api/fetchWithRetry.ts` 定义：

| 项 | 值 | 说明 |
| --- | --- | --- |
| 单次超时 | `REQUEST_TIMEOUT_MS` = 15 秒 | 超时算一次失败 |
| 重试次数 | `MAX_RETRIES` = 2 | 最多共请求 3 次，间隔 0.5 秒、1 秒 |
| 会重试 | 网络错误、超时、429、5xx | |
| 不重试 | 其余 4xx、外部取消 | 重试没意义 |

最坏情况下，一个请求要 3 × 15 秒 + 1.5 秒 ≈ 47 秒才会报错。

## 怎么用

```ts
// 普通 JSON 接口：用 apiFetch，非 2xx 抛 ApiError
apiFetch<T>(url, undefined, signal);

// React Query：把 queryFn 收到的 signal 传下去，页面卸载或 key 变化时请求会真的被中止
queryFn: ({ signal }) => apiFetch<T>(url, undefined, signal)
```

- 需要自己处理 Response（比如不是 JSON）时用 `fetchWithRetry(url, init, { signal })`。
- 超时和断网抛 `ApiError(0, ...)`，文案分别是「请求超时」「网络不可用：…」。
- 取消时原样抛出 `signal.reason`，页面不要把它当错误显示。

## 不要重复配置

- `app/_layout.tsx` 的 QueryClient 已设 `retry: false`，不要在 `useQuery` 里再配 `retry`，否则会变成两层重试。
- AI 聊天走 OpenAI SDK，不经过 `apiFetch`；`lib/ai/dashscope.ts` 把 SDK 的 `timeout` / `maxRetries` 设成同样两个常量。`streamChat(messages, signal)` 支持取消，`useChat` 在页面卸载时中止进行中的流。

## 手测

`docs/manual-test.md` 第 9、10 步：开飞行模式进网络 Tab，约 47 秒后应出现「加载失败：网络不可用…」和重试按钮；关掉飞行模式点重试应恢复。
