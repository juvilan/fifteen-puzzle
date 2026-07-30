import { useCallback, useEffect, useRef, useState } from 'react'
import './index.css'
import { useGame } from './hooks/useGame'
import { useTimer } from './hooks/useTimer'
import { useKeyboard } from './hooks/useKeyboard'
import { solve } from './lib/solver'
import { loadRecords, recordResult } from './lib/storage'
import { SAMPLE_IMAGE } from './lib/sampleImage'
import type { Records } from './types'
import { Board } from './components/Board'
import { Controls } from './components/Controls'
import { Stats } from './components/Stats'

const AUTO_SOLVE_INTERVAL = 220 // ms

export default function App() {
  const { state, newGame, setMode, moveTile, moveDirection, setHint, markAssisted } = useGame()

  const [imageSrc, setImageSrc] = useState<string>(SAMPLE_IMAGE)
  const [records, setRecords] = useState<Records>(() => loadRecords())
  const [newBest, setNewBest] = useState({ moves: false, time: false })
  const [autoSolving, setAutoSolving] = useState(false)
  const autoQueueRef = useRef<number[]>([])

  const running = state.status === 'playing'
  const elapsedMs = useTimer(running, state.resetCount)

  // 키보드: 자동 풀기 중이거나 클리어 상태면 비활성
  useKeyboard(moveDirection, !autoSolving && state.status !== 'solved')

  // 클리어 시 기록 저장(보조 풀이는 제외)
  useEffect(() => {
    if (state.status !== 'solved') {
      setNewBest({ moves: false, time: false })
      return
    }
    if (state.assisted) return // 힌트/자동풀기 사용 → 기록 저장 안 함
    const { records: updated, newBestMoves, newBestTime } = recordResult(
      state.mode,
      state.moves,
      elapsedMs,
    )
    setRecords(updated)
    setNewBest({ moves: newBestMoves, time: newBestTime })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.status])

  // 자동 풀기 재생: board 가 바뀔 때마다 큐에서 다음 수를 적용
  useEffect(() => {
    if (!autoSolving) return
    if (autoQueueRef.current.length === 0) {
      setAutoSolving(false)
      return
    }
    const id = setTimeout(() => {
      const next = autoQueueRef.current.shift()
      if (next !== undefined) moveTile(next)
    }, AUTO_SOLVE_INTERVAL)
    return () => clearTimeout(id)
  }, [autoSolving, state.board, moveTile])

  const handleHint = useCallback(() => {
    if (state.status === 'solved' || autoSolving) return
    const path = solve(state.board, state.size)
    if (path.length > 0) setHint(path[0])
  }, [state.status, state.board, state.size, autoSolving, setHint])

  const handleAutoSolve = useCallback(() => {
    if (state.status === 'solved' || autoSolving) return
    const path = solve(state.board, state.size)
    if (path.length === 0) return
    markAssisted()
    autoQueueRef.current = path
    setAutoSolving(true)
  }, [state.status, state.board, state.size, autoSolving, markAssisted])

  const handleUpload = useCallback((file: File) => {
    const url = URL.createObjectURL(file)
    setImageSrc(url)
  }, [])

  const busy = autoSolving

  return (
    <div className="app">
      <header className="app__header">
        <h1 className="app__title">15 퍼즐</h1>
        <p className="app__subtitle">타일을 빈 칸으로 밀어 1부터 순서대로 맞춰보세요.</p>
      </header>

      <Stats
        moves={state.moves}
        elapsedMs={elapsedMs}
        record={records[state.mode]}
        newBestMoves={newBest.moves}
        newBestTime={newBest.time}
      />

      <Board
        board={state.board}
        size={state.size}
        mode={state.mode}
        imageSrc={imageSrc}
        hintIndex={state.hintIndex}
        solved={state.status === 'solved'}
        disabled={busy}
        onTile={moveTile}
      />

      {state.status === 'solved' && <div className="banner">🎉 클리어!</div>}

      <Controls
        mode={state.mode}
        busy={busy}
        solved={state.status === 'solved'}
        onNewGame={newGame}
        onHint={handleHint}
        onAutoSolve={handleAutoSolve}
        onSetMode={setMode}
        onUploadImage={handleUpload}
      />

      <footer className="app__footer">
        <span>마우스 클릭 또는 방향키(↑↓←→)로 이동</span>
      </footer>
    </div>
  )
}
