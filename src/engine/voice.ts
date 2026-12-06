// 단계·개성에 따라 바뀌는 일기 말투 (기획서 07 §2·§3).
// {food:을} 처럼 쓰면 받침에 맞춰 을/를을 붙인다.
import type { Rng } from './rng'
import type { RunState } from './state'
import { currentArchetype } from './growth'

export type ToneId =
  | 'TONE_SHADOW_0'
  | 'TONE_SHADOW_1'
  | 'TONE_SHADOW_2'
  | 'TONE_EARNEST'
  | 'TONE_BRAVE'
  | 'TONE_GOURMET'
  | 'TONE_SHY'
  | 'TONE_FREE'
  | 'TONE_DREAMY'

export type LineKey = 'weedLucky' | 'likedFirst' | 'likedAgain' | 'laborFail' | 'sleep' | 'walk'

const LINES: Record<ToneId, Record<LineKey, string[]>> = {
  TONE_SHADOW_0: {
    weedLucky: ['풀숲에서 {drop:이} 나왔다.'],
    likedFirst: ['{food:을} 먹었다. 배가 찼다. 조금 따뜻했다.'],
    likedAgain: ['{food:을} 먹었다. 조금 따뜻했다.'],
    laborFail: [''],
    sleep: ['아지트에서 잠을 잤다.'],
    walk: ['초원을 천천히 걸었다.'],
  },
  TONE_SHADOW_1: {
    weedLucky: ['풀 사이에서 {drop:을} 주웠다. 왠지 기분이 조금 나아졌다.'],
    likedFirst: ['{food}… 생각보다 맛있었다. 또 먹고 싶을지도.'],
    likedAgain: ['{food:을} 또 먹었다. 역시 조금 좋다.'],
    laborFail: ['손이 조금 떨렸다. 오늘은 일찍 쉬어야겠다.'],
    sleep: ['아지트에서 잠을 잤다. 오늘은 조금 길었던 것 같다.'],
    walk: ['초원을 걸었다. 바람 냄새가 났다.'],
  },
  TONE_SHADOW_2: {
    weedLucky: ['오늘도 묵묵히 뽑았다. {drop:이} 반짝이는 걸 보니 기운이 난다.'],
    likedFirst: ['분명하다. 나는 {food:을} 좋아하는 것 같다.'],
    likedAgain: ['{food}. 이걸 먹으면 내가 조금 또렷해지는 기분이다.'],
    laborFail: ['조금 서럽지만 어쩔 수 없다. 내일은 더 잘해 보고 싶어.'],
    sleep: ['잠들기 전, 오늘 있었던 일을 하나씩 떠올렸다.'],
    walk: ['초원을 걸었다. 내가 좋아하는 길이 생긴 것 같다.'],
  },
  TONE_EARNEST: {
    weedLucky: ['꼼꼼히 뽑았더니 {drop:이} 나왔다. 오늘 보람이 크다.'],
    likedFirst: ['{food:은} 든든하다. 내일도 힘낼 수 있겠다.'],
    likedAgain: ['{food:은} 역시 든든하다. 내일도 힘낼 수 있겠다.'],
    laborFail: ['조금 실수했지만 괜찮다. 다음엔 더 정성껏 해야지.'],
    sleep: ['오늘 하루도 무사히 마쳤다. 푹 자고 내일 또 나가자.'],
    walk: ['초원을 한 바퀴 돌았다. 내일 뽑을 자리를 봐 두었다.'],
  },
  TONE_BRAVE: {
    weedLucky: ['오! {drop} 발견! 오늘 운이 제대로 따르는데!'],
    likedFirst: ['크으, {food} 최고! 체력이 솟아나는 기분이야!'],
    likedAgain: ['크으, 역시 {food} 최고! 체력이 솟아나는 기분이야!'],
    laborFail: ['윽, 당했네… 분하지만 다음엔 절대 안 져!'],
    sleep: ['오늘도 잘 버텼다! 내일은 더 큰 의뢰에 도전해 볼까.'],
    walk: ['숲 쪽까지 성큼성큼 걸었다. 하나도 안 무서워!'],
  },
  TONE_GOURMET: {
    weedLucky: ['우와, {drop:이}다! 이 돈 모아서 라면집 가야지!'],
    likedFirst: ['행복해… {food} 이 맛이야! {spot}에 오길 정말 잘했어!'],
    likedAgain: ['행복해… {food} 이 맛이야! {spot}에 오길 정말 잘했어!'],
    laborFail: ['으앙, 아까워… 맛있는 거 먹고 기분 풀어야지.'],
    sleep: ['오늘 먹은 것들 떠올리니까 벌써 행복해. 잘 자자~'],
    walk: ['어디선가 맛있는 냄새가 나는 것 같아서 한참 걸었다.'],
  },
  TONE_SHY: {
    weedLucky: ['어… {drop:이} 떨어져 있었어. 가져가도 괜찮을까…?'],
    likedFirst: ['따뜻해… {food} 먹으니까 조금 안심이 돼.'],
    likedAgain: ['따뜻해… {food} 먹으니까 조금 안심이 돼.'],
    laborFail: ['역시 무리였나 봐… 조금 무서웠지만 무사해서 다행이야.'],
    sleep: ['오늘도 큰일 없이 끝났다… 이불 속이 제일 안전해.'],
    walk: ['풀숲 가장자리로만 살금살금 걸었다. 그래도 바람은 좋았어.'],
  },
  TONE_FREE: {
    weedLucky: ['어라, {drop:이}네? 가끔은 이런 날도 있어야지~'],
    likedFirst: ['음~ {food}. 이런 게 사는 맛 아니겠어?'],
    likedAgain: ['음~ 역시 {food:이}지. 이런 게 사는 맛 아니겠어?'],
    laborFail: ['뭐, 실패할 수도 있지. 오늘은 여기까지 하고 쉴래~'],
    sleep: ['오늘 하루도 적당히 흘러갔다. 내일은 또 내일 기분대로.'],
    walk: ['발 닿는 대로 걸었다. 흐음, 길이 또 바뀐 것 같은데.'],
  },
  TONE_DREAMY: {
    weedLucky: ['풀숲 깊은 곳에서 {drop:이} 조용히 빛나고 있었다.'],
    likedFirst: ['{food}의 온기가 어스름한 공기를 잠시 밀어냈다.'],
    likedAgain: ['{food}의 온기가 어스름한 공기를 잠시 밀어냈다.'],
    laborFail: ['그림자 시절의 서늘함이 잠깐 스쳤다. 그래도 괜찮다.'],
    sleep: ['안개 너머가 조용하다. 오늘은 어떤 꿈을 꾸게 될까.'],
    walk: ['안개가 낮게 깔린 길을 따라 걸었다. 발소리만 들렸다.'],
  },
}

export function toneOf(s: RunState): ToneId {
  const a = currentArchetype(s)
  if (a) return a.toneId as ToneId
  return (['TONE_SHADOW_0', 'TONE_SHADOW_1', 'TONE_SHADOW_2'] as const)[Math.min(2, s.growth.stage)]
}

const PARTICLES: Record<string, [string, string]> = {
  을: ['을', '를'],
  를: ['을', '를'],
  이: ['이', '가'],
  가: ['이', '가'],
  은: ['은', '는'],
  는: ['은', '는'],
  과: ['과', '와'],
  와: ['과', '와'],
}

/** 마지막 글자 받침에 맞춰 조사를 고른다. 한글이 아니면 받침 없음으로 본다. */
export function josa(word: string, particle: string): string {
  const pair = PARTICLES[particle]
  if (!pair) return word + particle
  const code = word.charCodeAt(word.length - 1) - 0xac00
  const hasFinal = code >= 0 && code <= 11171 && code % 28 !== 0
  return word + (hasFinal ? pair[0] : pair[1])
}

export function fill(template: string, vars: Record<string, string | number>): string {
  return template.replace(/\{(\w+)(?::([가-힣]))?\}/g, (_, key: string, p?: string) => {
    const v = String(vars[key] ?? '')
    return p ? josa(v, p) : v
  })
}

export function line(s: RunState, key: LineKey, vars: Record<string, string | number>, rng: Rng): string {
  const options = LINES[toneOf(s)][key]
  return fill(options[Math.floor(rng() * options.length)], vars)
}
