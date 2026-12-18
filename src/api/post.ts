import { ApiError, request, tokenStorage } from './client'

/** 개발 서버에서 로그인하지 않았으면 서버 대신 예시 데이터를 쓴다. 운영 빌드에는 포함되지 않는다. */
export async function send<T>(path: `/api/${string}`, init?: RequestInit): Promise<T> {
  if (import.meta.env.DEV && !tokenStorage.get()) {
    const { mockRequest } = await import('../mocks/community')
    return mockRequest(path, init) as T
  }
  return request<T>(path, init)
}

/** 비로그인도 볼 수 있는 조회. 만료된 토큰 때문에 401이 오면 토큰 없이 한 번 더 요청한다. */
const readPublic = <T>(path: `/api/${string}`) =>
  send<T>(path).catch((error) => {
    if (error instanceof ApiError && error.status === 401) return send<T>(path)
    throw error
  })

/** 사용자가 게시에 동의한 뒤에만 호출한다. */
export const createPost = (generationId: number) =>
  request<{ postId: number }>('/api/posts', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ generationId, postingAgreed: true }),
  })

export interface Post {
  postId: number
  writer: { memberId: number; nickname: string }
  snack: { snackId: number; name: string }
  resultImageUrl: string
  likeCount: number
  commentCount: number
  liked: boolean
  createdAt: string
}

export type PostSort = 'like' | 'latest'

export const getPosts = (sort: PostSort, offset: number, limit: number) =>
  readPublic<{ content: Post[]; hasNext: boolean }>(
    `/api/posts?sort=${sort}&offset=${offset}&limit=${limit}`,
  )

export type PostDetail = Post & { content: string }

export interface Comment {
  commentId: number
  nickname: string
  content: string
  isMine: boolean
  createdAt: string
}

export type ReportReason = 'UNAUTHORIZED_FACE' | 'HARASSMENT' | 'INAPPROPRIATE_IMAGE' | 'SPAM'

export interface ReportTarget {
  type: 'posts' | 'comments'
  id: number
}

const json = (body: unknown): RequestInit => ({
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify(body),
})

export const getPost = (postId: number) => readPublic<PostDetail>(`/api/posts/${postId}`)

/** 로그인한 회원이 올린 게시물. 작성자 정보는 없다. */
export type MyPost = Omit<Post, 'writer' | 'liked'>

export const getMyPosts = () => send<{ content: MyPost[] }>('/api/me/posts')

export const deletePost = (postId: number) =>
  send<null>(`/api/posts/${postId}`, { method: 'DELETE' })

export const setLike = (postId: number, liked: boolean) =>
  send<{ liked: boolean; likeCount: number }>(`/api/posts/${postId}/likes`, {
    method: liked ? 'POST' : 'DELETE',
  })

export const getComments = (postId: number) =>
  readPublic<{ comments: Comment[]; totalCount: number }>(`/api/posts/${postId}/comments`)

export const createComment = (postId: number, content: string) =>
  send<{ commentId: number }>(`/api/posts/${postId}/comments`, json({ content }))

export const deleteComment = (commentId: number) =>
  send<null>(`/api/comments/${commentId}`, { method: 'DELETE' })

export const report = ({ type, id }: ReportTarget, reason: ReportReason) =>
  send<{ reportId: number }>(`/api/${type}/${id}/reports`, json({ reason }))
