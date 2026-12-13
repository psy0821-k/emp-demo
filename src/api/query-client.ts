import { QueryClient } from '@tanstack/react-query'
import { ApiError } from './api-error'

const MAX_RETRY_COUNT = 2

/** 클라이언트 오류(4xx)는 다시 시도해도 같은 결과라 재시도하지 않는다 */
function shouldRetry(failureCount: number, error: Error): boolean {
  const isClientError = error instanceof ApiError && error.status >= 400 && error.status < 500
  return !isClientError && failureCount < MAX_RETRY_COUNT
}

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: { retry: shouldRetry },
  },
})
