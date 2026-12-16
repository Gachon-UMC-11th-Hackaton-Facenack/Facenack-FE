// TODO: 결과 API가 나오면 응답 형식에 맞추고 이 파일을 지운다.
// 저작권과 초상권 문제를 피하려고 사진은 모두 비워 둔다. 비어 있으면 회색 칸으로 보인다.
export const mockResult = {
  nickname: '바삭한하루',
  title: '초코버섯상',
  isRare: false,
  facePhotoUrl: null as string | null,
  compositeUrl: null as string | null,
  /** 1위부터 순서대로 */
  ranking: [
    { name: '초코버섯', imageUrl: null as string | null, percent: 87 },
    { name: '콘칩', imageUrl: null as string | null, percent: 64 },
    { name: '어니언링', imageUrl: null as string | null, percent: 51 },
  ],
  reasons: [
    { title: '둥글게 내려온 앞머리', description: '초코 갓의 동그란\n곡선과 닮았어요.' },
    { title: '갸름한 얼굴선', description: '길쭉한 비스킷\n기둥이 떠올라요.' },
    { title: '부드러운 눈매', description: '달콤한 초코 같은\n인상을 줘요.' },
  ],
  comments: {
    mild: '달콤하고 포근해서 누구나 곁에 두고 싶은 얼굴이에요.',
    spicy: '머리부터 먹힐지 다리부터 먹힐지, 그것만 남았네요.',
  },
}
