import react from '@vitejs/plugin-react'
import { rm } from 'node:fs/promises'
import { resolve } from 'node:path'
import type { Plugin } from 'vite'
import { defineConfig } from 'vitest/config'

/** 개발용 목 서버 파일은 배포 결과에 넣지 않는다 */
function removeMockWorker(): Plugin {
  let outDir = ''
  return {
    name: 'remove-mock-worker',
    apply: 'build',
    configResolved(config) {
      outDir = resolve(config.root, config.build.outDir)
    },
    async closeBundle() {
      await rm(resolve(outDir, 'mockServiceWorker.js'), { force: true })
    },
  }
}

export default defineConfig({
  plugins: [react(), removeMockWorker()],
  // 실제 서버(server/)를 함께 쓸 때 /api 요청을 넘긴다. 목이 처리하는 요청은 여기까지 오지 않는다
  server: { proxy: { '/api': 'http://localhost:4000' } },
  // 단위 테스트: 화면 없이 도는 계산, 규칙 함수만 다룬다
  test: { environment: 'node', include: ['src/**/*.test.ts'] },
})
