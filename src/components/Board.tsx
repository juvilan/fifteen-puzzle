import type { Board as BoardType, Mode } from '../types'
import { canMove, blankIndex, toRowCol } from '../lib/board'
import { Tile } from './Tile'

type BoardProps = {
  board: BoardType
  size: number
  mode: Mode
  imageSrc: string
  hintIndex: number | null
  solved: boolean
  disabled: boolean
  onTile: (index: number) => void
}

// 빈 칸(완성 시 이미지 모드)에서 채워질 마지막 조각의 위치
function lastPiecePosition(size: number): string {
  const last = size * size - 1
  const [pr, pc] = toRowCol(last, size)
  const denom = size - 1
  return `${(pc * 100) / denom}% ${(pr * 100) / denom}%`
}

export function Board({
  board,
  size,
  mode,
  imageSrc,
  hintIndex,
  solved,
  disabled,
  onTile,
}: BoardProps) {
  const blank = blankIndex(board)
  const cellPct = 100 / size

  // 타일은 값(value) 기준으로 렌더 → React 가 동일 노드를 유지해 transform 이 부드럽게 슬라이드.
  const tiles = board
    .map((value, index) => ({ value, index }))
    .filter((t) => t.value !== 0)
    .sort((a, b) => a.value - b.value)

  return (
    <div className={`board ${solved ? 'board--solved' : ''}`} style={{ ['--size' as string]: size }}>
      {tiles.map(({ value, index }) => (
        <Tile
          key={value}
          value={value}
          index={index}
          size={size}
          mode={mode}
          imageSrc={imageSrc}
          isHint={hintIndex === index}
          isMovable={!disabled && !solved && canMove(board, index, size)}
          onClick={() => onTile(index)}
        />
      ))}

      {/* 빈 칸: 완성 + 이미지 모드일 때 마지막 조각으로 채워 전체 이미지 노출 */}
      {solved && mode === 'image' && (
        <div
          className="tile tile--image tile--complete"
          style={{
            width: `${cellPct}%`,
            height: `${cellPct}%`,
            transform: `translate(${toRowCol(blank, size)[1] * 100}%, ${
              toRowCol(blank, size)[0] * 100
            }%)`,
          }}
        >
          <span
            className="tile__face"
            style={{
              backgroundImage: `url("${imageSrc}")`,
              backgroundSize: `${size * 100}% ${size * 100}%`,
              backgroundPosition: lastPiecePosition(size),
            }}
          />
        </div>
      )}
    </div>
  )
}
