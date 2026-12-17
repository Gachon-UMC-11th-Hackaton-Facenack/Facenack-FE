import { useEffect, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router'
import { getPosts, type Post, type PostSort } from '../api/post'
import Button from '../components/Button'
import EmptyState from '../components/EmptyState'
import Header from '../components/Header'
import PostCard from '../components/PostCard'
import SortMenu from '../components/SortMenu'
import StoreBackground from '../components/StoreBackground'
import Toast from '../components/Toast'
import { useMember } from '../hooks/useMember'

const FIRST_SIZE = 9
const MORE_SIZE = 12

export default function CommunityPage() {
  const { nickname, logout } = useMember({ required: false })
  const [searchParams, setSearchParams] = useSearchParams()
  const sort: PostSort = searchParams.get('sort') === 'latest' ? 'latest' : 'like'

  return (
    <>
      <Header nickname={nickname} onLogout={logout} />
      {/* 정렬이 바뀌면 처음부터 다시 불러온다. */}
      <PostList
        key={sort}
        sort={sort}
        onSortChange={(next) =>
          setSearchParams(
            (params) => {
              params.set('sort', next)
              return params
            },
            { replace: true },
          )
        }
      />
    </>
  )
}

interface PostListProps {
  sort: PostSort
  onSortChange: (sort: PostSort) => void
}

function PostList({ sort, onSortChange }: PostListProps) {
  const navigate = useNavigate()
  const [posts, setPosts] = useState<Post[]>()
  const [hasNext, setHasNext] = useState(false)
  const [status, setStatus] = useState<'loading' | 'idle' | 'failed'>('loading')

  // 중복을 걸러낸 개수가 아니라 서버에서 받은 개수로 다음 위치를 센다.
  const [nextOffset, setNextOffset] = useState(0)
  // 같은 위치를 다시 요청할 수 있도록 객체로 둔다.
  const [query, setQuery] = useState({ offset: 0 })

  useEffect(() => {
    let ignore = false
    getPosts(sort, query.offset, query.offset === 0 ? FIRST_SIZE : MORE_SIZE).then(
      (page) => {
        if (ignore) return
        setPosts((previous = []) => {
          // 그사이 새 글이 올라오면 같은 글이 다시 올 수 있어 걸러낸다.
          const seen = new Set(previous.map((post) => post.postId))
          return [...previous, ...page.content.filter((post) => !seen.has(post.postId))]
        })
        setNextOffset(query.offset + page.content.length)
        setHasNext(page.hasNext)
        setStatus('idle')
      },
      () => {
        if (!ignore) setStatus('failed')
      },
    )
    return () => {
      ignore = true
    }
  }, [sort, query])

  const loadMore = () => {
    setStatus('loading')
    setQuery({ offset: nextOffset })
  }

  if (!posts) {
    if (status === 'loading') {
      return <p className="py-40 text-center text-neutral-600">불러오는 중...</p>
    }
    return (
      <main className="py-24">
        <EmptyState
          pose="sad"
          title="잠시 문제가 생겼어요."
          description="다시 시도해 주세요."
          action={<Button onClick={loadMore}>다시 시도</Button>}
        />
      </main>
    )
  }

  if (posts.length === 0) {
    return (
      <main className="mx-auto w-[1280px] pt-12 pb-20">
        <h1 className="text-title-l">과자상 모아보기</h1>
        <div className="mt-[132px]">
          <EmptyState
            pose="wave"
            title="첫 번째 과자상을 올려 주세요"
            description="아직 올라온 게시물이 없어요. 지금 올리면 1위예요!"
            action={<Button onClick={() => navigate('/face')}>과자상 보러 가기</Button>}
          />
        </div>
      </main>
    )
  }

  const isRanked = sort === 'like'

  return (
    <StoreBackground variant="long">
      <div className="min-h-[calc(100vh-80px)] pt-12 pb-20">
        <main className="mx-auto w-[1280px] rounded-xl border border-primary-200 bg-white p-[31px]">
          <div className="flex items-center justify-between">
            <h1 className="text-title-l">과자상 모아보기</h1>
            <SortMenu value={sort} onChange={onSortChange} />
          </div>
          <ul
            className={`mt-6 grid gap-y-6 ${isRanked ? 'grid-cols-4 gap-x-6' : 'grid-cols-3 gap-x-[22px]'}`}
          >
            {posts.map((post, index) => {
              const featured = isRanked && index === 0

              return (
                // 큰 카드는 2x2 칸을 차지한다.
                <li key={post.postId} className={featured ? 'col-span-2 row-span-2 grid' : ''}>
                  <PostCard
                    featured={featured}
                    to={`/community/${post.postId}`}
                    imageUrl={post.resultImageUrl}
                    title={`${post.snack.name}상`}
                    nickname={post.writer.nickname}
                    likeCount={post.likeCount}
                    commentCount={post.commentCount}
                  />
                </li>
              )
            })}
          </ul>
          {hasNext && (
            <div className="mt-10 flex justify-center">
              <Button variant="secondary" disabled={status === 'loading'} onClick={loadMore}>
                {status === 'loading' ? '불러오는 중...' : '더 보기'}
              </Button>
            </div>
          )}
          {status === 'failed' && (
            <div className="fixed bottom-9 left-1/2 -translate-x-1/2">
              <Toast variant="error">더 불러오지 못했어요. 다시 시도해 주세요.</Toast>
            </div>
          )}
        </main>
      </div>
    </StoreBackground>
  )
}
