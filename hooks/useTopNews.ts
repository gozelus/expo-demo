import { useInfiniteQuery, useQuery } from '@tanstack/react-query';

import { apiFetch } from '@/lib/api/client';
import { queryKeys } from '@/lib/api/queryKeys';

export type NewsItem = {
  id: number;
  title: string;
  url?: string;
  by: string;
  time: number;
  score: number;
  descendants?: number;
};

const HN_API = 'https://hacker-news.firebaseio.com/v0';
const PAGE_SIZE = 20;

/**
 * 拉 HN top stories 的 id 列表。500 条左右，缓存 5 分钟避免重复拉。
 */
function useTopStoryIds() {
  return useQuery({
    queryKey: queryKeys.news.topIds(),
    queryFn: ({ signal }) =>
      apiFetch<number[]>(`${HN_API}/topstories.json`, { signal }),
    staleTime: 1000 * 60 * 5,
  });
}

/**
 * 分页：每页 20 条 item，pageParam 是起始 index。
 * 通过 enabled 等 id 列表先到位再 fire。
 */
export function useTopNewsInfinite() {
  const { data: ids, isError: idsError, error: idsErr, refetch: refetchIds } = useTopStoryIds();

  const pages = useInfiniteQuery({
    queryKey: queryKeys.news.pages(),
    enabled: !!ids,
    initialPageParam: 0,
    queryFn: async ({ pageParam, signal }) => {
      if (!ids) return [] as NewsItem[];
      const slice = ids.slice(pageParam, pageParam + PAGE_SIZE);
      const items = await Promise.all(
        slice.map((id) => apiFetch<NewsItem>(`${HN_API}/item/${id}.json`, { signal })),
      );
      return items.filter((it): it is NewsItem => it !== null);
    },
    getNextPageParam: (_lastPage, allPages, lastPageParam) => {
      const total = ids?.length ?? 0;
      const nextStart = (lastPageParam as number) + PAGE_SIZE;
      return nextStart < total ? nextStart : undefined;
    },
  });

  // id 列表拿不到时分页 query 一直是 pending，把这个错误暴露出来，页面才能显示错误态和重试
  if (idsError && !ids) {
    return { ...pages, isError: true as const, error: idsErr, refetch: refetchIds };
  }
  return pages;
}

export function formatRelativeTime(unixSec: number): string {
  const diff = Date.now() / 1000 - unixSec;
  if (diff < 60) return '刚刚';
  if (diff < 3600) return `${Math.floor(diff / 60)} 分钟前`;
  if (diff < 86400) return `${Math.floor(diff / 3600)} 小时前`;
  return `${Math.floor(diff / 86400)} 天前`;
}

export function domainOf(url?: string): string {
  if (!url) return 'news.ycombinator.com';
  try {
    return new URL(url).hostname.replace(/^www\./, '');
  } catch {
    return 'unknown';
  }
}
