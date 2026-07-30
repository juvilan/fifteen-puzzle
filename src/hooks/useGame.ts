import { useReducer, useCallback } from 'react'
import type { Board, Mode, Direction } from '../types'
import { SIZE, canMove, move, isSolved, tileForDirection } from '../lib/board'
import { shuffle } from '../lib/shuffle'

export type Status = 'idle' | 'playing' | 'solved'

export type GameState = {
  size: number
  mode: Mode
  board: Board
  moves: number
  status: Status
  assisted: boolean // 힌트/자동풀기를 한 번이라도 사용했는지 (기록 저장 제외용)
  hintIndex: number | null // 힌트로 강조할 타일 인덱스
  resetCount: number // 새 게임마다 증가 (타이머 리셋 키)
}

type Action =
  | { type: 'NEW_GAME'; mode?: Mode }
  | { type: 'SET_MODE'; mode: Mode }
  | { type: 'MOVE'; tileIndex: number }
  | { type: 'DIRECTION'; dir: Direction }
  | { type: 'SET_HINT'; tileIndex: number }
  | { type: 'CLEAR_HINT' }
  | { type: 'MARK_ASSISTED' }

function freshGame(mode: Mode, size: number, resetCount: number): GameState {
  return {
    size,
    mode,
    board: shuffle(size),
    moves: 0,
    status: 'idle',
    assisted: false,
    hintIndex: null,
    resetCount,
  }
}

function applyMove(state: GameState, tileIndex: number): GameState {
  if (state.status === 'solved') return state
  if (!canMove(state.board, tileIndex, state.size)) return state
  const board = move(state.board, tileIndex, state.size)
  const solved = isSolved(board)
  return {
    ...state,
    board,
    moves: state.moves + 1,
    status: solved ? 'solved' : 'playing',
    hintIndex: null,
  }
}

function reducer(state: GameState, action: Action): GameState {
  switch (action.type) {
    case 'NEW_GAME':
      return freshGame(action.mode ?? state.mode, state.size, state.resetCount + 1)
    case 'SET_MODE':
      if (action.mode === state.mode) return state
      return freshGame(action.mode, state.size, state.resetCount + 1)
    case 'MOVE':
      return applyMove(state, action.tileIndex)
    case 'DIRECTION': {
      const tileIndex = tileForDirection(state.board, action.dir, state.size)
      return tileIndex === null ? state : applyMove(state, tileIndex)
    }
    case 'SET_HINT':
      return { ...state, hintIndex: action.tileIndex, assisted: true }
    case 'CLEAR_HINT':
      return state.hintIndex === null ? state : { ...state, hintIndex: null }
    case 'MARK_ASSISTED':
      return state.assisted ? state : { ...state, assisted: true }
    default:
      return state
  }
}

export function useGame(initialMode: Mode = 'number', size: number = SIZE) {
  const [state, dispatch] = useReducer(reducer, undefined, () => freshGame(initialMode, size, 0))

  const newGame = useCallback(() => dispatch({ type: 'NEW_GAME' }), [])
  const setMode = useCallback((mode: Mode) => dispatch({ type: 'SET_MODE', mode }), [])
  const moveTile = useCallback((tileIndex: number) => dispatch({ type: 'MOVE', tileIndex }), [])
  const moveDirection = useCallback((dir: Direction) => dispatch({ type: 'DIRECTION', dir }), [])
  const setHint = useCallback((tileIndex: number) => dispatch({ type: 'SET_HINT', tileIndex }), [])
  const clearHint = useCallback(() => dispatch({ type: 'CLEAR_HINT' }), [])
  const markAssisted = useCallback(() => dispatch({ type: 'MARK_ASSISTED' }), [])

  return {
    state,
    newGame,
    setMode,
    moveTile,
    moveDirection,
    setHint,
    clearHint,
    markAssisted,
  }
}
