import { describe, it, expect } from 'vitest'
import { solve } from './solver'
import { shuffle, mulberry32 } from './shuffle'
import { createSolved, isSolved, move } from './board'
import type { Board } from '../types'

// 솔버가 낸 경로를 게임과 동일한 엄격 move() 로 재생.
// 비인접 이동이면 move() 가 throw → 잘못된 스텝을 잡아낸다.
function replay(board: Board, path: number[], size: number): Board {
  let b = board
  for (const tileIndex of path) {
    b = move(b, tileIndex, size) // 비인접 시 throw
  }
  return b
}

describe('solve - 핵심 정확성', () => {
  it('이미 풀린 4x4 보드는 빈 경로', () => {
    expect(solve(createSolved(4), 4)).toEqual([])
  })

  it('한 수 전 보드는 경로 1', () => {
    const oneAway = move(createSolved(4), 14, 4) // 빈 칸 인접 타일 한 번 이동
    const path = solve(oneAway, 4)
    expect(path.length).toBe(1)
    expect(isSolved(replay(oneAway, path, 4))).toBe(true)
  })

  it('무작위 시드 200개 4x4 보드를 모두 풀고 모든 스텝이 합법', () => {
    let maxLen = 0
    for (let seed = 1; seed <= 200; seed++) {
      const board = shuffle(4, 400, mulberry32(seed))
      const path = solve(board, 4)
      const result = replay(board, path, 4) // 비인접 이동 있으면 여기서 throw
      expect(isSolved(result), `seed ${seed} 미해결`).toBe(true)
      maxLen = Math.max(maxLen, path.length)
    }
    expect(maxLen).toBeGreaterThan(0)
  })

  it('3x3 (8퍼즐) 무작위 시드 50개도 모두 해결', () => {
    for (let seed = 1; seed <= 50; seed++) {
      const board = shuffle(3, 200, mulberry32(seed))
      const path = solve(board, 3)
      expect(isSolved(replay(board, path, 3)), `3x3 seed ${seed} 미해결`).toBe(true)
    }
  })

  it('5x5 무작위 시드 20개도 모두 해결', () => {
    for (let seed = 1; seed <= 20; seed++) {
      const board = shuffle(5, 600, mulberry32(seed))
      const path = solve(board, 5)
      expect(isSolved(replay(board, path, 5)), `5x5 seed ${seed} 미해결`).toBe(true)
    }
  })
})
