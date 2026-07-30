import { useEffect } from 'react'
import type { Direction } from '../types'

const KEY_TO_DIR: { [key: string]: Direction } = {
  ArrowUp: 'up',
  ArrowDown: 'down',
  ArrowLeft: 'left',
  ArrowRight: 'right',
}

// 방향키를 눌렀을 때 onMove(dir) 호출. enabled=false 면 무시(예: 자동 풀기 중).
export function useKeyboard(onMove: (dir: Direction) => void, enabled: boolean): void {
  useEffect(() => {
    if (!enabled) return
    const handler = (e: KeyboardEvent) => {
      const dir = KEY_TO_DIR[e.key]
      if (!dir) return
      e.preventDefault() // 방향키 스크롤 방지
      onMove(dir)
    }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [onMove, enabled])
}
