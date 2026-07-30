// 이미지 모드 기본 샘플 이미지(바이너리 에셋 불필요한 SVG 데이터 URI).
// 정사각 그라데이션 + 도형으로 조각 위치를 알아보기 쉽게 구성.
const svg = `
<svg xmlns="http://www.w3.org/2000/svg" width="480" height="480" viewBox="0 0 480 480">
  <defs>
    <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#6366f1"/>
      <stop offset="0.5" stop-color="#ec4899"/>
      <stop offset="1" stop-color="#f59e0b"/>
    </linearGradient>
  </defs>
  <rect width="480" height="480" fill="url(#g)"/>
  <circle cx="120" cy="120" r="70" fill="#ffffff" opacity="0.35"/>
  <circle cx="360" cy="360" r="90" fill="#ffffff" opacity="0.25"/>
  <rect x="280" y="60" width="140" height="140" rx="20" fill="#22d3ee" opacity="0.6"/>
  <rect x="60" y="300" width="120" height="120" rx="60" fill="#a3e635" opacity="0.6"/>
  <path d="M240 80 L300 200 L180 200 Z" fill="#ffffff" opacity="0.5"/>
</svg>`

export const SAMPLE_IMAGE = `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`
