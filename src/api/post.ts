import { request } from './client'

/** 사용자가 게시에 동의한 뒤에만 호출한다. */
export const createPost = (generationId: number) =>
  request<{ postId: number }>('/api/posts', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ generationId, postingAgreed: true }),
  })
