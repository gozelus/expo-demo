import OpenAI from 'openai';

const apiKey = process.env.EXPO_PUBLIC_DASHSCOPE_API_KEY;
const baseURL = process.env.EXPO_PUBLIC_DASHSCOPE_BASE_URL;
const model = process.env.EXPO_PUBLIC_DASHSCOPE_MODEL ?? 'qwen-plus';

if (!apiKey) {
  console.warn('[dashscope] EXPO_PUBLIC_DASHSCOPE_API_KEY 未配置，AI 聊天不可用。');
}

export const dashscope = new OpenAI({
  apiKey: apiKey ?? 'missing',
  baseURL,
  dangerouslyAllowBrowser: true,
});

export type ChatMessage = { role: 'user' | 'assistant' | 'system'; content: string };

export async function* streamChat(messages: ChatMessage[]): AsyncGenerator<string> {
  const stream = await dashscope.chat.completions.create({
    model,
    messages,
    stream: true,
  });
  for await (const chunk of stream) {
    const delta = chunk.choices[0]?.delta?.content;
    if (delta) yield delta;
  }
}
