import type { Record } from '../types'

type StatsProps = {
  moves: number
  elapsedMs: number
  record: Record
  newBestMoves: boolean
  newBestTime: boolean
}

export function formatTime(ms: number): string {
  const totalSec = Math.floor(ms / 1000)
  const min = Math.floor(totalSec / 60)
  const sec = totalSec % 60
  return `${String(min).padStart(2, '0')}:${String(sec).padStart(2, '0')}`
}

export function Stats({ moves, elapsedMs, record, newBestMoves, newBestTime }: StatsProps) {
  return (
    <div className="stats">
      <div className="stat">
        <span className="stat__label">이동</span>
        <span className="stat__value">
          {moves}
          {newBestMoves && <span className="stat__badge">신기록!</span>}
        </span>
        <span className="stat__best">최고 {record.bestMoves ?? '-'}</span>
      </div>
      <div className="stat">
        <span className="stat__label">시간</span>
        <span className="stat__value">
          {formatTime(elapsedMs)}
          {newBestTime && <span className="stat__badge">신기록!</span>}
        </span>
        <span className="stat__best">
          최고 {record.bestTimeMs === null ? '-' : formatTime(record.bestTimeMs)}
        </span>
      </div>
    </div>
  )
}
