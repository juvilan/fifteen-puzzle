import { describe, it, expect, beforeEach } from 'vitest'
import { loadRecords, recordResult, emptyRecords } from './storage'
import type { StorageLike } from './storage'

function memStore(): StorageLike {
  const map = new Map<string, string>()
  return {
    getItem: (k) => map.get(k) ?? null,
    setItem: (k, v) => void map.set(k, v),
  }
}

describe('storage', () => {
  let store: StorageLike
  beforeEach(() => {
    store = memStore()
  })

  it('초기에는 빈 기록', () => {
    expect(loadRecords(store)).toEqual(emptyRecords())
  })

  it('첫 클리어는 신기록으로 저장', () => {
    const { records, newBestMoves, newBestTime } = recordResult('number', 80, 60000, store)
    expect(newBestMoves).toBe(true)
    expect(newBestTime).toBe(true)
    expect(records.number).toEqual({ bestMoves: 80, bestTimeMs: 60000 })
  })

  it('더 나쁜 기록은 갱신하지 않는다', () => {
    recordResult('number', 80, 60000, store)
    const { records, newBestMoves, newBestTime } = recordResult('number', 120, 90000, store)
    expect(newBestMoves).toBe(false)
    expect(newBestTime).toBe(false)
    expect(records.number).toEqual({ bestMoves: 80, bestTimeMs: 60000 })
  })

  it('이동수만 더 좋고 시간은 더 나쁘면 이동수만 갱신', () => {
    recordResult('number', 80, 60000, store)
    const { records, newBestMoves, newBestTime } = recordResult('number', 70, 90000, store)
    expect(newBestMoves).toBe(true)
    expect(newBestTime).toBe(false)
    expect(records.number).toEqual({ bestMoves: 70, bestTimeMs: 60000 })
  })

  it('모드별로 기록이 분리된다', () => {
    recordResult('number', 80, 60000, store)
    recordResult('image', 50, 30000, store)
    const r = loadRecords(store)
    expect(r.number).toEqual({ bestMoves: 80, bestTimeMs: 60000 })
    expect(r.image).toEqual({ bestMoves: 50, bestTimeMs: 30000 })
  })
})
