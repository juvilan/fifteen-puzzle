import { describe, it, expect } from 'vitest'
import {
  createSolved,
  isSolved,
  blankIndex,
  neighbors,
  canMove,
  move,
  tileForDirection,
  toIndex,
} from './board'

describe('createSolved / isSolved', () => {
  it('4x4 정렬 보드는 [1..15, 0]', () => {
    expect(createSolved(4)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 0])
  })

  it('3x3 정렬 보드는 [1..8, 0]', () => {
    expect(createSolved(3)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 0])
  })

  it('정렬 보드는 isSolved=true', () => {
    expect(isSolved(createSolved(4))).toBe(true)
  })

  it('섞인 보드는 isSolved=false', () => {
    expect(isSolved([2, 1, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 0])).toBe(false)
  })
})

describe('blankIndex', () => {
  it('빈 칸(0)의 위치를 찾는다', () => {
    expect(blankIndex(createSolved(4))).toBe(15)
    expect(blankIndex([0, 1, 2, 3, 4, 5, 6, 7, 8])).toBe(0)
  })
})

describe('neighbors', () => {
  it('모서리 인덱스 0은 인접 2개', () => {
    expect(neighbors(0, 4).sort((a, b) => a - b)).toEqual([1, 4])
  })

  it('중앙 인덱스 5는 인접 4개', () => {
    expect(neighbors(5, 4).sort((a, b) => a - b)).toEqual([1, 4, 6, 9])
  })

  it('우하단 인덱스 15는 인접 2개', () => {
    expect(neighbors(15, 4).sort((a, b) => a - b)).toEqual([11, 14])
  })
})

describe('canMove / move', () => {
  it('빈 칸 인접 타일은 이동 가능', () => {
    const b = createSolved(4) // 빈 칸 15
    expect(canMove(b, 14, 4)).toBe(true) // 14는 인접
    expect(canMove(b, 11, 4)).toBe(true) // 11도 인접
    expect(canMove(b, 0, 4)).toBe(false) // 0은 비인접
  })

  it('이동은 빈 칸과 타일을 스왑하고 원본을 변경하지 않는다(불변)', () => {
    const b = createSolved(4)
    const next = move(b, 14, 4)
    expect(next[15]).toBe(15) // 타일이 빈 칸으로
    expect(next[14]).toBe(0) // 빈 칸이 타일 자리로
    expect(b[14]).toBe(15) // 원본 불변
    expect(b[15]).toBe(0)
  })

  it('비인접 타일 이동은 throw', () => {
    const b = createSolved(4)
    expect(() => move(b, 0, 4)).toThrow(/Illegal move/)
  })
})

describe('tileForDirection', () => {
  // 빈 칸을 중앙(index 5)에 둔 보드
  // 빈 칸을 index 5 에 둔 보드 (직접 구성)
  const b = [1, 2, 3, 4, 5, 0, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15]

  it('up = 빈 칸 아래 타일(index 9)을 위로', () => {
    expect(tileForDirection(b, 'up', 4)).toBe(toIndex(2, 1, 4)) // 9
  })
  it('down = 빈 칸 위 타일(index 1)을 아래로', () => {
    expect(tileForDirection(b, 'down', 4)).toBe(toIndex(0, 1, 4)) // 1
  })
  it('left = 빈 칸 오른쪽 타일(index 6)을 왼쪽으로', () => {
    expect(tileForDirection(b, 'left', 4)).toBe(toIndex(1, 2, 4)) // 6
  })
  it('right = 빈 칸 왼쪽 타일(index 4)을 오른쪽으로', () => {
    expect(tileForDirection(b, 'right', 4)).toBe(toIndex(1, 0, 4)) // 4
  })

  it('경계에서는 null', () => {
    const corner = createSolved(4) // 빈 칸 15 (우하단)
    expect(tileForDirection(corner, 'up', 4)).toBe(null) // 아래에 타일 없음
    expect(tileForDirection(corner, 'left', 4)).toBe(null) // 오른쪽에 타일 없음
  })
})
