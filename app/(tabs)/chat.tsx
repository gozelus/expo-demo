/**
 * AI 聊天 Tab — 通义千问 chatbot
 *
 * 能力：
 *   - 品牌头部（"通义千问"）+ 右上重置对话按钮
 *   - 空态欢迎页 + 4 个可点击 suggested prompts
 *   - 流式吐字（streamChat）+ 键盘跟随 + 出错可重发
 *
 * 关键依赖：
 *   - lib/ai/dashscope.ts streamChat（OpenAI 兼容模式 → DashScope）
 *   - hooks/useChat 状态机
 *
 * claude code 改这页时注意：
 *   - 不要换成 EventSource（RN 不支持）
 *   - 不要把 API key 用 EXPO_PUBLIC_ 之外的方式打进 bundle —— 它已是 EXPO_PUBLIC_，
 *     这是 demo 边界；生产请改后端代理
 *   - 入场动画用 Moti，不要手写 useSharedValue
 */
import { MotiView } from 'moti';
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

const SUGGESTED_PROMPTS = [
  { emoji: '📝', text: '帮我写一封简短的请假邮件' },
  { emoji: '🌐', text: '翻译这段话成英文' },
  { emoji: '🍳', text: '推荐 3 道适合周末做的家常菜' },
  { emoji: '💡', text: '解释一下 React 的 hooks 是什么' },
];

function Bubble({ msg, index }: { msg: DisplayMessage; index: number }) {
  const isUser = msg.role === 'user';
  const hasThinking = !isUser && !!msg.thinking?.trim();
  const isThinkingOnly = hasThinking && !msg.content;

  return (
    <MotiView
      from={{ opacity: 0, translateY: 8 }}
      animate={{ opacity: 1, translateY: 0 }}
      transition={{ type: 'timing', duration: 220, delay: index === 0 ? 0 : 40 }}
      className={`my-1 max-w-[85%] rounded-2xl px-4 py-2 ${
        isUser ? 'self-end bg-slate-900' : 'self-start bg-slate-100'
      }`}
    >
      {hasThinking && (
        <View className="mb-1.5 border-l-2 border-slate-300 pl-2">
          <Text className="text-xs italic text-slate-500">
            💭 {msg.thinking?.trim()}
          </Text>
        </View>
      )}
      {!isThinkingOnly && (
        <Text className={isUser ? 'text-white' : 'text-slate-900'}>
          {msg.content || (hasThinking ? '' : '...')}
        </Text>
      )}
    </MotiView>
  );
}

function WelcomeState({ onPick }: { onPick: (text: string) => void }) {
  return (
    <View className="flex-1 items-center justify-center px-6">
      <MotiView
        from={{ opacity: 0, translateY: 12 }}
        animate={{ opacity: 1, translateY: 0 }}
        transition={{ type: 'timing', duration: 400 }}
        className="items-center"
      >
        <View className="h-16 w-16 items-center justify-center rounded-2xl bg-purple-100">
          <Text className="text-3xl">🤖</Text>
        </View>
        <Text className="mt-4 text-2xl font-bold text-slate-900">通义千问</Text>
        <Text className="mt-1 text-sm text-slate-500">
          你好，我能帮你写作、翻译、解答问题、出主意。
        </Text>
      </MotiView>

      <View className="mt-8 w-full">
        <Text className="mb-3 text-xs font-medium uppercase tracking-wide text-slate-400">
          试试这些
        </Text>
        <View className="gap-2">
          {SUGGESTED_PROMPTS.map((p, i) => (
            <MotiView
              key={p.text}
              from={{ opacity: 0, translateY: 16 }}
              animate={{ opacity: 1, translateY: 0 }}
              transition={{ type: 'timing', duration: 260, delay: 200 + i * 60 }}
            >
              <SpringPressable
                onPress={() => onPick(p.text)}
                className="flex-row items-center gap-3 rounded-2xl border border-slate-200 bg-white px-4 py-3"
              >
                <Text className="text-xl">{p.emoji}</Text>
                <Text className="flex-1 text-sm text-slate-700">{p.text}</Text>
              </SpringPressable>
            </MotiView>
          ))}
        </View>
      </View>
    </View>
  );
}

export default function ChatTab() {
  const { visibleMessages, isEmpty, streaming, send, reset } = useChat();
  const [input, setInput] = useState('');

  const handleSend = (text?: string) => {
    const final = (text ?? input).trim();
    if (!final) return;
    setInput('');
    send(final);
  };

  return (
    <SafeAreaView className="flex-1 bg-white" edges={['top']}>
      <View className="flex-row items-center justify-between border-b border-slate-100 px-4 py-3">
        <View className="flex-row items-center gap-2">
          <View className="h-8 w-8 items-center justify-center rounded-lg bg-purple-100">
            <Text>🤖</Text>
          </View>
          <View>
            <Text className="text-base font-bold text-slate-900">通义千问</Text>
            <Text className="text-xs text-slate-500">
              {streaming ? '思考中...' : '在线 · 流式吐字'}
            </Text>
          </View>
        </View>
        {!isEmpty && (
          <SpringPressable
            onPress={reset}
            disabled={streaming}
            className={`rounded-full px-3 py-1.5 ${
              streaming ? 'bg-slate-100' : 'bg-slate-100'
            }`}
          >
            <Text className="text-xs text-slate-600">新对话</Text>
          </SpringPressable>
        )}
      </View>

      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        className="flex-1"
      >
        {isEmpty ? (
          <WelcomeState onPick={(text) => handleSend(text)} />
        ) : (
          <FlatList
            data={visibleMessages}
            keyExtractor={(m) => m.id}
            renderItem={({ item, index }) => <Bubble msg={item} index={index} />}
            contentContainerStyle={{ padding: 16 }}
          />
        )}

        <View className="flex-row items-end gap-2 border-t border-slate-100 p-3">
          <TextInput
            value={input}
            onChangeText={setInput}
            placeholder="问点什么..."
            className="max-h-32 flex-1 rounded-2xl bg-slate-100 px-4 py-3 text-base"
            multiline
            maxLength={500}
          />
          <SpringPressable
            onPress={() => handleSend()}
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
