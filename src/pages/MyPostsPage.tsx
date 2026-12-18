import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router'
import { deletePost, getMyPosts, type MyPost } from '../api/post'
import Button from '../components/Button'
import ConfirmModal from '../components/ConfirmModal'
import EmptyState from '../components/EmptyState'
import Header from '../components/Header'
import PostCard from '../components/PostCard'
import StoreBackground from '../components/StoreBackground'
import Toast from '../components/Toast'
import { useMember } from '../hooks/useMember'

export default function MyPostsPage() {
  const navigate = useNavigate()
  const { nickname, logout } = useMember()
  const [posts, setPosts] = useState<MyPost[]>()
  const [isFailed, setIsFailed] = useState(false)
  const [retry, setRetry] = useState(0)
  const [deleting, setDeleting] = useState<MyPost>()
  const [isDeleted, setIsDeleted] = useState(false)

  useEffect(() => {
    let ignore = false
    getMyPosts().then(
      (data) => {
        if (!ignore) setPosts(data.content)
      },
      () => {
        if (!ignore) setIsFailed(true)
      },
    )
    return () => {
      ignore = true
    }
  }, [retry])

  useEffect(() => {
    if (!isDeleted) return
    const timer = setTimeout(() => setIsDeleted(false), 3000)
    return () => clearTimeout(timer)
  }, [isDeleted])

  const header = <Header nickname={nickname} onLogout={logout} />

  if (!posts) {
    return (
      <>
        {header}
        {isFailed ? (
          <main className="py-24">
            <EmptyState
              pose="sad"
              title="잠시 문제가 생겼어요."
              description="다시 시도해 주세요."
              action={
                <Button
                  onClick={() => {
                    setIsFailed(false)
                    setRetry((count) => count + 1)
                  }}
                >
                  다시 시도
                </Button>
              }
            />
          </main>
        ) : (
          <p className="py-40 text-center text-neutral-600">불러오는 중...</p>
        )}
      </>
    )
  }

  if (posts.length === 0) {
    return (
      <>
        {header}
        <main className="mx-auto w-[1280px] pt-12 pb-20">
          <h1 className="text-title-l">내 게시물</h1>
          <div className="mt-[132px]">
            <EmptyState
              pose="confused"
              title="아직 커뮤니티에 올린 사진이 없어요."
              action={<Button onClick={() => navigate('/face')}>과자상 보러 가기</Button>}
            />
          </div>
        </main>
        {isDeleted && <DeletedToast />}
      </>
    )
  }

  return (
    <>
      {header}
      <StoreBackground>
        <div className="min-h-[calc(100vh-80px)] pt-12 pb-20">
          <main className="mx-auto w-[1280px] rounded-xl border border-primary-200 bg-white p-[31px]">
            <h1 className="text-title-l">내 게시물</h1>
            <p className="mt-2 text-neutral-600">커뮤니티에 올린 과자상 {posts.length}개</p>
            <ul className="mt-8 grid grid-cols-3 gap-x-[22px] gap-y-6">
              {posts.map((post) => (
                <li key={post.postId}>
                  <PostCard
                    to={`/community/${post.postId}`}
                    imageUrl={post.resultImageUrl}
                    title={`${post.snack.name}상`}
                    nickname={nickname ?? ''}
                    likeCount={post.likeCount}
                    commentCount={post.commentCount}
                    onDelete={() => setDeleting(post)}
                  />
                </li>
              ))}
            </ul>
          </main>
        </div>
      </StoreBackground>

      {deleting && (
        <ConfirmModal
          title="이 게시물을 삭제할까요?"
          onClose={() => setDeleting(undefined)}
          onConfirm={async () => {
            await deletePost(deleting.postId)
            setPosts((list) => list?.filter((post) => post.postId !== deleting.postId))
            setDeleting(undefined)
            setIsDeleted(true)
          }}
        >
          {'사진과 함께 좋아요, 댓글도 모두 사라져요.\n삭제하면 되돌릴 수 없어요.'}
        </ConfirmModal>
      )}
      {isDeleted && <DeletedToast />}
    </>
  )
}

function DeletedToast() {
  return (
    <div className="fixed bottom-9 left-1/2 -translate-x-1/2">
      <Toast variant="success">삭제했어요.</Toast>
    </div>
  )
}
