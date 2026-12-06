// 사용자가 직접 그린 발현 캐릭터 그림. 시안 한 장에서 잘라 배경만 투명하게 했다.
// centerX: 소품을 뺀 몸의 가로 중심(px). 걸을 때 몸이 기준점에 오도록 맞춘다.
import p01 from '../assets/characters/p01.png'
import p02 from '../assets/characters/p02.png'
import p03 from '../assets/characters/p03.png'
import p04 from '../assets/characters/p04.png'
import p05 from '../assets/characters/p05.png'
import p06 from '../assets/characters/p06.png'

export interface Sprite {
  src: string
  w: number
  h: number
  centerX: number
}

export const SPRITES: Record<string, Sprite> = {
  char_p01: { src: p01, w: 265, h: 304, centerX: 131 },
  char_p02: { src: p02, w: 292, h: 273, centerX: 167 },
  char_p03: { src: p03, w: 281, h: 260, centerX: 153 },
  char_p04: { src: p04, w: 243, h: 256, centerX: 125 },
  char_p05: { src: p05, w: 230, h: 273, centerX: 117 },
  char_p06: { src: p06, w: 323, h: 254, centerX: 158 },
}
