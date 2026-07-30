import type { Mode, Records, Record } from '../types'

const STORAGE_KEY = 'fifteen-puzzle:records'

// localStorage 호환 최소 인터페이스 (테스트 주입용)
export interface StorageLike {
  getItem(key: string): string | null
  setItem(key: string, value: string): void
}

function emptyRecord(): Record {
  return { bestMoves: null, bestTimeMs: null }
}

export function emptyRecords(): Records {
  return { number: emptyRecord(), image: emptyRecord() }
}

function getStore(store?: StorageLike): StorageLike | null {
  if (store) return store
  try {
    if (typeof localStorage !== 'undefined') return localStorage
  } catch {
    // localStorage 접근 불가(예: 프라이빗 모드) — 저장 비활성
  }
  return null
}

export function loadRecords(store?: StorageLike): Records {
  const s = getStore(store)
  if (!s) return emptyRecords()
  try {
    const raw = s.getItem(STORAGE_KEY)
    if (!raw) return emptyRecords()
    const parsed = JSON.parse(raw) as Partial<Records>
    return {
      number: { ...emptyRecord(), ...parsed.number },
      image: { ...emptyRecord(), ...parsed.image },
    }
  } catch {
    return emptyRecords()
  }
}

function saveRecords(records: Records, store?: StorageLike): void {
  const s = getStore(store)
  if (!s) return
  try {
    s.setItem(STORAGE_KEY, JSON.stringify(records))
  } catch {
    // 저장 실패 무시(쿼터 초과 등)
  }
}

// 클리어 결과를 기록에 반영. 더 좋은 기록(적은 이동/짧은 시간)일 때만 갱신.
// 갱신 여부 플래그를 함께 반환(신기록 UI 표시용).
export function recordResult(
  mode: Mode,
  moves: number,
  timeMs: number,
  store?: StorageLike,
): { records: Records; newBestMoves: boolean; newBestTime: boolean } {
  const records = loadRecords(store)
  const cur = records[mode]
  const newBestMoves = cur.bestMoves === null || moves < cur.bestMoves
  const newBestTime = cur.bestTimeMs === null || timeMs < cur.bestTimeMs
  const updated: Records = {
    ...records,
    [mode]: {
      bestMoves: newBestMoves ? moves : cur.bestMoves,
      bestTimeMs: newBestTime ? timeMs : cur.bestTimeMs,
    },
  }
  saveRecords(updated, store)
  return { records: updated, newBestMoves, newBestTime }
}
