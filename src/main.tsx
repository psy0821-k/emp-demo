import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { App } from './app/app'
import { initLanguage } from './i18n/language'
import { initTheme } from './hooks/useTheme'
import { reloadOnStaleChunk } from './utils/reload-on-stale-chunk'
import 'pretendard/dist/web/variable/pretendardvariable-dynamic-subset.css'
import './styles/main.css'

const container = document.getElementById('root')
if (container === null) throw new Error('#root 요소가 없습니다.')

async function bootstrap(root: HTMLElement) {
  initTheme()
  initLanguage()
  reloadOnStaleChunk()
  // 개발 모드에서만 목 서버를 켠다. 배포 빌드에는 이 코드와 msw가 들어가지 않는다
  if (import.meta.env.DEV) {
    const { startMocks } = await import('./db/mocks/start-mocks')
    await startMocks()
  }
  createRoot(root).render(
    <StrictMode>
      <App />
    </StrictMode>,
  )
}

void bootstrap(container)
