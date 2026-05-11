/**
 * 联系人详情页
 *
 * 招牌动画：从列表 cell 的头像 → 详情页大头像，
 * 用 Reanimated 4 sharedTransitionTag 实现共享元素过场。
 *
 * claude code 改这页时注意：
 *   - sharedTransitionTag 必须两端字符串完全一致：`avatar-${id}`
 */
import { useLocalSearchParams, useRouter } from 'expo-router';
import React from 'react';
import { Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Animated from 'react-native-reanimated';

import { SpringPressable } from '@/components/ui/SpringPressable';

export default function ContactDetail() {
  const { id, name } = useLocalSearchParams<{ id: string; name?: string }>();
  const router = useRouter();

  return (
    <SafeAreaView className="flex-1 bg-white" edges={['top']}>
      <View className="items-center pt-8">
        {/* sharedTransitionTag is experimental in Reanimated 4 – cast via any to bypass missing prop type */}
        {(() => {
          const AVView = Animated.View as React.ComponentType<React.ComponentProps<typeof Animated.View> & { sharedTransitionTag?: string }>;
          return (
            <AVView
              sharedTransitionTag={`avatar-${id}`}
              className="h-32 w-32 items-center justify-center rounded-full bg-slate-200"
            >
              <Text className="text-4xl font-bold text-slate-700">
                {name?.slice(0, 1) ?? '?'}
              </Text>
            </AVView>
          );
        })()}
        <Text className="mt-4 text-2xl font-bold text-slate-900">
          {name ?? '未知联系人'}
        </Text>
        <Text className="mt-1 text-xs text-slate-400">ID: {id}</Text>
      </View>
      <View className="mt-8 flex-1 items-center">
        <Text className="text-sm text-slate-500">
          （详情字段可在此扩展：电话、邮箱、生日等）
        </Text>
      </View>
      <View className="px-8 pb-8">
        <SpringPressable
          onPress={() => router.back()}
          className="items-center rounded-full bg-slate-900 py-3"
        >
          <Text className="font-medium text-white">返回</Text>
        </SpringPressable>
      </View>
    </SafeAreaView>
  );
}
