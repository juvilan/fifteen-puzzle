import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// GitHub Pages 배포 시 리포 이름 경로 기준. 로컬 dev 에는 영향 없음.
export default defineConfig({
  base: '/fifteen-puzzle/',
  plugins: [react()],
})
