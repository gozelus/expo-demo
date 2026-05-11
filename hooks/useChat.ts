import { useCallback, useRef, useState } from 'react';

import { streamChat, type ChatMessage } from '@/lib/ai/dashscope';

export type DisplayMessage = ChatMessage & { id: string };

const SYSTEM_MESSAGE: DisplayMessage = {
  id: 'system',
  role: 'system',
  content: '你是通义千问，一个由阿里云开发的中文 AI 助手。回答尽量简洁、有用，必要时分点说明。',
};

export function useChat() {
  const [messages, setMessages] = useState<DisplayMessage[]>([SYSTEM_MESSAGE]);
  const [streaming, setStreaming] = useState(false);
  const idCounter = useRef(0);

  const reset = useCallback(() => {
    if (streaming) return;
    setMessages([SYSTEM_MESSAGE]);
    idCounter.current = 0;
  }, [streaming]);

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

  const visibleMessages = messages.filter((m) => m.role !== 'system');
  const isEmpty = visibleMessages.length === 0;

  return { messages, visibleMessages, isEmpty, streaming, send, reset };
}
