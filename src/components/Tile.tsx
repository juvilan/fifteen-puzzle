import type { Mode } from '../types'
import { toRowCol } from '../lib/board'

type TileProps = {
  value: number
  index: number // 현재 보드상의 위치 (애니메이션 좌표 계산)
  size: number
  mode: Mode
  imageSrc: string
  isHint: boolean
  isMovable: boolean
  onClick: () => void
}

// 이미지 piece 위치 계산: 값 v 의 타일은 원본 이미지의 (v-1) 번째 조각을 보여준다.
function piecePosition(pieceIndex: number, size: number): string {
  const [pr, pc] = toRowCol(pieceIndex, size)
  const denom = size - 1
  return `${(pc * 100) / denom}% ${(pr * 100) / denom}%`
}

export function Tile({
  value,
  index,
  size,
  mode,
  imageSrc,
  isHint,
  isMovable,
  onClick,
}: TileProps) {
  const [row, col] = toRowCol(index, size)
  const cellPct = 100 / size

  const style: React.CSSProperties = {
    width: `${cellPct}%`,
    height: `${cellPct}%`,
    transform: `translate(${col * 100}%, ${row * 100}%)`,
  }

  const faceStyle: React.CSSProperties =
    mode === 'image'
      ? {
          backgroundImage: `url("${imageSrc}")`,
          backgroundSize: `${size * 100}% ${size * 100}%`,
          backgroundPosition: piecePosition(value - 1, size),
        }
      : {}

  const className = [
    'tile',
    mode === 'image' ? 'tile--image' : 'tile--number',
    isHint ? 'tile--hint' : '',
    isMovable ? 'tile--movable' : '',
  ]
    .filter(Boolean)
    .join(' ')

  return (
    <button type="button" className={className} style={style} onClick={onClick} aria-label={`타일 ${value}`}>
      <span className="tile__face" style={faceStyle}>
        {mode === 'number' ? value : null}
      </span>
    </button>
  )
}
