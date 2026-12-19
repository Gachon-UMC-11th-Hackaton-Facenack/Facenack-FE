import { useState } from 'react'
import { Navigate, useLocation, useNavigate, useSearchParams } from 'react-router'
import { tokenStorage } from '../api/client'
import type { Generation } from '../api/generation'
import { createPost } from '../api/post'
import bronzeCrown from '../assets/crown/bronze.svg'
import goldCrown from '../assets/crown/gold.svg'
import silverCrown from '../assets/crown/silver.svg'
import rareRays from '../assets/rare/rays.svg'
import rareSparkles from '../assets/rare/sparkles.svg'
import Badge from '../components/Badge'
import Button from '../components/Button'
import CompositePhoto from '../components/CompositePhoto'
import Header from '../components/Header'
import Mascot from '../components/Mascot'
import PostModal from '../components/PostModal'
import StoreBackground from '../components/StoreBackground'
import Toast from '../components/Toast'
import { useMember } from '../hooks/useMember'
import { mockGeneration } from '../mocks/generation'

/** 촬영 화면에서 navigate('/face/result', { state })로 넘긴다. */
export interface ResultPageState {
  generation: Generation
  /** 촬영한 사진의 object URL. 서버에 저장하지 않으므로 새로고침하면 사라진다. */
  facePhotoUrl?: string
}

export default function ResultPage() {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const { nickname, logout } = useMember()
  const [isPosted, setIsPosted] = useState(false)
  const [isPostModalOpen, setIsPostModalOpen] = useState(false)
  const state = useLocation().state as ResultPageState | null
  const generation = state?.generation ?? (import.meta.env.DEV ? mockGeneration : null)
  // 개발 서버에서는 ?rare로도 레어 화면을 확인할 수 있다.
  const isRare = generation?.snack.snackGrade === 'RARE' || (import.meta.env.DEV && searchParams.has('rare'))

  // 로그아웃한 뒤 뒤로 가기로 돌아와도 결과 사진이 보이지 않게 한다.
  if (!tokenStorage.get() && (state || !import.meta.env.DEV)) {
    return <Navigate to="/login" replace />
  }
  if (!generation) return <Navigate to="/face" replace />

  const title = `${generation.snack.name}상`

  return (
    <>
      <Header nickname={nickname} onLogout={logout} />
      <StoreBackground variant="plain">
        <div className="min-h-[calc(100vh-80px)] pt-12 pb-20">
          <main className={`mx-auto flex w-[1280px] gap-10 rounded-[20px] border bg-white p-[31px] ${isRare ? 'border-gold' : 'border-primary-200'}`}>
            <PhotoPanel
              title={title}
              snack={generation.snack}
              facePhotoUrl={state?.facePhotoUrl}
              isRare={isRare}
              compositeUrl={generation.resultImageUrl}
            />
            <div className="flex grow flex-col gap-[22px]">
              <div className="flex flex-col items-start gap-1">
                {isRare && <Badge variant="rare">레어</Badge>}
                <p className="min-h-6 text-neutral-600">{nickname && `${nickname} 님은`}</p>
                <h1 className="text-display">{title}</h1>
              </div>
              <Ranking rankings={generation.rankings} snack={generation.snack} isRare={isRare} />
              <section>
                <h2 className="text-heading">이 과자가 뽑힌 이유</h2>
                <ul className="mt-3 grid grid-cols-3 gap-2.5">
                  {generation.reasons.map(({ title, description }) => (
                    <li key={title} className="rounded-[20px] bg-neutral-100 px-5 py-[18px]">
                      <h3>{title}</h3>
                      <p className="mt-1.5 text-caption whitespace-pre-line text-neutral-600">
                        {description}
                      </p>
                    </li>
                  ))}
                </ul>
              </section>
              <TasteComment messages={generation.messages} isRare={isRare} />
              <div className="grid grid-cols-2 gap-3">
                {isPosted ? (
                  <Button className="rounded-3xl!" onClick={() => navigate('/community')}>
                    커뮤니티에서 보기
                  </Button>
                ) : (
                  <Button className="rounded-3xl!" onClick={() => setIsPostModalOpen(true)}>
                    커뮤니티에 올리기
                  </Button>
                )}
                <Button variant="secondary" className="rounded-3xl!" onClick={() => navigate('/face')}>
                  다시 찍기
                </Button>
              </div>
            </div>
          </main>
        </div>
      </StoreBackground>
      {isPostModalOpen && (
        <PostModal
          photoUrl={generation.resultImageUrl}
          nickname={nickname}
          onSubmit={async () => {
            // 예시 데이터는 서버에 없으므로 요청하지 않고 완료 화면만 보여준다.
            if (import.meta.env.DEV && generation === mockGeneration) return
            await createPost(generation.generationId)
          }}
          onPosted={() => setIsPosted(true)}
          onClose={() => setIsPostModalOpen(false)}
        />
      )}
    </>
  )
}

interface PhotoPanelProps {
  title: string
  snack: Generation['snack']
  facePhotoUrl?: string
  compositeUrl: string
  /** 레어 과자면 햇살 배경과 금색 장식을 보여준다. */
  isRare: boolean
}

function PhotoPanel({ title, snack, facePhotoUrl, compositeUrl, isRare }: PhotoPanelProps) {
  const [isSaveFailed, setIsSaveFailed] = useState(false)

  const saveImage = async () => {
    setIsSaveFailed(false)
    try {
      // <img>로 먼저 받은 캐시(CORS 헤더 없음)를 재사용하면 fetch가 막히므로 캐시를 건너뛴다.
      const response = await fetch(compositeUrl, { cache: 'reload' })
      if (!response.ok) throw new Error(`이미지 요청 실패: ${response.status}`)
      const blob = await response.blob()
      const url = URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = url
      link.download = `${title}.${blob.type.split('/')[1]}`
      link.click()
      URL.revokeObjectURL(url)
    } catch {
      setIsSaveFailed(true)
      setTimeout(() => setIsSaveFailed(false), 3000)
    }
  }

  return (
    <section
      aria-label="합성 결과 사진"
      className={`flex w-[460px] shrink-0 flex-col items-center justify-between rounded-3xl p-7 ${isRare ? 'bg-yellow-100 bg-cover bg-center' : 'bg-primary-100'}`}
      style={isRare ? { backgroundImage: `url("${rareRays}")` } : undefined}
    >
      <div className="relative grid w-full grid-cols-2 gap-7">
        <figure className="flex flex-col items-center gap-3">
          <figcaption className="rounded-2xl bg-primary-500 px-[22px] py-2.5 text-white">
            내 얼굴
          </figcaption>
          <div className="size-[188px] rounded-[20px] bg-white p-1.5">
            <CompositePhoto
              src={facePhotoUrl}
              alt="촬영한 내 사진"
              className="size-full rounded-2xl"
            />
          </div>
        </figure>
        <figure className="flex flex-col items-center gap-3">
          <figcaption className="rounded-2xl bg-white px-[22px] py-2.5">실제 과자</figcaption>
          <div className="size-[188px] rounded-[20px] bg-white p-1.5">
            <CompositePhoto
              src={snack.imageUrl}
              alt={snack.name}
              className="size-full rounded-2xl"
            />
          </div>
        </figure>
        <span className="absolute bottom-[72px] left-1/2 flex size-11 -translate-x-1/2 items-center justify-center rounded-full border-4 border-white bg-primary-500 text-white">
          <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            width={24}
            height={24}
            fill="none"
            stroke="currentColor"
            strokeWidth={2.6}
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M3 12h18M7 17l-4-5 4-5M17 17l4-5-4-5" />
          </svg>
        </span>
      </div>

      <div className="relative h-[420px]">
        <CompositePhoto
          src={compositeUrl}
          alt={`${title} 합성 사진`}
          className="size-[376px] rounded-3xl"
        />
        <span
          className={`absolute top-0 left-0 size-[376px] rounded-3xl border-10 ${isRare ? 'border-gold' : 'border-white'}`}
        />
        <p
          className={`absolute bottom-[18px] left-1/2 -translate-x-1/2 rounded-[20px] px-10 py-3.5 text-title-l whitespace-nowrap ${isRare ? 'bg-gold' : 'bg-white'}`}
        >
          {title}
        </p>
        {isRare && (
          <img
            src={rareSparkles}
            alt=""
            width={424}
            height={412}
            className="pointer-events-none absolute -top-[23px] -left-[28px] max-w-none"
          />
        )}
      </div>

      <button
        type="button"
        onClick={saveImage}
        disabled={!compositeUrl}
        className="flex h-13 w-full items-center justify-center gap-2 rounded-3xl bg-white text-primary-600 disabled:text-neutral-600"
      >
        <svg
          aria-hidden="true"
          viewBox="0 0 20 20"
          width={20}
          height={20}
          fill="none"
          stroke="currentColor"
          strokeWidth={2}
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M10 3.33v9.17M5.83 9.17 10 13.33l4.17-4.16M4.17 16.67h11.66" />
        </svg>
        이미지 저장
      </button>

      {isSaveFailed && (
        <div className="fixed bottom-10 left-1/2 -translate-x-1/2">
          <Toast variant="error">이미지를 저장하지 못했어요. 다시 시도해 주세요.</Toast>
        </div>
      )}
    </section>
  )
}

/** 1위부터 순서대로의 스타일. 화면에는 2위, 1위, 3위 순으로 놓인다. */
const RANK_STYLES = [
  { crown: goldCrown, card: 'order-2 bg-yellow-100' },
  { crown: silverCrown, card: 'order-1 bg-primary-100' },
  { crown: bronzeCrown, card: 'order-3 bg-pink-100' },
]

function Ranking({
  rankings,
  snack,
  isRare,
}: Pick<Generation, 'rankings' | 'snack'> & { isRare: boolean }) {
  const topThree = rankings.toSorted((a, b) => a.rank - b.rank).slice(0, 3)

  return (
    <section
      className={`rounded-[20px] border-2 p-5 ${isRare ? 'border-yellow-300' : 'border-primary-200'}`}
    >
      <h2 className="text-heading">닮은 과자 순위</h2>
      <ol className="mt-[30px] flex items-end gap-3">
        {topThree.map(({ snackId, name, similarity, packageImageUrl }, index) => {
          const { crown, card } = RANK_STYLES[index]
          const isFirst = index === 0

          return (
            <li
              key={snackId}
              className={`relative flex flex-1 flex-col items-center rounded-2xl pt-[30px] pb-4 ${card}`}
            >
              <span className="absolute top-3 left-4">{index + 1}위</span>
              <img
                src={crown}
                alt=""
                className={`absolute ${isFirst ? '-top-[31px] w-[63px]' : '-top-[24px] w-14'}`}
              />
              <CompositePhoto
                // 서버가 packageImageUrl을 아직 주지 않으면 1위만 대표 과자 사진을 쓴다.
                src={packageImageUrl ?? (snackId === snack.snackId ? snack.imageUrl : undefined)}
                alt=""
                className={`rounded-2xl ${isFirst ? 'size-28' : 'size-22'}`}
              />
              <span className={`my-2 ${isFirst ? 'text-heading' : ''}`}>{name}</span>
              <span
                className={`rounded-lg px-4 py-1 ${isFirst ? 'bg-primary-500 text-white' : 'bg-white'}`}
              >
                {similarity}%
              </span>
            </li>
          )
        })}
      </ol>
    </section>
  )
}

const TASTES = [
  { value: 'mild', label: '순한맛' },
  { value: 'spicy', label: '매운맛' },
] as const

interface TasteCommentProps {
  messages: Generation['messages']
  isRare: boolean
}

function TasteComment({ messages, isRare }: TasteCommentProps) {
  const [taste, setTaste] = useState<keyof typeof messages>('mild')
  const isMild = taste === 'mild'

  return (
    <div className="flex items-center gap-[18px]">
      <Mascot pose={isRare ? 'proud' : 'default'} size={112} />
      <div
        className={`relative flex h-22 grow items-center gap-5 rounded-[20px] px-6 ${isMild ? 'bg-primary-100' : 'bg-pink-100'}`}
      >
        <span
          aria-hidden="true"
          className={`absolute top-[33px] -left-2 h-[19px] w-3 [clip-path:polygon(0_50%,100%_0,100%_100%)] ${isMild ? 'bg-primary-100' : 'bg-pink-100'}`}
        />
        <div className="flex shrink-0 gap-2">
          {TASTES.map(({ value, label }) => {
            const selected = isMild
              ? 'border-primary-500 bg-primary-500 text-white'
              : 'border-red-500 bg-red-500 text-white'
            const unselected = `bg-white text-neutral-600 ${isMild ? 'border-primary-200' : 'border-red-500'}`

            return (
              <button
                key={value}
                type="button"
                aria-pressed={taste === value}
                onClick={() => setTaste(value)}
                className={`h-10 rounded-full border px-[19px] ${taste === value ? selected : unselected}`}
              >
                {label}
              </button>
            )
          })}
        </div>
        <span className={`h-12 w-px shrink-0 ${isMild ? 'bg-primary-300' : 'bg-red-500'}`} />
        <p aria-live="polite">{messages[taste]}</p>
      </div>
    </div>
  )
}
