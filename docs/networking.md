# 网络请求：超时、重试、取消

普通 JSON 接口共用一套策略，数值只在 `lib/api/fetchWithRetry.ts` 定义：

| 项 | 值 | 说明 |
| --- | --- | --- |
| 单次超时 | `REQUEST_TIMEOUT_MS` = 15 秒 | 只覆盖到拿到响应头；读 body 不在其内 |
| 重试次数 | `MAX_RETRIES` = 2 | 最多共请求 3 次，间隔 0.5 秒、1 秒 |
| 会重试 | 网络错误、超时、429、5xx | |
| 不重试 | 其余 4xx、外部取消 | 重试没意义 |

耗时：断网时通常立即失败，只走退避，约 1.5 秒报错；服务器挂起不响应时最坏约 3 × 15 + 1.5 ≈ 47 秒。

## 怎么用

```ts
// 普通 JSON 接口：用 apiFetch，非 2xx 抛 ApiError
apiFetch<T>(url, { signal });

// React Query：把 queryFn 收到的 signal 传下去，query 被取消时请求会真的中止
queryFn: ({ signal }) => apiFetch<T>(url, { signal })
```

- 需要自己处理 Response（比如不是 JSON）时用 `fetchWithRetry(url, init, { signal })`；`init` 里不能带 `signal`，用第三个参数。
- 超时和断网抛 `ApiError(0, ...)`，文案分别是「请求超时」「网络不可用：…」。
- 取消时抛出取消原因（一个 Error），页面不要把它当错误显示。

## 不要重复配置

- `app/_layout.tsx` 的 QueryClient 已设 `retry: false`，不要在 `useQuery` 里再配 `retry`，否则会变成两层重试。
- AI 聊天走 OpenAI SDK，不经过 `apiFetch`。`lib/ai/dashscope.ts` 把 SDK 的 `timeout`（首包超时）和 `maxRetries` 设成同样两个常量，但退避和重试条件以 SDK 自己的为准。`streamChat(messages, signal)` 支持取消，`useChat` 在页面卸载时中止进行中的流。
- 已知风险（未真机验证）：聊天的首包超时从 SDK 默认 10 分钟改成了 15 秒。如果 reasoning 模型的响应头要等更久，聊天会报超时；遇到就给聊天单独调大超时。
