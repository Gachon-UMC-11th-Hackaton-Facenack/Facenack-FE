import type { Generation } from '../api/generation'

// 촬영 화면이 생기기 전까지 개발 서버에서 결과 화면을 확인하기 위한 예시다.
// 저작권과 초상권 문제를 피하려고 사진은 비워 둔다. 비어 있으면 회색 칸으로 보인다.
export const mockGeneration: Generation = {
  generationId: 0,
  snack: { snackId: 3, name: '초코버섯', imageUrl: '', snackGrade: 'NORMAL' },
  rankings: [
    { rank: 1, snackId: 3, name: '초코버섯', similarity: 87, packageImageUrl: '' },
    { rank: 2, snackId: 7, name: '콘칩', similarity: 64, packageImageUrl: '' },
    { rank: 3, snackId: 5, name: '어니언링', similarity: 51, packageImageUrl: '' },
  ],
  reasons: [
    { title: '둥글게 내려온 앞머리', description: '초코 갓의 동그란\n곡선과 닮았어요.' },
    { title: '갸름한 얼굴선', description: '길쭉한 비스킷\n기둥이 떠올라요.' },
    { title: '부드러운 눈매', description: '달콤한 초코 같은\n인상을 줘요.' },
  ],
  messages: {
    mild: '달콤하고 포근해서 누구나 곁에 두고 싶은 얼굴이에요.',
    spicy: '머리부터 먹힐지 다리부터 먹힐지, 그것만 남았네요.',
  },
  resultImageUrl: '',
  createdAt: '2026-12-16T00:00:00',
}
