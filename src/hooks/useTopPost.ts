import { useEffect, useState } from 'react'
import { getPosts, type Post } from '../api/post'

export type TopPostState =
  | { status: 'loading' }
  | { status: 'ready'; post: Post }
  /** 게시물이 없거나 불러오지 못했을 때. 화면에서는 예시 이미지로 대신한다. */
  | { status: 'empty' }

/**
 * 커뮤니티 좋아요 1위 게시물 1개. (GET /api/posts?sort=like&offset=0&limit=1)
 * 4-2는 누적 좋아요 기준이다. 주간 랭킹 API는 추가 과제로 분리돼 아직 없다.
 */
export function useTopPost(): TopPostState {
  const [state, setState] = useState<TopPostState>({ status: 'loading' })

  useEffect(() => {
    const controller = new AbortController()

    // TODO: getPosts가 AbortSignal을 받지 않아 네트워크 요청 자체는 취소하지 못한다.
    //       api/post.ts를 고칠 수 있게 되면 controller.signal을 넘긴다. 그전에는 언마운트 후 응답을 버린다.
    getPosts('like', 0, 1).then(
      (page) => {
        if (controller.signal.aborted) return
        const post = page.content[0]
        setState(post ? { status: 'ready', post } : { status: 'empty' })
      },
      () => {
        if (!controller.signal.aborted) setState({ status: 'empty' })
      },
    )

    return () => controller.abort()
  }, [])

  return state
}
