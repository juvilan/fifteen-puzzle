// 보드는 길이 N*N 의 숫자 배열. 0 은 빈 칸, 1..N*N-1 은 타일 번호.
export type Board = number[]

// 게임 모드: 숫자 타일 / 이미지 타일
export type Mode = 'number' | 'image'

// 빈 칸을 기준으로 한 이동 방향(키보드 조작용).
// 'up' = 빈 칸 아래에 있는 타일을 위로 밀어 올린다(= 빈 칸이 아래로 내려간다).
export type Direction = 'up' | 'down' | 'left' | 'right'

// 모드별 최고 기록
export type Record = {
  bestMoves: number | null
  bestTimeMs: number | null
}

export type Records = {
  [key in Mode]: Record
}
