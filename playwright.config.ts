import { defineConfig, devices } from '@playwright/test'

/** 개발 서버(5173)와 겹치지 않는 포트 */
const E2E_URL = 'http://localhost:5174'

/** 화면 흐름 테스트. 목 서버(MSW)를 쓰므로 백엔드 없이 돈다 */
export default defineConfig({
  testDir: './e2e',
  forbidOnly: Boolean(process.env['CI']),
  retries: process.env['CI'] ? 1 : 0,
  reporter: process.env['CI'] ? [['github'], ['html', { open: 'never' }]] : 'list',
  use: { baseURL: E2E_URL, locale: 'ko-KR', trace: 'retain-on-failure' },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
  webServer: {
    command: 'npm run dev -- --port 5174 --strictPort',
    url: E2E_URL,
    reuseExistingServer: false,
    // .env.local에서 실제 서버를 켜 두었어도 목 서버로 시험한다
    env: { VITE_ENABLE_MOCK: 'true', VITE_ENABLE_SERVER: 'false' },
  },
})
