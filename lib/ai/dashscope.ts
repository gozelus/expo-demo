import { fetch as expoFetch } from 'expo/fetch';
import OpenAI from 'openai';

import { MAX_RETRIES, REQUEST_TIMEOUT_MS } from '@/lib/api/fetchWithRetry';

const apiKey = process.env.EXPO_PUBLIC_DASHSCOPE_API_KEY;
const baseURL = process.env.EXPO_PUBLIC_DASHSCOPE_BASE_URL;
const model = process.env.EXPO_PUBLIC_DASHSCOPE_MODEL ?? 'qwen-plus';

if (!apiKey) {
  console.warn('[dashscope] EXPO_PUBLIC_DASHSCOPE_API_KEY 未配置，AI 聊天不可用。');
}

// RN 默认 fetch 没有 ReadableStream，OpenAI SDK 的 streaming 跑不动。
// 用 Expo SDK 51+ 提供的 streaming-aware polyfill：expo/fetch。
export const dashscope = new OpenAI({
  apiKey: apiKey ?? 'missing',
  baseURL,
  fetch: expoFetch as unknown as typeof fetch,
  dangerouslyAllowBrowser: true,
  // 与 lib/api/fetchWithRetry.ts 同一套超时/重试数值
  timeout: REQUEST_TIMEOUT_MS,
  maxRetries: MAX_RETRIES,
});

export type ChatMessage = { role: 'user' | 'assistant' | 'system'; content: string };

/**
 * Qwen3 系列是 reasoning model：先在 delta.reasoning_content 输出英文 thinking，
 * 然后在 delta.content 输出最终中文回答。我们两路都 yield，让 UI 决定是否区分显示。
 * 非 reasoning 模型（qwen-turbo 等）只走 content 这一路。
 */
export type ChatDelta = { text: string; thinking: boolean };

export async function* streamChat(
  messages: ChatMessage[],
  signal?: AbortSignal,
): AsyncGenerator<ChatDelta> {
  const stream = await dashscope.chat.completions.create(
    { model, messages, stream: true },
    { signal },
  );
  for await (const chunk of stream) {
    const delta = chunk.choices[0]?.delta as
      | { content?: string; reasoning_content?: string }
      | undefined;
    if (!delta) continue;
    if (delta.content) {
      yield { text: delta.content, thinking: false };
    } else if (delta.reasoning_content) {
      yield { text: delta.reasoning_content, thinking: true };
    }
  }
}
