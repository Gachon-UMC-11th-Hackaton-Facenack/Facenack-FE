import { useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router'
import bronzeCrown from '../assets/crown/bronze.webp'
import goldCrown from '../assets/crown/gold.webp'
import silverCrown from '../assets/crown/silver.webp'
import Badge from '../components/Badge'
import Button from '../components/Button'
import CompositePhoto from '../components/CompositePhoto'
import Header from '../components/Header'
import Mascot from '../components/Mascot'
import StoreBackground from '../components/StoreBackground'
import Toast from '../components/Toast'
import { mockResult } from '../mocks/result'

type Result = typeof mockResult

export default function ResultPage() {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  // TODO: 결과 API로 교체한다. ?rare는 레어 화면 확인용이다.
  const result: Result = { ...mockResult, isRare: searchParams.has('rare') }
  const [isPosted, setIsPosted] = useState(false)

  return (
    <>
      {/* TODO: 로그인 기능이 생기면 로그아웃을 연결한다. */}
      <Header nickname={result.nickname} onLogout={() => {}} />
      <StoreBackground variant="plain">
        <div className="min-h-[calc(100vh-80px)] pt-12 pb-20">
          <main className="mx-auto flex w-[1280px] gap-10 rounded-xl border border-primary-200 bg-white p-[31px]">
            <PhotoPanel result={result} />
            <div className="flex grow flex-col gap-[22px]">
              <div className="flex flex-col items-start gap-1">
                {result.isRare && <Badge variant="rare">레어</Badge>}
                <p className="text-neutral-600">{result.nickname} 님은</p>
                <h1 className="text-display">{result.title}</h1>
              </div>
              <Ranking ranking={result.ranking} />
              <section>
                <h2 className="text-heading">이 과자가 뽑힌 이유</h2>
                <ul className="mt-3 grid grid-cols-3 gap-2.5">
                  {result.reasons.map(({ title, description }) => (
                    <li key={title} className="rounded-xl bg-neutral-100 px-5 py-[18px]">
                      <h3>{title}</h3>
                      <p className="mt-1.5 text-caption whitespace-pre-line text-neutral-600">
                        {description}
                      </p>
                    </li>
                  ))}
                </ul>
              </section>
              <TasteComment comments={result.comments} isRare={result.isRare} />
              <div className="grid grid-cols-2 gap-3">
                {isPosted ? (
                  <Button onClick={() => navigate('/community')}>커뮤니티에서 보기</Button>
                ) : (
                  // TODO: 게시 동의 모달(화면 07)을 거쳐 게시 API를 호출한다.
                  <Button onClick={() => setIsPosted(true)}>커뮤니티에 올리기</Button>
                )}
                <Button variant="secondary" onClick={() => navigate('/face')}>
                  다시 찍기
                </Button>
              </div>
            </div>
          </main>
        </div>
      </StoreBackground>
    </>
  )
}

interface PhotoProps {
  src: string | null
  alt: string
  className: string
}

/** 사진이 없으면 같은 크기의 회색 칸을 보여준다. */
function Photo({ src, alt, className }: PhotoProps) {
  if (src) return <CompositePhoto src={src} alt={alt} className={className} />

  return (
    <div
      className={`flex items-center justify-center bg-neutral-200 text-caption text-neutral-600 ${className}`}
    >
      {alt}
    </div>
  )
}

function PhotoPanel({ result }: { result: Result }) {
  const [isSaveFailed, setIsSaveFailed] = useState(false)

  const saveImage = async () => {
    if (!result.compositeUrl) return
    setIsSaveFailed(false)
    try {
      const response = await fetch(result.compositeUrl)
      if (!response.ok) throw new Error(`이미지 요청 실패: ${response.status}`)
      const blob = await response.blob()
      const url = URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = url
      link.download = `${result.title}.${blob.type.split('/')[1]}`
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
      className="flex w-[460px] shrink-0 flex-col items-center justify-between rounded-2xl bg-primary-100 p-7"
    >
      <div className="relative grid w-full grid-cols-2 gap-7">
        <figure className="flex flex-col items-center gap-3">
          <figcaption className="rounded-lg bg-primary-500 px-[22px] py-2.5 text-white">
            내 얼굴
          </figcaption>
          <div className="size-[188px] rounded-xl bg-white p-1.5">
            <Photo src={result.facePhotoUrl} alt="촬영한 내 사진" className="size-full rounded-lg" />
          </div>
        </figure>
        <figure className="flex flex-col items-center gap-3">
          <figcaption className="rounded-lg bg-white px-[22px] py-2.5">실제 과자</figcaption>
          <div className="size-[188px] rounded-xl bg-white p-1.5">
            <Photo
              src={result.ranking[0].imageUrl}
              alt={result.ranking[0].name}
              className="size-full rounded-lg"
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
        <Photo
          src={result.compositeUrl}
          alt={`${result.nickname} 님의 ${result.title} 합성 사진`}
          className="size-[376px] rounded-2xl"
        />
        <span className="absolute top-0 left-0 size-[376px] rounded-2xl border-10 border-white" />
        <p className="absolute bottom-[18px] left-1/2 -translate-x-1/2 rounded-lg bg-white px-10 py-3.5 text-title-l whitespace-nowrap">
          {result.title}
        </p>
      </div>

      <button
        type="button"
        onClick={saveImage}
        disabled={!result.compositeUrl}
        className="flex h-13 w-full items-center justify-center gap-2 rounded-lg bg-white text-primary-600 disabled:text-neutral-600"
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

function Ranking({ ranking }: { ranking: Result['ranking'] }) {
  return (
    <section className="rounded-xl border-2 border-primary-200 p-5">
      <h2 className="text-heading">닮은 과자 순위</h2>
      <ol className="mt-[30px] flex items-end gap-3">
        {ranking.map(({ name, imageUrl, percent }, index) => {
          const { crown, card } = RANK_STYLES[index]
          const isFirst = index === 0

          return (
            <li
              key={name}
              className={`relative flex flex-1 flex-col items-center rounded-lg pt-[30px] pb-4 ${card}`}
            >
              <span className="absolute top-3 left-4">{index + 1}위</span>
              <img
                src={crown}
                alt=""
                className={`absolute ${isFirst ? '-top-[46px] size-18' : '-top-[38px] size-16'}`}
              />
              <Photo
                src={imageUrl}
                alt=""
                className={`rounded-lg ${isFirst ? 'size-28' : 'size-22'}`}
              />
              <span className={`my-2 ${isFirst ? 'text-heading' : ''}`}>{name}</span>
              <span
                className={`rounded-sm px-4 py-1 ${isFirst ? 'bg-primary-500 text-white' : 'bg-white'}`}
              >
                {percent}%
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
  comments: Result['comments']
  isRare: boolean
}

function TasteComment({ comments, isRare }: TasteCommentProps) {
  const [taste, setTaste] = useState<keyof typeof comments>('mild')
  const isMild = taste === 'mild'

  return (
    <div className="flex items-center gap-[18px]">
      <Mascot pose={isRare ? 'proud' : 'default'} size={112} />
      <div
        className={`relative flex h-22 grow items-center gap-5 rounded-xl px-6 ${isMild ? 'bg-primary-100' : 'bg-pink-100'}`}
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
                className={`h-10 rounded-lg border px-[19px] ${taste === value ? selected : unselected}`}
              >
                {label}
              </button>
            )
          })}
        </div>
        <span className={`h-12 w-px shrink-0 ${isMild ? 'bg-primary-300' : 'bg-red-500'}`} />
        <p aria-live="polite">{comments[taste]}</p>
      </div>
    </div>
  )
}
