import { ApiError } from '@/lib/api/errors';
import { fetchWithRetry } from '@/lib/api/fetchWithRetry';

export async function apiFetch<T>(
  url: string,
  init?: RequestInit,
  signal?: AbortSignal,
): Promise<T> {
  const res = await fetchWithRetry(url, init, { signal });
  if (!res.ok) {
    throw new ApiError(res.status, `请求失败：${res.status} ${res.statusText}`);
  }
  return res.json() as Promise<T>;
}
