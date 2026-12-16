import { Link } from 'react-router'
import CompositePhoto from './CompositePhoto'
import DeleteButton from './DeleteButton'
import Icon from './Icon'

interface PostCardProps {
  to: string
  imageUrl: string
  title: string
  nickname: string
  likeCount: number
  commentCount: number
  /** 넘기면 사진 위에 삭제 버튼이 나타난다. (내 게시물) */
  onDelete?: () => void
}

export default function PostCard({
  to,
  imageUrl,
  title,
  nickname,
  likeCount,
  commentCount,
  onDelete,
}: PostCardProps) {
  return (
    <article className="relative">
      <Link
        to={to}
        className="block overflow-hidden rounded-xl border border-neutral-200 bg-white hover:border-primary-400 active:border-primary-500 active:bg-primary-100"
      >
        <CompositePhoto
          src={imageUrl}
          alt={`${nickname} 님의 ${title} 합성 사진`}
          className="aspect-square w-full"
        />
        <div className="px-4 pt-3 pb-4">
          <h3 className="truncate text-heading">{title}</h3>
          <div className="flex items-center justify-between gap-3 text-caption">
            <span className="truncate text-neutral-600">{nickname}</span>
            <span className="flex shrink-0 gap-3">
              <span className="flex items-center gap-1">
                <Icon name="heart" size={18} />
                <span className="sr-only">좋아요</span>
                {likeCount}
              </span>
              <span className="flex items-center gap-1">
                <Icon name="comment" size={18} />
                <span className="sr-only">댓글</span>
                {commentCount}
              </span>
            </span>
          </div>
        </div>
      </Link>
      {onDelete && (
        <DeleteButton
          onClick={onDelete}
          aria-label={`${title} 게시물 삭제`}
          className="absolute top-3 right-3"
        />
      )}
    </article>
  )
}
