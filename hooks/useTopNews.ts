import { useQuery } from '@tanstack/react-query';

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

export function useTopNews(limit = 30) {
  return useQuery({
    queryKey: queryKeys.news.topStories(limit),
    queryFn: async () => {
      const ids = await apiFetch<number[]>(`${HN_API}/topstories.json`);
      const top = ids.slice(0, limit);
      const items = await Promise.all(
        top.map((id) => apiFetch<NewsItem>(`${HN_API}/item/${id}.json`)),
      );
      return items.filter((it): it is NewsItem => it !== null);
    },
  });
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
