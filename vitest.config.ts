import { defineConfig } from 'vitest/config'

// 라이브러리 테스트(.ts)는 JSX 가 없어 react 플러그인 불필요 →
// vite.config.ts 와 분리해 vite 버전 타입 충돌을 피한다.
export default defineConfig({
  test: {
    environment: 'node',
    include: ['src/**/*.test.ts'],
  },
})
