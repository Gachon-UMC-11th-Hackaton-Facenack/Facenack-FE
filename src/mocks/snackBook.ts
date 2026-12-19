import type { SnackBook } from '../api/snackBook'

// BE 시드 데이터의 과자 36종(일반 26, 레어 9, 꽝 1). 개발 서버에서 화면을 확인하기 위한 예시다.
const NORMAL = '꼬깔콘 콘칩 나쵸 새우깡 맛동산 치토스 포카칩 에이스 고소미 쿠크다스 바나나킥 버터링 사브레 칙촉 초코파이 약과 칸쵸 오징어땅콩 짱구 별따먹자 자갈치 닭다리 초코송이 쫄병 빼빼로 양파링'.split(' ')
const RARE = '가나초콜릿 하리보 왕꿈틀이 뿌셔뿌셔 오감자 고래밥 죠리퐁 꼬북칩 뻥튀기'.split(' ')

export function mockSnackBook(): SnackBook {
  // /snack-book?empty 로 하나도 모으지 못한 상태를 확인한다.
  const isEmpty = new URLSearchParams(location.search).has('empty')
  const all = [
    ...NORMAL.map((name) => ({ name, snackGrade: 'NORMAL' as const })),
    ...RARE.map((name) => ({ name, snackGrade: 'RARE' as const })),
    { name: '꽝(질소)', snackGrade: 'BLANK' as const },
  ]
  const snacks = all.map((snack, index) => ({
    ...snack,
    snackId: index + 1,
    collected: !isEmpty && snack.name === '초코송이',
    resultImageUrl: null,
  }))
  const collectedCount = snacks.filter((snack) => snack.collected).length
  return { snacks, collectedCount, totalCount: 36, normalCount: 26, rareCount: 10 }
}
