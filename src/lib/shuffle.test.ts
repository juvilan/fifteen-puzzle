import { describe, it, expect } from 'vitest'
import { shuffle, mulberry32 } from './shuffle'
import { isSolved, tileCount } from './board'
import { solve } from './solver'
import { move } from './board'

describe('shuffle', () => {
  it('섞은 보드는 정렬 상태가 아니다', () => {
    for (let seed = 1; seed <= 20; seed++) {
      const b = shuffle(4, 400, mulberry32(seed))
      expect(isSolved(b)).toBe(false)
    }
  })

  it('섞은 보드는 정확히 1개의 빈 칸과 1..15 타일을 모두 포함(유효한 순열)', () => {
    const b = shuffle(4, 400, mulberry32(7))
    const sorted = [...b].sort((x, y) => x - y)
    expect(sorted).toEqual(Array.from({ length: tileCount(4) }, (_, i) => i))
  })

  it('섞은 보드는 항상 풀이 가능(솔버로 풀린다)', () => {
    for (let seed = 1; seed <= 30; seed++) {
      const b = shuffle(4, 400, mulberry32(seed))
      const path = solve(b, 4)
      let cur = b
      for (const t of path) cur = move(cur, t, 4)
      expect(isSolved(cur)).toBe(true)
    }
  })

  it('같은 시드는 같은 결과(결정적)', () => {
    expect(shuffle(4, 400, mulberry32(42))).toEqual(shuffle(4, 400, mulberry32(42)))
  })
})
