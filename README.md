# 15 퍼즐 (Fifteen Puzzle)

고전 4×4 슬라이딩 퍼즐 게임. 1~15 숫자 타일을 빈 칸으로 밀어 순서대로 맞춘다.
숫자 모드와 사진을 조각내 맞추는 **이미지 모드**를 지원한다.

## 기능

- **숫자 / 이미지 모드** — 이미지 모드는 기본 샘플 또는 직접 업로드한 사진 사용
- **이동 횟수 + 타이머** — 첫 이동 시 시작, 클리어 시 정지, 새 게임 시 리셋
- **최고 기록 저장** — 모드별 최소 이동수·최단 시간 (localStorage). 단, **힌트/자동 풀기를
  사용한 판은 기록에서 제외**
- **마우스 클릭 + 키보드 방향키(↑↓←→)** 조작
- **힌트** — 다음 한 수 강조 / **자동 풀기** — 전체 해답 애니메이션 재생

## 기술 스택

- Vite + React + TypeScript, 순수 CSS (외부 런타임 의존성: React/ReactDOM)
- 솔버: 외곽 행/열을 줄여 3×3 으로 축소 후 BFS 로 마무리(전략적/휴먼 메서드, 즉시 종료)
- 섞기: 무작위 합법 이동(random-walk)으로 항상 풀이 가능한 보드 보장

## 개발

```bash
npm install
npm run dev      # 개발 서버
npm test         # 단위 테스트 (Vitest) — board/shuffle/solver/storage
npm run build    # 타입 체크 + 프로덕션 빌드
npm run deploy   # GitHub Pages 배포 (gh-pages)
```

## 구조

```
src/
├── lib/        # board(보드 모델), shuffle(섞기), solver(솔버), storage(기록), sampleImage
├── hooks/      # useGame(상태), useTimer(타이머), useKeyboard(방향키)
├── components/ # Board, Tile, Controls, Stats
└── App.tsx     # 조립 + 자동 풀기 재생 + 기록 저장
```

## 테스트

핵심은 솔버 정확성: 무작위 시드 200개(4×4) + 3×3/5×5 보드를 모두 풀고, 게임과 동일한
엄격 `move()` 로 재생해 **모든 스텝이 합법 이동이며 최종 클리어**임을 검증한다.
