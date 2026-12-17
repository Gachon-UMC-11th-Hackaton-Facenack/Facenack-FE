import { Link } from 'react-router'
import CompositePhoto from './CompositePhoto'
import DeleteButton from './DeleteButton'
import Badge from './Badge'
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
  /** 좋아요순 1위에 쓰는 큰 카드. 높이는 놓인 칸에 맞춘다. */
  featured?: boolean
}

export default function PostCard({
  to,
  imageUrl,
  title,
  nickname,
  likeCount,
  commentCount,
  onDelete,
  featured = false,
}: PostCardProps) {
  const iconSize = featured ? 22 : 18
  return (
    <article className="relative">
      <Link
        to={to}
        className={`overflow-hidden rounded-xl border hover:border-primary-400 active:border-primary-500 ${
          featured
            ? 'flex h-full flex-col border-primary-100 bg-primary-100 p-[15px]'
            : 'block border-neutral-200 bg-white active:bg-primary-100'
        }`}
      >
        <CompositePhoto
          src={imageUrl}
          alt={`${nickname} 님의 ${title} 합성 사진`}
          className={featured ? 'h-0 min-h-[564px] w-full grow rounded-lg' : 'aspect-square w-full'}
        />
        {featured && (
          <span className="absolute top-[34px] left-[34px]">
            <Badge variant="rank">1위</Badge>
          </span>
        )}
        <div className={featured ? 'px-2.5 pt-4' : 'px-4 pt-3 pb-4'}>
          <h3 className={`truncate ${featured ? 'text-title-m' : 'text-heading'}`}>{title}</h3>
          <div
            className={`flex items-center justify-between gap-3 ${featured ? '' : 'text-caption'}`}
          >
            <span className="truncate text-neutral-600">{nickname}</span>
            <span className="flex shrink-0 gap-3">
              <span className="flex items-center gap-1">
                <Icon name="heart" size={iconSize} />
                <span className="sr-only">좋아요</span>
                {likeCount}
              </span>
              <span className="flex items-center gap-1">
                <Icon name="comment" size={iconSize} />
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
