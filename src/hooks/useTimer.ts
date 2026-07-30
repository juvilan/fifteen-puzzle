import { useEffect, useState } from 'react'

// running 이 true 인 동안 경과 시간(ms)을 갱신. resetKey 가 바뀌면 0 으로 리셋.
// 게임 규칙: 첫 이동 시 running=true(시작) → 클리어 시 running=false(정지) → 새 게임 시 resetKey 변경(리셋).
export function useTimer(running: boolean, resetKey: number): number {
  const [elapsed, setElapsed] = useState(0)

  useEffect(() => {
    setElapsed(0)
  }, [resetKey])

  useEffect(() => {
    if (!running) return
    const start = Date.now()
    const id = setInterval(() => setElapsed(Date.now() - start), 100)
    return () => clearInterval(id)
  }, [running, resetKey])

  return elapsed
}
