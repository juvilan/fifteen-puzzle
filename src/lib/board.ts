import type { Board, Direction } from '../types'

// 기본 격자 크기 (4x4 = 15 퍼즐). board/solver 는 N 일반화로 작성.
export const SIZE = 4

export function tileCount(size: number = SIZE): number {
  return size * size
}

// 정렬된(클리어) 보드 생성: [1, 2, ..., N*N-1, 0]
export function createSolved(size: number = SIZE): Board {
  const n = tileCount(size)
  const board = Array.from({ length: n }, (_, i) => (i + 1) % n)
  return board
}

export function isSolved(board: Board): boolean {
  const solved = createSolved(Math.round(Math.sqrt(board.length)))
  return board.every((v, i) => v === solved[i])
}

export function blankIndex(board: Board): number {
  return board.indexOf(0)
}

// (row, col) <-> index 변환
export function toRowCol(index: number, size: number = SIZE): [number, number] {
  return [Math.floor(index / size), index % size]
}

export function toIndex(row: number, col: number, size: number = SIZE): number {
  return row * size + col
}

// 빈 칸과 인접(상하좌우)한 타일 인덱스 목록
export function neighbors(index: number, size: number = SIZE): number[] {
  const [row, col] = toRowCol(index, size)
  const result: number[] = []
  if (row > 0) result.push(toIndex(row - 1, col, size))
  if (row < size - 1) result.push(toIndex(row + 1, col, size))
  if (col > 0) result.push(toIndex(row, col - 1, size))
  if (col < size - 1) result.push(toIndex(row, col + 1, size))
  return result
}

// 빈 칸과 해당 타일이 인접해 있는지
export function canMove(board: Board, tileIndex: number, size: number = SIZE): boolean {
  return neighbors(blankIndex(board), size).includes(tileIndex)
}

// 타일을 빈 칸으로 이동(스왑). 불변 — 새 배열 반환.
// 비인접 이동은 잘못된 상태이므로 throw (솔버 검증의 핵심 가드).
export function move(board: Board, tileIndex: number, size: number = SIZE): Board {
  if (!canMove(board, tileIndex, size)) {
    throw new Error(
      `Illegal move: tile at ${tileIndex} is not adjacent to blank at ${blankIndex(board)}`,
    )
  }
  const next = board.slice()
  const blank = blankIndex(board)
  next[blank] = board[tileIndex]
  next[tileIndex] = 0
  return next
}

// 방향키 조작: 빈 칸을 기준으로 어느 타일을 밀지 결정.
// 'up' = 빈 칸 아래 타일을 위로 → 이동할 타일 인덱스 = blank + size
// 이동 불가(경계)면 null 반환.
export function tileForDirection(
  board: Board,
  dir: Direction,
  size: number = SIZE,
): number | null {
  const blank = blankIndex(board)
  const [row, col] = toRowCol(blank, size)
  switch (dir) {
    case 'up':
      return row < size - 1 ? toIndex(row + 1, col, size) : null
    case 'down':
      return row > 0 ? toIndex(row - 1, col, size) : null
    case 'left':
      return col < size - 1 ? toIndex(row, col + 1, size) : null
    case 'right':
      return col > 0 ? toIndex(row, col - 1, size) : null
  }
}
