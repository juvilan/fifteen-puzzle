import type { Board } from '../types'
import { SIZE, createSolved, isSolved, blankIndex, neighbors, move } from './board'

// 결정적 PRNG (mulberry32). 시드를 주면 테스트에서 재현 가능.
export function mulberry32(seed: number): () => number {
  let a = seed >>> 0
  return function () {
    a |= 0
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

// 정렬 상태에서 무작위 합법 이동을 반복 적용해 섞는다.
// random-walk 방식이므로 결과 보드는 항상 풀이 가능.
// 직전 빈 칸 위치로 되돌아가는 이동은 피해 더 잘 섞이도록 한다.
export function shuffle(
  size: number = SIZE,
  steps: number = 1000,
  rng: () => number = Math.random,
): Board {
  let board = createSolved(size)
  let prevBlank = -1

  for (let i = 0; i < steps; i++) {
    const blank = blankIndex(board)
    const candidates = neighbors(blank, size).filter((idx) => idx !== prevBlank)
    const pick = candidates[Math.floor(rng() * candidates.length)]
    prevBlank = blank
    board = move(board, pick, size)
  }

  // 우연히 정렬 상태가 되면 한 번 더 섞는다.
  if (isSolved(board)) {
    return shuffle(size, steps + 1, rng)
  }
  return board
}
