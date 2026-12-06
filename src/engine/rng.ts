// 결정론적 시드 난수. 같은 시드면 오프라인 정산 결과가 항상 같다.
export type Rng = () => number

export function hashString(s: string): number {
  let h = 2166136261
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i)
    h = Math.imul(h, 16777619)
  }
  return h >>> 0
}

export function mulberry32(seed: number): Rng {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

export function rngFor(...parts: string[]): Rng {
  return mulberry32(hashString(parts.join('|')))
}

export function pickWeighted<T extends { weight: number }>(rows: T[], rng: Rng): T {
  const total = rows.reduce((s, r) => s + r.weight, 0)
  let roll = rng() * total
  for (const r of rows) {
    roll -= r.weight
    if (roll < 0) return r
  }
  return rows[rows.length - 1]
}

export function pickOne<T>(rows: T[], rng: Rng): T {
  return rows[Math.floor(rng() * rows.length)]
}

export function sample<T>(rows: T[], n: number, rng: Rng): T[] {
  const pool = [...rows]
  const out: T[] = []
  while (out.length < n && pool.length) out.push(pool.splice(Math.floor(rng() * pool.length), 1)[0])
  return out
}
