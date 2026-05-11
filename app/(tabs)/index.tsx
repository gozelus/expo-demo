/**
 * Home / 性能展示页
 *
 * 目的：用 1 万条 FlashList + 实时 fps 仪表，直观证明 Expo + Reanimated 4 + FlashList 的 60fps 能力。
 *
 * 关键依赖：
 *   - @shopify/flash-list  万级列表
 *   - components/ui/FpsMeter  右上 fps 仪表（仅 __DEV__）
 *   - components/ui/SpringPressable  cell 按压 spring 反馈
 *   - assets/mock-feed.json  10000 条假数据（npm run seed 生成）
 *
 * claude code 改这页时注意：
 *   - 不要把列表数据放进 useState 触发重渲，data 直接 import json
 *   - cell 内部禁用 inline 函数和 inline style，会撕掉 FlashList 的回收优化
 */
import { FlashList } from '@shopify/flash-list';
import { Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { FpsMeter } from '@/components/ui/FpsMeter';
import { SpringPressable } from '@/components/ui/SpringPressable';
import mockFeed from '@/assets/mock-feed.json';

type Item = { id: string; title: string; subtitle: string; color: string };

const data = mockFeed as Item[];

function FeedCell({ item }: { item: Item }) {
  return (
    <SpringPressable className="mx-4 my-1.5">
      <View
        className="rounded-xl p-4"
        style={{ backgroundColor: item.color }}
      >
        <Text className="text-base font-semibold text-slate-900">
          {item.title}
        </Text>
        <Text className="mt-1 text-sm text-slate-700">{item.subtitle}</Text>
      </View>
    </SpringPressable>
  );
}

export default function HomeTab() {
  return (
    <SafeAreaView className="flex-1 bg-slate-50" edges={['top']}>
      <View className="px-4 pb-3 pt-2">
        <Text className="text-2xl font-bold text-slate-900">性能展示</Text>
        <Text className="text-sm text-slate-500">
          1 万条 FlashList · 看右上 fps · 按住卡片有 spring 反馈
        </Text>
      </View>
      <FlashList
        data={data}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => <FeedCell item={item} />}
        ListFooterComponent={<View style={{ height: 100 }} />}
      />
      <FpsMeter />
    </SafeAreaView>
  );
}
