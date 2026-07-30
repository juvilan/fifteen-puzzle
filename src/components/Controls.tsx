import { useRef } from 'react'
import type { Mode } from '../types'

type ControlsProps = {
  mode: Mode
  busy: boolean // 자동 풀기 진행 중
  solved: boolean
  onNewGame: () => void
  onHint: () => void
  onAutoSolve: () => void
  onSetMode: (mode: Mode) => void
  onUploadImage: (file: File) => void
}

export function Controls({
  mode,
  busy,
  solved,
  onNewGame,
  onHint,
  onAutoSolve,
  onSetMode,
  onUploadImage,
}: ControlsProps) {
  const fileRef = useRef<HTMLInputElement>(null)
  const actionsDisabled = busy || solved

  return (
    <div className="controls">
      <div className="controls__row">
        <button type="button" className="btn btn--primary" onClick={onNewGame} disabled={busy}>
          새 게임
        </button>
        <button type="button" className="btn" onClick={onHint} disabled={actionsDisabled}>
          힌트
        </button>
        <button type="button" className="btn" onClick={onAutoSolve} disabled={actionsDisabled}>
          자동 풀기
        </button>
      </div>

      <div className="controls__row">
        <div className="segmented" role="group" aria-label="모드 선택">
          <button
            type="button"
            className={`segmented__btn ${mode === 'number' ? 'is-active' : ''}`}
            onClick={() => onSetMode('number')}
            disabled={busy}
          >
            숫자
          </button>
          <button
            type="button"
            className={`segmented__btn ${mode === 'image' ? 'is-active' : ''}`}
            onClick={() => onSetMode('image')}
            disabled={busy}
          >
            이미지
          </button>
        </div>

        {mode === 'image' && (
          <>
            <button
              type="button"
              className="btn"
              onClick={() => fileRef.current?.click()}
              disabled={busy}
            >
              사진 업로드
            </button>
            <input
              ref={fileRef}
              type="file"
              accept="image/*"
              hidden
              onChange={(e) => {
                const file = e.target.files?.[0]
                if (file) onUploadImage(file)
                e.target.value = '' // 같은 파일 재선택 허용
              }}
            />
          </>
        )}
      </div>
    </div>
  )
}
