import { useCallback, useEffect, useRef, useState, type FormEvent } from 'react'
import { useNavigate, useParams } from 'react-router'
import { ApiError } from '../api/client'
import {
  createComment,
  deleteComment,
  deletePost,
  getComments,
  getPost,
  report,
  setLike,
  type Comment,
  type PostDetail,
  type ReportTarget,
} from '../api/post'
import Button from '../components/Button'
import CompositePhoto from '../components/CompositePhoto'
import ConfirmModal from '../components/ConfirmModal'
import EmptyState from '../components/EmptyState'
import Header from '../components/Header'
import Icon from '../components/Icon'
import ReportModal from '../components/ReportModal'
import StoreBackground from '../components/StoreBackground'
import Toast from '../components/Toast'
import { useMember } from '../hooks/useMember'

export default function PostDetailPage() {
  const { memberId, nickname, logout } = useMember({ required: false })
  const postId = Number(useParams().postId)

  return (
    <>
      <Header nickname={nickname} onLogout={logout} />
      {/* 다른 게시물로 이동하면 처음부터 다시 불러온다. */}
      <Detail key={postId} postId={postId} memberId={memberId} isGuest={!logout} />
    </>
  )
}

interface DetailProps {
  postId: number
  memberId?: number
  isGuest: boolean
}

/** 신고나 삭제를 확인받는 중인 대상 */
type Dialog =
  | { type: 'report'; target: ReportTarget }
  | { type: 'deletePost' }
  | { type: 'deleteComment'; commentId: number }

function Detail({ postId, memberId, isGuest }: DetailProps) {
  const navigate = useNavigate()
  const [post, setPost] = useState<PostDetail>()
  const [errorCode, setErrorCode] = useState<string>()
  const [comments, setComments] = useState<Comment[]>()
  const [dialog, setDialog] = useState<Dialog>()
  const [toast, setToast] = useState<{ message: string; isError?: boolean }>()
  const [isLiking, setIsLiking] = useState(false)
  const commentList = useRef<HTMLDivElement>(null)
  const [writtenCount, setWrittenCount] = useState(0)

  // 댓글을 쓰면 맨 아래에 붙으므로 보이도록 내린다.
  useEffect(() => {
    if (writtenCount) commentList.current?.scrollTo({ top: commentList.current.scrollHeight })
  }, [writtenCount])

  const loadPost = useCallback(
    () =>
      getPost(postId).then(setPost, (error) =>
        setErrorCode(error instanceof ApiError ? (error.code ?? 'UNKNOWN') : 'UNKNOWN'),
      ),
    [postId],
  )
  const latestLoad = useRef(0)
  const loadComments = useCallback(
    () => {
      const load = ++latestLoad.current
      return getComments(postId).then(
        // 늦게 도착한 이전 요청의 응답이 최신 목록을 덮어쓰지 않게 한다.
        (data) => load === latestLoad.current && setComments(data.comments),
        () => setToast({ message: '댓글을 불러오지 못했어요.', isError: true }),
      )
    },
    [postId],
  )

  useEffect(() => {
    loadPost()
    loadComments()
  }, [loadPost, loadComments])

  useEffect(() => {
    if (!toast) return
    const timer = setTimeout(() => setToast(undefined), 3000)
    return () => clearTimeout(timer)
  }, [toast])

  /** 로그인이 필요한 동작의 공통 실패 처리 */
  const fail = (error: unknown, message: string) => {
    if (error instanceof ApiError && error.status === 401) navigate('/login')
    else setToast({ message, isError: true })
  }

  if (errorCode) {
    const isHidden = errorCode === 'POST404_1'
    const isMissing = errorCode === 'POST404'

    return (
      <main className="py-32">
        <EmptyState
          pose={isHidden || isMissing ? 'confused' : 'sad'}
          title={
            isHidden
              ? '신고가 많이 들어와\n숨겨진 게시물이에요.'
              : isMissing
                ? '페이지를 찾을 수 없어요.'
                : '잠시 문제가 생겼어요.'
          }
          description={
            isHidden ? undefined : isMissing ? '주소를 다시 확인해 주세요.' : '다시 시도해 주세요.'
          }
          action={<Button onClick={() => navigate('/community')}>커뮤니티로 가기</Button>}
        />
      </main>
    )
  }

  if (!post) return <p className="py-40 text-center text-neutral-600">불러오는 중...</p>

  const isMine = post.writer.memberId === memberId
  const title = `${post.snack.name}상`

  const toggleLike = async () => {
    if (isGuest) return navigate('/login')
    setIsLiking(true)
    try {
      const result = await setLike(postId, !post.liked)
      setPost({ ...post, ...result })
    } catch (error) {
      // 다른 탭에서 이미 누르거나 취소했으면 서버 상태를 다시 읽는다.
      if (error instanceof ApiError && (error.code === 'LIKE409' || error.code === 'LIKE404')) {
        await loadPost()
      } else {
        fail(error, '좋아요를 반영하지 못했어요. 다시 시도해 주세요.')
      }
    }
    setIsLiking(false)
  }

  const openReport = (target: ReportTarget) => {
    if (isGuest) navigate('/login')
    else setDialog({ type: 'report', target })
  }

  return (
    <StoreBackground>
      <div className="min-h-[calc(100vh-80px)] pt-12 pb-20">
        <main className="mx-auto flex h-[754px] w-[1280px] gap-14 rounded-xl border border-primary-200 bg-white p-[31px]">
          <CompositePhoto
            src={post.resultImageUrl}
            alt={`${post.writer.nickname} 님의 ${title} 합성 사진`}
            className="h-[690px] w-[600px] shrink-0 rounded-xl"
          />
          <div className="flex min-w-0 grow flex-col">
            <p className="mt-0.5 text-neutral-600">{post.writer.nickname}</p>
            <h1 className="mt-1.5 text-display">{title}</h1>
            <p className="mt-3 break-words">{post.content}</p>
            <div className="mt-6 flex items-center gap-5">
              <button
                type="button"
                aria-pressed={post.liked}
                disabled={isLiking}
                onClick={toggleLike}
                className={`flex h-13 items-center gap-2.5 rounded-lg border-2 px-[23px] ${
                  post.liked
                    ? 'border-red-500 bg-red-100 text-red-500'
                    : 'border-primary-300 bg-white hover:bg-primary-100'
                }`}
              >
                <Icon name={post.liked ? 'heartFilled' : 'heart'} size={20} />
                좋아요 {post.likeCount}
              </button>
              {isMine ? (
                <TextButton isDanger onClick={() => setDialog({ type: 'deletePost' })}>
                  삭제
                </TextButton>
              ) : (
                // 내 정보를 불러오기 전에는 내 글인지 알 수 없어 비워 둔다.
                (isGuest || memberId !== undefined) && (
                  <TextButton onClick={() => openReport({ type: 'posts', id: postId })}>
                    신고
                  </TextButton>
                )
              )}
            </div>

            <h2 className="mt-13 text-heading">댓글 {comments?.length ?? post.commentCount}</h2>
            <div ref={commentList} className="mt-3 min-h-0 grow overflow-y-auto">
              {comments?.length === 0 && (
                <p className="rounded-lg bg-neutral-100 py-10 text-center">
                  아직 댓글이 없어요. 첫 댓글을 남겨 보세요!
                </p>
              )}
              <ul className="flex flex-col gap-3">
                {comments?.map((comment) => (
                  <li
                    key={comment.commentId}
                    className={`rounded-lg px-[18px] py-3.5 ${comment.isMine ? 'bg-primary-100' : 'bg-neutral-100'}`}
                  >
                    <div className="flex items-center gap-2 text-caption">
                      <span>{comment.nickname}</span>
                      <time dateTime={comment.createdAt} className="grow text-neutral-600">
                        {timeAgo(comment.createdAt)}
                      </time>
                      {comment.isMine ? (
                        <TextButton
                          isDanger
                          onClick={() =>
                            setDialog({ type: 'deleteComment', commentId: comment.commentId })
                          }
                        >
                          삭제
                        </TextButton>
                      ) : (
                        <TextButton
                          onClick={() => openReport({ type: 'comments', id: comment.commentId })}
                        >
                          신고
                        </TextButton>
                      )}
                    </div>
                    <p className="mt-1.5 break-words">{comment.content}</p>
                  </li>
                ))}
              </ul>
            </div>

            <CommentForm
              onSubmit={async (content) => {
                if (isGuest) {
                  navigate('/login')
                  return false
                }
                try {
                  await createComment(postId, content)
                } catch (error) {
                  fail(error, '댓글을 등록하지 못했어요. 다시 시도해 주세요.')
                  return false
                }
                await loadComments()
                setWrittenCount((count) => count + 1)
                return true
              }}
            />
          </div>
        </main>
      </div>

      {dialog?.type === 'report' && (
        <ReportModal
          onClose={() => setDialog(undefined)}
          onSubmit={async (reason) => {
            const { target } = dialog
            try {
              await report(target, reason)
              setToast({ message: '신고가 접수됐어요.' })
            } catch (error) {
              if (error instanceof ApiError && error.code === 'REPORT409') {
                const name = target.type === 'posts' ? '게시물' : '댓글'
                setToast({ message: `이미 신고한 ${name}이에요.` })
              } else {
                fail(error, '신고하지 못했어요. 다시 시도해 주세요.')
              }
            }
            setDialog(undefined)
          }}
        />
      )}
      {dialog?.type === 'deletePost' && (
        <ConfirmModal
          title="이 게시물을 삭제할까요?"
          onClose={() => setDialog(undefined)}
          onConfirm={async () => {
            await deletePost(postId)
            navigate('/community', { replace: true })
          }}
        >
          {'사진과 함께 좋아요, 댓글도 모두 사라져요.\n삭제하면 되돌릴 수 없어요.'}
        </ConfirmModal>
      )}
      {dialog?.type === 'deleteComment' && (
        <ConfirmModal
          title="이 댓글을 삭제할까요?"
          onClose={() => setDialog(undefined)}
          onConfirm={async () => {
            await deleteComment(dialog.commentId)
            setDialog(undefined)
            await loadComments()
          }}
        >
          삭제하면 되돌릴 수 없어요.
        </ConfirmModal>
      )}
      {toast && (
        <div className="fixed bottom-9 left-1/2 -translate-x-1/2">
          <Toast variant={toast.isError ? 'error' : 'success'}>{toast.message}</Toast>
        </div>
      )}
    </StoreBackground>
  )
}

interface TextButtonProps {
  isDanger?: boolean
  onClick: () => void
  children: string
}

function TextButton({ isDanger = false, onClick, children }: TextButtonProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`text-caption underline ${isDanger ? 'text-red-500' : 'text-neutral-600'}`}
    >
      {children}
    </button>
  )
}

/** onSubmit이 true를 돌려주면 입력을 비운다. */
function CommentForm({ onSubmit }: { onSubmit: (content: string) => Promise<boolean> }) {
  const [content, setContent] = useState('')
  const [isPending, setIsPending] = useState(false)
  const canSubmit = content.trim() !== '' && !isPending

  const submit = async (event: FormEvent) => {
    event.preventDefault()
    if (!canSubmit) return
    setIsPending(true)
    if (await onSubmit(content.trim())) setContent('')
    setIsPending(false)
  }

  return (
    <form onSubmit={submit} className="mt-4">
      <label htmlFor="comment">댓글 쓰기</label>
      <div className="relative mt-2">
        <input
          id="comment"
          value={content}
          maxLength={500}
          autoComplete="off"
          placeholder="댓글을 입력하세요"
          readOnly={isPending}
          onChange={(event) => setContent(event.target.value)}
          className="h-12 w-full rounded-lg border-2 border-neutral-200 pr-24 pl-3.5 outline-none placeholder:text-neutral-600 focus:border-primary-500"
        />
        <button
          type="submit"
          disabled={!canSubmit}
          className="absolute top-1.5 right-1.5 h-9 rounded-lg bg-primary-500 px-[23px] text-white disabled:bg-neutral-200 disabled:text-neutral-600"
        >
          등록
        </button>
      </div>
    </form>
  )
}

/** 서버 시각에는 시간대가 없어 브라우저의 시간대로 읽는다. */
function timeAgo(iso: string) {
  const minutes = Math.floor((Date.now() - new Date(iso).getTime()) / 60_000)
  if (minutes < 1) return '방금'
  if (minutes < 60) return `${minutes}분 전`
  if (minutes < 60 * 24) return `${Math.floor(minutes / 60)}시간 전`
  return `${Math.floor(minutes / 60 / 24)}일 전`
}
