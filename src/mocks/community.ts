import { ApiError } from '../api/client'
import type { Comment, Post } from '../api/post'
import { mockSnackBook } from './snackBook'

// 개발 서버에서 로그인 없이 화면을 확인하기 위한 예시다. 사진은 비워 둔다.
const NICKNAMES = [
  '바삭한하루', '양파는못먹어', '말랑말랑', '세모네모', '짭짤이', '우유한잔',
  '나초아님', '한입만', '동글이', '새벽간식', '콘칩러버', '단짠단짠',
]
const LIKES = [128, 117, 96, 88, 73, 65, 52, 41, 38, 30, 22, 11]

const posts: Post[] = NICKNAMES.map((nickname, index) => ({
  postId: index + 1,
  // 앞의 3개는 개발 회원(memberId 1)이 올린 게시물이다.
  writer: index < 3 ? { memberId: 1, nickname: '바삭한하루' } : { memberId: index + 1, nickname },
  snack: { snackId: 3, name: '초코버섯' },
  resultImageUrl: '',
  likeCount: LIKES[index],
  commentCount: 3,
  liked: false,
  createdAt: new Date(Date.now() - ((index * 7) % 12) * 3_600_000).toISOString(),
}))

const seedComments: Comment[] = [
  ['양파는못먹어', '앞머리가 진짜 초코 갓이네요.'],
  ['헤엄치는중', '보자마자 과자 사러 갑니다.'],
  ['우유한잔', '저도 초코 쪽인데 반가워요.'],
].map(([nickname, content], index) => ({
  commentId: index + 1,
  nickname,
  content,
  isMine: false,
  createdAt: new Date(Date.now() - 600_000).toISOString(),
}))
// 게시물별 댓글. 처음 열 때 만든다. 2번 게시물은 댓글이 없는 상태로 시작한다.
const commentsByPost = new Map<number, Comment[]>()
const commentsOf = (postId: number) => {
  if (!commentsByPost.has(postId)) commentsByPost.set(postId, postId === 2 ? [] : [...seedComments])
  return commentsByPost.get(postId)!
}
const reported = new Set<string>()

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

  const [, , type, id, child] = url.pathname.split('/')
  const method = init?.method ?? 'GET'

  if (child === 'reports') {
    if (reported.has(url.pathname)) throw new ApiError(409, 'REPORT409')
    reported.add(url.pathname)
    return { reportId: reported.size }
  }
  if (type === 'users' && id === 'me' && child === 'snack-collections') return mockSnackBook()
  if (type === 'me') {
    // /my-posts?empty 로 게시물 없음 화면을 확인한다.
    const isEmpty = new URLSearchParams(location.search).has('empty')
    const mine = isEmpty ? [] : posts.filter((post) => post.writer.memberId === 1)
    return { content: mine }
  }
  if (type === 'comments') {
    for (const list of commentsByPost.values()) {
      const at = list.findIndex((comment) => comment.commentId === Number(id))
      if (at >= 0) list.splice(at, 1)
    }
    return null
  }

  // /community/99 는 숨겨진 게시물, /community/2 는 댓글 없는 게시물이다.
  if (id === '99') throw new ApiError(404, 'POST404_1')
  const post = posts.find((item) => item.postId === Number(id))
  if (!post) throw new ApiError(404, 'POST404')

  if (child === 'likes') {
    post.liked = method === 'POST'
    post.likeCount += post.liked ? 1 : -1
    return { liked: post.liked, likeCount: post.likeCount }
  }
  if (child === 'comments') {
    const list = commentsOf(post.postId)
    if (method === 'GET') return { comments: [...list], totalCount: list.length }
    const commentId = Date.now()
    list.push({
      commentId,
      nickname: '바삭한하루',
      content: JSON.parse(init?.body as string).content,
      isMine: true,
      createdAt: new Date().toISOString(),
    })
    return { commentId }
  }
  if (method === 'DELETE') {
    posts.splice(posts.indexOf(post), 1)
    return null
  }
  return { ...post, content: '둥글게 내려온 앞머리가 초코 갓의 동그란 곡선과 닮았어요.' }
}
