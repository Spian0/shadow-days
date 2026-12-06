export type EarShape = 'nub' | 'round' | 'pointy' | 'droopy' | 'asymmetric' | 'long' | 'none'

export const EAR_LABEL: Record<EarShape, string> = {
  nub: '작고 둥근 귀 (그림자)',
  round: '단정한 둥근 귀',
  pointy: '쫑긋한 뾰족 귀',
  droopy: '살짝 처진 귀',
  asymmetric: '짝짝이 귀',
  long: '길게 늘어진 귀',
  none: '귀 없음',
}
