import { useCallback, useRef, useState } from 'react';

import { streamChat, type ChatMessage } from '@/lib/ai/dashscope';

export type DisplayMessage = ChatMessage & { id: string };

export function useChat() {
  const [messages, setMessages] = useState<DisplayMessage[]>([
    {
      id: 'system',
      role: 'system',
      content: '你是一个友好、简洁的中文 AI 助手。',
    },
  ]);
  const [streaming, setStreaming] = useState(false);
  const idCounter = useRef(0);

  const send = useCallback(async (text: string) => {
    if (!text.trim() || streaming) return;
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
    };

    setMessages((prev) => [...prev, userMsg, assistantMsg]);
    setStreaming(true);

    try {
      const history: ChatMessage[] = [...messages, userMsg].map(({ role, content }) => ({
        role,
        content,
      }));
      for await (const delta of streamChat(history)) {
        setMessages((prev) =>
          prev.map((m) =>
            m.id === assistantId ? { ...m, content: m.content + delta } : m,
          ),
        );
      }
    } catch (e) {
      setMessages((prev) =>
        prev.map((m) =>
          m.id === assistantId
            ? { ...m, content: `（出错）${(e as Error).message}` }
            : m,
        ),
      );
    } finally {
      setStreaming(false);
    }
  }, [messages, streaming]);

  return { messages, streaming, send };
}
