import type { Board } from '../types'
import {
  SIZE,
  createSolved,
  isSolved,
  blankIndex,
  neighbors,
  move,
  toRowCol,
  toIndex,
} from './board'

// 전략적 솔버.
//  - 외곽 행/열을 위→아래, 왼→오 순으로 줄여 남은 영역을 3x3 으로 축소
//  - 각 타일 배치는 소규모 BFS 로 수행(상태 = 추적 타일 위치 + 빈 칸, 잠긴 칸은 벽)
//    · 행/열의 마지막 두 칸은 두 타일을 '동시에' 배치 → 회전 데드락을 BFS 가 자동 처리
//  - 마지막 3x3 은 BFS(8-퍼즐, 상태공간 <= 181440)로 즉시 해결
// 결과: move(board, tileIndex) 에 순서대로 넘길 tileIndex 배열.

const MAX_STEPS = 100000

function solvedValueAt(index: number, size: number): number {
  return (index + 1) % (size * size)
}

type Target = { value: number; target: number }

class Solver {
  private board: Board
  private readonly size: number
  private readonly path: number[] = []
  private readonly locked: boolean[]

  constructor(board: Board, size: number) {
    this.board = board.slice()
    this.size = size
    this.locked = new Array(board.length).fill(false)
  }

  private apply(tileIndex: number): void {
    this.board = move(this.board, tileIndex, this.size)
    this.path.push(tileIndex)
    if (this.path.length > MAX_STEPS) throw new Error('Solver exceeded MAX_STEPS')
  }

  // 주어진 타일들을 각자의 target 으로 동시에 배치(BFS). 잠긴 칸은 벽.
  // 추적하지 않는 타일은 자유롭게 밀려도 무방('don't care').
  private placeTiles(targets: Target[]): void {
    const s = this.size
    const goals = targets.map((t) => t.target)
    const startPos = targets.map((t) => this.board.indexOf(t.value))
    const startBlank = blankIndex(this.board)

    const isGoal = (pos: number[]) => pos.every((p, i) => p === goals[i])
    if (isGoal(startPos)) return

    const key = (pos: number[], blank: number) => `${pos.join(',')}|${blank}`
    const startKey = key(startPos, startBlank)
    const prev = new Map<string, { pkey: string; move: number }>()
    const seen = new Set<string>([startKey])
    const queue: { pos: number[]; blank: number }[] = [{ pos: startPos, blank: startBlank }]
    let head = 0
    let goalState: { pos: number[]; blank: number } | null = null

    while (head < queue.length) {
      const { pos, blank } = queue[head++]
      if (isGoal(pos)) {
        goalState = { pos, blank }
        break
      }
      for (const nb of neighbors(blank, s)) {
        if (this.locked[nb]) continue
        // 빈 칸이 nb 로 이동 → nb 에 있던 (추적) 타일이 옛 빈 칸 자리로
        const np = pos.map((p) => (p === nb ? blank : p))
        const nk = key(np, nb)
        if (seen.has(nk)) continue
        seen.add(nk)
        prev.set(nk, { pkey: key(pos, blank), move: nb })
        queue.push({ pos: np, blank: nb })
      }
    }

    if (!goalState) throw new Error('placeTiles: targets unreachable')

    const seq: number[] = []
    let k = key(goalState.pos, goalState.blank)
    while (k !== startKey) {
      const p = prev.get(k)!
      seq.push(p.move)
      k = p.pkey
    }
    seq.reverse()
    for (const m of seq) this.apply(m)
  }

  private solveTopRow(top: number, left: number): void {
    const s = this.size
    for (let col = left; col <= s - 3; col++) {
      const target = toIndex(top, col, s)
      this.placeTiles([{ value: solvedValueAt(target, s), target }])
      this.locked[target] = true
    }
    // 마지막 두 칸은 동시에 배치
    const t1 = toIndex(top, s - 2, s)
    const t2 = toIndex(top, s - 1, s)
    this.placeTiles([
      { value: solvedValueAt(t1, s), target: t1 },
      { value: solvedValueAt(t2, s), target: t2 },
    ])
    this.locked[t1] = this.locked[t2] = true
  }

  private solveLeftCol(top: number, left: number): void {
    const s = this.size
    for (let row = top; row <= s - 3; row++) {
      const target = toIndex(row, left, s)
      this.placeTiles([{ value: solvedValueAt(target, s), target }])
      this.locked[target] = true
    }
    const t1 = toIndex(s - 2, left, s)
    const t2 = toIndex(s - 1, left, s)
    this.placeTiles([
      { value: solvedValueAt(t1, s), target: t1 },
      { value: solvedValueAt(t2, s), target: t2 },
    ])
    this.locked[t1] = this.locked[t2] = true
  }

  // 남은 사각 영역 (rows>=top, cols>=left) 을 BFS 로 해결.
  private solveRegionBFS(top: number, left: number): void {
    const s = this.size
    const inRegion = (idx: number) => {
      const [r, c] = toRowCol(idx, s)
      return r >= top && c >= left
    }
    const goalKey = createSolved(s).join(',')
    const startKey = this.board.join(',')
    if (startKey === goalKey) return

    const prev = new Map<string, { key: string; tile: number }>()
    const queue: Board[] = [this.board]
    let head = 0
    const seen = new Set<string>([startKey])
    let solved = false
    while (head < queue.length) {
      const cur = queue[head++]
      if (cur.join(',') === goalKey) {
        solved = true
        break
      }
      const b = blankIndex(cur)
      for (const nb of neighbors(b, s)) {
        if (!inRegion(nb)) continue
        const nx = cur.slice()
        nx[b] = cur[nb]
        nx[nb] = 0
        const k = nx.join(',')
        if (seen.has(k)) continue
        seen.add(k)
        prev.set(k, { key: cur.join(','), tile: nb })
        queue.push(nx)
      }
    }
    if (!solved) throw new Error('BFS endgame: no solution (board may be unsolvable)')

    const seq: number[] = []
    let k = goalKey
    while (k !== startKey) {
      const p = prev.get(k)!
      seq.push(p.tile)
      k = p.key
    }
    seq.reverse()
    for (const tile of seq) this.apply(tile)
  }

  solve(): number[] {
    const s = this.size
    let top = 0
    let left = 0
    while (s - top > 3 && s - left > 3) {
      this.solveTopRow(top, left)
      top++
      this.solveLeftCol(top, left)
      left++
    }
    this.solveRegionBFS(top, left)
    if (!isSolved(this.board)) throw new Error('Solver finished but board not solved')
    return this.path
  }
}

// board 를 풀기 위한 이동 인덱스 시퀀스를 반환. 입력 board 는 변경하지 않는다.
export function solve(board: Board, size: number = SIZE): number[] {
  return new Solver(board, size).solve()
}
