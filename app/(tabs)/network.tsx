/**
 * 网络 Tab
 *
 * 能力：演示真实网络加载体验：
 *   - 明显的 loading 文案 + ActivityIndicator
 *   - 数据到达后每条 cell stagger fade + slide-up（Moti，UI 线程动画）
 *   - 滚到底自动加载下一页（useInfiniteQuery，每页 20 条）
 *   - 顶部下拉刷新 / 错误重试
 *
 * 数据源：Hacker News public API（免 key、CORS 友好）
 *   - GET /v0/topstories.json → ids（缓存 5 分钟）
 *   - 分页并行 GET /v0/item/{id}.json
 * 想换中文新闻源时改 hooks/useTopNews.ts 即可。
 *
 * claude code 改这页时注意：
 *   - 入场动画用 Moti 的 from/animate + delay，不要手写 useSharedValue
 *   - 列表底部要留出 tabbar 高度（contentContainerStyle 的 paddingBottom）
 */
import { FlashList } from '@shopify/flash-list';
import * as Linking from 'expo-linking';
import { MotiView } from 'moti';
import { useMemo } from 'react';
import { ActivityIndicator, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { SpringPressable } from '@/components/ui/SpringPressable';
import {
  useTopNewsInfinite,
  type NewsItem,
  formatRelativeTime,
  domainOf,
} from '@/hooks/useTopNews';

// 避开 iOS Liquid Glass native tabbar：约 49pt + home indicator 34pt + 一点呼吸
const BOTTOM_TABBAR_INSET = 100;

function Cell({ item, index }: { item: NewsItem; index: number }) {
  const open = () => {
    const target = item.url ?? `https://news.ycombinator.com/item?id=${item.id}`;
    Linking.openURL(target).catch(() => {});
  };

  // 只在前 30 条做 stagger；后续翻页的入场用更短 delay（避免滚动时等动画）
  const delay = index < 30 ? Math.min(index * 30, 600) : 0;

  return (
    <MotiView
      from={{ opacity: 0, translateY: 24 }}
      animate={{ opacity: 1, translateY: 0 }}
      transition={{ type: 'timing', duration: 350, delay }}
    >
      <SpringPressable
        onPress={open}
        className="mx-4 my-1.5 rounded-2xl bg-white p-4 shadow-sm"
      >
        <View className="flex-row items-start gap-3">
          <View className="h-8 w-8 items-center justify-center rounded-full bg-orange-100">
            <Text className="text-xs font-bold text-orange-600">{index + 1}</Text>
          </View>
          <View className="flex-1">
            <Text className="text-base font-semibold text-slate-900" numberOfLines={2}>
              {item.title}
            </Text>
            <View className="mt-1.5 flex-row items-center gap-2">
              <Text className="text-xs text-slate-500">{domainOf(item.url)}</Text>
              <Text className="text-xs text-slate-300">·</Text>
              <Text className="text-xs text-slate-500">▲ {item.score}</Text>
              <Text className="text-xs text-slate-300">·</Text>
              <Text className="text-xs text-slate-500">
                💬 {item.descendants ?? 0}
              </Text>
              <Text className="text-xs text-slate-300">·</Text>
              <Text className="text-xs text-slate-500">
                {formatRelativeTime(item.time)}
              </Text>
            </View>
          </View>
        </View>
      </SpringPressable>
    </MotiView>
  );
}

function Loading() {
  return (
    <View className="flex-1 items-center justify-center px-8">
      <MotiView
        from={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ type: 'timing', duration: 300 }}
        className="items-center"
      >
        <ActivityIndicator size="large" color="#0f172a" />
        <Text className="mt-4 text-base font-medium text-slate-700">
          正在拉取热门新闻...
        </Text>
        <Text className="mt-1 text-xs text-slate-400">
          Hacker News · 来自远端 API
        </Text>
      </MotiView>
    </View>
  );
}

function LoadingMore() {
  return (
    <View
      className="items-center py-4"
      style={{ paddingBottom: BOTTOM_TABBAR_INSET }}
    >
      <ActivityIndicator size="small" color="#64748b" />
      <Text className="mt-2 text-xs text-slate-500">加载更多...</Text>
    </View>
  );
}

function EndOfList() {
  return (
    <View className="items-center py-4" style={{ paddingBottom: BOTTOM_TABBAR_INSET }}>
      <Text className="text-xs text-slate-400">— 没有更多新闻了 —</Text>
    </View>
  );
}

function ErrorView({ message, onRetry }: { message: string; onRetry: () => void }) {
  return (
    <View className="flex-1 items-center justify-center px-8">
      <Text className="text-center text-slate-700">加载失败：{message}</Text>
      <SpringPressable
        onPress={onRetry}
        className="mt-4 rounded-full bg-slate-900 px-6 py-3"
      >
        <Text className="font-medium text-white">重试</Text>
      </SpringPressable>
    </View>
  );
}

export default function NetworkTab() {
  const {
    data,
    isPending,
    isError,
    error,
    refetch,
    isRefetching,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
  } = useTopNewsInfinite();

  const items: NewsItem[] = useMemo(
    () => data?.pages.flat() ?? [],
    [data],
  );

  return (
    <SafeAreaView className="flex-1 bg-slate-50" edges={['top']}>
      <View className="px-4 py-2">
        <Text className="text-2xl font-bold text-slate-900">网络</Text>
        <Text className="text-sm text-slate-500">
          Hacker News · {items.length ? `${items.length} 条 · ` : ''}
          {isRefetching ? '后台刷新中...' : '滑到底加载更多'}
        </Text>
      </View>

      {isPending || items.length === 0 ? (
        isError ? (
          <ErrorView message={error.message} onRetry={() => refetch()} />
        ) : (
          <Loading />
        )
      ) : (
        <FlashList
          data={items}
          keyExtractor={(item) => String(item.id)}
          renderItem={({ item, index }) => <Cell item={item} index={index} />}
          onRefresh={refetch}
          refreshing={isRefetching}
          onEndReached={() => {
            if (hasNextPage && !isFetchingNextPage) fetchNextPage();
          }}
          onEndReachedThreshold={0.5}
          ListFooterComponent={
            isFetchingNextPage ? (
              <LoadingMore />
            ) : !hasNextPage ? (
              <EndOfList />
            ) : (
              <View style={{ paddingBottom: BOTTOM_TABBAR_INSET }} />
            )
          }
        />
      )}
    </SafeAreaView>
  );
}
