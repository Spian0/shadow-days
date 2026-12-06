// 사용자가 직접 그린 발현 캐릭터 그림. 시안 한 장에서 잘라 배경만 투명하게 했다.
// 같은 그림 위에 자는 얼굴(sleep)과 먹는 얼굴(eat)을 덧그린 버전이 있다.
// centerX: 소품을 뺀 몸의 가로 중심(px). 걸을 때 몸이 기준점에 오도록 맞춘다.
import p01 from '../assets/characters/p01.png'
import p02 from '../assets/characters/p02.png'
import p03 from '../assets/characters/p03.png'
import p04 from '../assets/characters/p04.png'
import p05 from '../assets/characters/p05.png'
import p06 from '../assets/characters/p06.png'
import p01Eat from '../assets/characters/p01_eat.png'
import p01Sleep from '../assets/characters/p01_sleep.png'
import p02Eat from '../assets/characters/p02_eat.png'
import p02Sleep from '../assets/characters/p02_sleep.png'
import p03Eat from '../assets/characters/p03_eat.png'
import p03Sleep from '../assets/characters/p03_sleep.png'
import p04Eat from '../assets/characters/p04_eat.png'
import p04Sleep from '../assets/characters/p04_sleep.png'
import p05Eat from '../assets/characters/p05_eat.png'
import p05Sleep from '../assets/characters/p05_sleep.png'
import p06Eat from '../assets/characters/p06_eat.png'
import p06Sleep from '../assets/characters/p06_sleep.png'

export interface Sprite {
  src: string
  eat: string
  sleep: string
  w: number
  h: number
  centerX: number
}

export const SPRITES: Record<string, Sprite> = {
  char_p01: { src: p01, eat: p01Eat, sleep: p01Sleep, w: 265, h: 304, centerX: 131 },
  char_p02: { src: p02, eat: p02Eat, sleep: p02Sleep, w: 292, h: 273, centerX: 167 },
  char_p03: { src: p03, eat: p03Eat, sleep: p03Sleep, w: 281, h: 260, centerX: 153 },
  char_p04: { src: p04, eat: p04Eat, sleep: p04Sleep, w: 243, h: 256, centerX: 125 },
  char_p05: { src: p05, eat: p05Eat, sleep: p05Sleep, w: 230, h: 273, centerX: 117 },
  char_p06: { src: p06, eat: p06Eat, sleep: p06Sleep, w: 323, h: 254, centerX: 158 },
}
