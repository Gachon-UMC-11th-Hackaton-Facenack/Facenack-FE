import { ApiError } from '../api/client'
import type { Post } from '../api/post'

// 개발 서버에서 로그인 없이 화면을 확인하기 위한 예시다. 사진은 비워 둔다.
const NICKNAMES = [
  '바삭한하루', '양파는못먹어', '말랑말랑', '세모네모', '짭짤이', '우유한잔',
  '나초아님', '한입만', '동글이', '새벽간식', '콘칩러버', '단짠단짠',
]
const LIKES = [128, 117, 96, 88, 73, 65, 52, 41, 38, 30, 22, 11]

const posts: Post[] = NICKNAMES.map((nickname, index) => ({
  postId: index + 1,
  writer: { memberId: index + 1, nickname },
  snack: { snackId: 3, name: '초코버섯' },
  resultImageUrl: '',
  likeCount: LIKES[index],
  commentCount: 3,
  liked: false,
  createdAt: new Date(Date.now() - ((index * 7) % 12) * 3_600_000).toISOString(),
}))

export function mockRequest(path: string, init?: RequestInit): unknown {
  const url = new URL(path, location.origin)

  if (url.pathname === '/api/posts' && !init) {
    const offset = Number(url.searchParams.get('offset'))
    const end = offset + Number(url.searchParams.get('limit'))
    const sorted = posts.toSorted((a, b) =>
      url.searchParams.get('sort') === 'latest'
        ? b.createdAt.localeCompare(a.createdAt)
        : b.likeCount - a.likeCount,
    )
    // /community?empty 로 게시물 없음 화면을 확인한다.
    const all = new URLSearchParams(location.search).has('empty') ? [] : sorted
    return { content: all.slice(offset, end), hasNext: end < all.length }
  }

  throw new ApiError(404, 'COMMON404')
}
