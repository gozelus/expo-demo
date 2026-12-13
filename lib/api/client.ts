import { ApiError } from '@/lib/api/errors';
import { fetchWithRetry } from '@/lib/api/fetchWithRetry';

export async function apiFetch<T>(
  url: string,
  { signal }: { signal?: AbortSignal } = {},
): Promise<T> {
  const res = await fetchWithRetry(url, {}, { signal });
  if (!res.ok) {
    throw new ApiError(res.status, `请求失败：${res.status} ${res.statusText}`);
  }
  return res.json() as Promise<T>;
}
