/**
 * 网络 Tab
 *
 * 能力：React Query 演示 loading/error/success/refetching 四态 + SWR 缓存。
 *
 * 关键依赖：
 *   - @tanstack/react-query
 *   - lib/api/client.ts apiFetch
 *   - hooks/usePokemonList
 *
 * claude code 改这页时注意：
 *   - 不要把 fetch 散写在组件里，过 lib/api
 *   - queryKey 一律来自 lib/api/queryKeys
 */
import { FlashList } from '@shopify/flash-list';
import { Image as ExpoImage } from 'expo-image';
import { Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Skeleton } from '@/components/ui/Skeleton';
import { SpringPressable } from '@/components/ui/SpringPressable';
import { usePokemonList, type Pokemon } from '@/hooks/usePokemonList';

function Cell({ item }: { item: Pokemon }) {
  return (
    <SpringPressable className="m-2 flex-1 items-center rounded-2xl bg-white p-3 shadow-sm">
      <ExpoImage
        source={{ uri: item.image }}
        style={{ width: 80, height: 80 }}
        contentFit="contain"
        transition={200}
      />
      <Text className="mt-2 text-sm font-medium capitalize text-slate-800">
        {item.name}
      </Text>
      <Text className="text-xs text-slate-400">#{item.id}</Text>
    </SpringPressable>
  );
}

function SkeletonGrid() {
  return (
    <View className="flex-row flex-wrap">
      {Array.from({ length: 9 }).map((_, i) => (
        <View key={i} className="w-1/3 p-2">
          <Skeleton style={{ height: 130, borderRadius: 16 }} />
        </View>
      ))}
    </View>
  );
}

export default function NetworkTab() {
  const { data, isPending, isError, error, refetch, isRefetching } =
    usePokemonList();

  return (
    <SafeAreaView className="flex-1 bg-slate-50" edges={['top']}>
      <View className="px-4 py-2">
        <Text className="text-2xl font-bold text-slate-900">网络</Text>
        <Text className="text-sm text-slate-500">
          PokéAPI · React Query · {isRefetching ? '后台刷新中...' : 'SWR 缓存'}
        </Text>
      </View>

      {isPending ? (
        <SkeletonGrid />
      ) : isError ? (
        <View className="flex-1 items-center justify-center px-8">
          <Text className="text-center text-slate-700">
            加载失败：{error.message}
          </Text>
          <SpringPressable
            onPress={() => refetch()}
            className="mt-4 rounded-full bg-slate-900 px-6 py-3"
          >
            <Text className="font-medium text-white">重试</Text>
          </SpringPressable>
        </View>
      ) : (
        <FlashList
          data={data}
          keyExtractor={(item) => item.id}
          numColumns={3}
          renderItem={({ item }) => <Cell item={item} />}
          onRefresh={refetch}
          refreshing={isRefetching}
        />
      )}
    </SafeAreaView>
  );
}
