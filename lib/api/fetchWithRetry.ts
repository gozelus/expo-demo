import { ApiError } from '@/lib/api/errors';

/**
 * 全仓库统一的网络请求策略：单次超时 + 失败重试 + 可取消。
 * 数值只在这里定义；DashScope（OpenAI SDK）也读这两个常量，别在别处另写。
 */
export const REQUEST_TIMEOUT_MS = 15_000;
export const MAX_RETRIES = 2;
const BACKOFF_BASE_MS = 500;

type Options = {
  /** 外部取消信号（如 React Query queryFn 的 signal）。取消后不再重试。 */
  signal?: AbortSignal;
};

const sleep = (ms: number, signal?: AbortSignal) =>
  new Promise<void>((resolve, reject) => {
    if (signal?.aborted) return reject(signal.reason);
    const timer = setTimeout(resolve, ms);
    signal?.addEventListener(
      'abort',
      () => {
        clearTimeout(timer);
        reject(signal.reason);
      },
      { once: true },
    );
  });

/** 网络错误、超时、429、5xx 值得重试；其余 4xx 重试没用。 */
const isRetryableStatus = (status: number) => status === 429 || status >= 500;

/**
 * 带超时和重试的 fetch。成功返回 Response（可能是 4xx，由调用方判断）；
 * 重试耗尽仍失败时：5xx/429 返回最后一次 Response，网络错误和超时抛 ApiError(0)。
 * 外部 signal 取消时原样抛出取消原因。
 */
export async function fetchWithRetry(
  url: string,
  init: RequestInit = {},
  { signal }: Options = {},
): Promise<Response> {
  for (let attempt = 0; ; attempt++) {
    const timeout = new AbortController();
    const timer = setTimeout(() => timeout.abort(), REQUEST_TIMEOUT_MS);
    const onAbort = () => timeout.abort();
    signal?.addEventListener('abort', onAbort, { once: true });

    try {
      if (signal?.aborted) throw signal.reason;
      const res = await fetch(url, { ...init, signal: timeout.signal });
      if (!isRetryableStatus(res.status) || attempt >= MAX_RETRIES) return res;
    } catch (e) {
      if (signal?.aborted) throw signal.reason;
      if (attempt >= MAX_RETRIES) {
        throw new ApiError(
          0,
          timeout.signal.aborted ? '请求超时' : `网络不可用：${(e as Error).message}`,
        );
      }
    } finally {
      clearTimeout(timer);
      signal?.removeEventListener('abort', onAbort);
    }

    await sleep(BACKOFF_BASE_MS * 2 ** attempt, signal);
  }
}
