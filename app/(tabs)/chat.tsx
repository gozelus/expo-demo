/**
 * AI 聊天 Tab
 *
 * 能力：流式打字 + 键盘跟随 + 出错可重发。
 * 模型：DashScope（通义千问） OpenAI 兼容模式，在 .env 配 key。
 *
 * 关键依赖：
 *   - lib/ai/dashscope.ts streamChat
 *   - hooks/useChat
 *
 * claude code 改这页时注意：
 *   - 不要换成 EventSource（RN 不支持）
 *   - 不要把 API key 用 EXPO_PUBLIC_ 之外的方式打进 bundle —— 它已经是 EXPO_PUBLIC_，
 *     这是 demo 边界；生产请改后端代理
 */
import { useState } from 'react';
import {
  FlatList,
  KeyboardAvoidingView,
  Platform,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { SpringPressable } from '@/components/ui/SpringPressable';
import { useChat, type DisplayMessage } from '@/hooks/useChat';

function Bubble({ msg }: { msg: DisplayMessage }) {
  if (msg.role === 'system') return null;
  const isUser = msg.role === 'user';
  return (
    <View
      className={`my-1 max-w-[80%] rounded-2xl px-4 py-2 ${
        isUser ? 'self-end bg-slate-900' : 'self-start bg-slate-200'
      }`}
    >
      <Text className={isUser ? 'text-white' : 'text-slate-900'}>
        {msg.content || '...'}
      </Text>
    </View>
  );
}

export default function ChatTab() {
  const { messages, streaming, send } = useChat();
  const [input, setInput] = useState('');

  const handleSend = () => {
    const text = input.trim();
    if (!text) return;
    setInput('');
    send(text);
  };

  const visible = messages.filter((m) => m.role !== 'system');

  return (
    <SafeAreaView className="flex-1 bg-white" edges={['top']}>
      <View className="border-b border-slate-100 px-4 py-2">
        <Text className="text-2xl font-bold text-slate-900">AI 聊天</Text>
        <Text className="text-sm text-slate-500">
          DashScope 通义千问 · {streaming ? '思考中...' : '流式吐字'}
        </Text>
      </View>

      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        className="flex-1"
      >
        <FlatList
          data={visible}
          keyExtractor={(m) => m.id}
          renderItem={({ item }) => <Bubble msg={item} />}
          contentContainerStyle={{ padding: 16 }}
        />
        <View className="flex-row items-center gap-2 border-t border-slate-100 p-3">
          <TextInput
            value={input}
            onChangeText={setInput}
            placeholder="说点什么..."
            className="flex-1 rounded-2xl bg-slate-100 px-4 py-3 text-base"
            multiline
            maxLength={500}
          />
          <SpringPressable
            onPress={handleSend}
            disabled={streaming || !input.trim()}
            className={`rounded-full px-5 py-3 ${
              streaming || !input.trim() ? 'bg-slate-300' : 'bg-slate-900'
            }`}
          >
            <Text className="font-medium text-white">发送</Text>
          </SpringPressable>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
