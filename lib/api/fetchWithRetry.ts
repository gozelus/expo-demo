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

/** 部分 RN 环境的 AbortSignal 没有 reason，统一兜底成 Error，调用方可放心读 .message。 */
const abortReason = (signal: AbortSignal) => signal.reason ?? new Error('请求已取消');

const sleep = (ms: number, signal?: AbortSignal) =>
  new Promise<void>((resolve, reject) => {
    if (signal?.aborted) return reject(abortReason(signal));
    const onAbort = () => {
      clearTimeout(timer);
      reject(abortReason(signal!));
    };
    const timer = setTimeout(() => {
      signal?.removeEventListener('abort', onAbort);
      resolve();
    }, ms);
    signal?.addEventListener('abort', onAbort, { once: true });
  });

/** 网络错误、超时、429、5xx 值得重试；其余 4xx 重试没用。 */
const isRetryableStatus = (status: number) => status === 429 || status >= 500;

/**
 * 带超时和重试的 fetch。成功返回 Response（可能是 4xx，由调用方判断）；
 * 重试耗尽仍失败时：5xx/429 返回最后一次 Response，网络错误和超时抛 ApiError(0)。
 * 外部 signal 取消时抛出取消原因。超时只覆盖到拿到响应头，读 body 不在其内。
 */
export async function fetchWithRetry(
  url: string,
  init: Omit<RequestInit, 'signal'> = {},
  { signal }: Options = {},
): Promise<Response> {
  for (let attempt = 0; ; attempt++) {
    const timeout = new AbortController();
    const timer = setTimeout(() => timeout.abort(), REQUEST_TIMEOUT_MS);
    const onAbort = () => timeout.abort();
    signal?.addEventListener('abort', onAbort, { once: true });

    try {
      if (signal?.aborted) throw abortReason(signal);
      const res = await fetch(url, { ...init, signal: timeout.signal });
      if (!isRetryableStatus(res.status) || attempt >= MAX_RETRIES) return res;
      // 这次响应要丢弃了，释放连接
      res.body?.cancel?.()?.catch(() => {});
    } catch (e) {
      if (signal?.aborted) throw abortReason(signal);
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
