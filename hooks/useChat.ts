import * as Haptics from 'expo-haptics';
import { useCallback, useEffect, useRef, useState } from 'react';

import { streamChat, type ChatMessage } from '@/lib/ai/dashscope';

export type DisplayMessage = ChatMessage & {
  id: string;
  thinking?: string; // reasoning_content（思考过程）累积，只有 reasoning model 才有
};

const SYSTEM_MESSAGE: DisplayMessage = {
  id: 'system',
  role: 'system',
  content:
    '你是通义千问，一个由阿里云开发的中文 AI 助手。回答尽量简洁、有用，必要时分点说明。所有回复一律使用中文。',
};

export function useChat() {
  const [messages, setMessages] = useState<DisplayMessage[]>([SYSTEM_MESSAGE]);
  const [streaming, setStreaming] = useState(false);
  const idCounter = useRef(0);
  const abortRef = useRef<AbortController | null>(null);

  // 离开聊天页就中止进行中的流，避免卸载后还在 setState
  useEffect(() => () => abortRef.current?.abort(), []);

  const reset = useCallback(() => {
    if (streaming) return;
    setMessages([SYSTEM_MESSAGE]);
    idCounter.current = 0;
  }, [streaming]);

  const send = useCallback(async (text: string) => {
    if (!text.trim() || streaming) return;

    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);

    idCounter.current += 1;
    const userMsg: DisplayMessage = {
      id: `u-${idCounter.current}`,
      role: 'user',
      content: text,
    };
    idCounter.current += 1;
    const assistantId = `a-${idCounter.current}`;
    const assistantMsg: DisplayMessage = {
      id: assistantId,
      role: 'assistant',
      content: '',
      thinking: '',
    };

    setMessages((prev) => [...prev, userMsg, assistantMsg]);
    setStreaming(true);
    const controller = new AbortController();
    abortRef.current = controller;

    try {
      const history: ChatMessage[] = [...messages, userMsg]
        .filter((m): m is DisplayMessage => m.role !== undefined)
        .map(({ role, content }) => ({ role, content }));

      for await (const delta of streamChat(history, controller.signal)) {
        setMessages((prev) =>
          prev.map((m) => {
            if (m.id !== assistantId) return m;
            if (delta.thinking) {
              return { ...m, thinking: (m.thinking ?? '') + delta.text };
            }
            return { ...m, content: m.content + delta.text };
          }),
        );
      }

      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    } catch (e) {
      if (controller.signal.aborted) return;
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      setMessages((prev) =>
        prev.map((m) =>
          m.id === assistantId
            ? { ...m, content: `（出错）${(e as Error).message}` }
            : m,
        ),
      );
    } finally {
      if (!controller.signal.aborted) setStreaming(false);
    }
  }, [messages, streaming]);

  const visibleMessages = messages.filter((m) => m.role !== 'system');
  const isEmpty = visibleMessages.length === 0;

  return { messages, visibleMessages, isEmpty, streaming, send, reset };
}
