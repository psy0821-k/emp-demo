import { CHUNK_RELOAD_STORAGE_KEY } from '../configs/storage-keys'

/** 이 시간 안에 다시 실패하면 파일이 정말 없는 것이므로 새로고침하지 않고 오류 화면을 보인다 */
const RELOAD_GAP_MS = 10_000

export function shouldReload(lastReloadedAt: string | null, now: number): boolean {
  return lastReloadedAt === null || now - Number(lastReloadedAt) > RELOAD_GAP_MS
}

/** 새로 배포한 뒤 열려 있던 탭은 예전 화면 파일을 찾지 못한다. 새로고침해 새 파일을 받는다 */
export function reloadOnStaleChunk() {
  window.addEventListener('vite:preloadError', () => {
    const now = Date.now()
    if (!shouldReload(window.sessionStorage.getItem(CHUNK_RELOAD_STORAGE_KEY), now)) return
    window.sessionStorage.setItem(CHUNK_RELOAD_STORAGE_KEY, String(now))
    window.location.reload()
  })
}
