import Button from '../Button'
import convenienceStore from '../../assets/onboarding/convenience-store.svg'
import Reveal from './Reveal'

interface HeroSectionProps {
  onEnter: () => void
}

/** 1 편의점 앞 */
export default function HeroSection({ onEnter }: HeroSectionProps) {
  return (
    <section
      aria-labelledby="onboarding-hero-title"
      className="mx-auto flex w-full max-w-[1440px] flex-col items-center gap-8 px-5 pt-10 pb-20 sm:px-10 min-[1440px]:px-[120px]"
    >
      <div className="flex flex-col items-center gap-2 text-center break-keep">
        <Reveal>
          <p className="text-body text-primary-600">AI가 관상을 보고 찾아 주는 나의 과자</p>
        </Reveal>
        <Reveal delay={90}>
          <h1
            id="onboarding-hero-title"
            className="text-[32px] leading-10 text-neutral-900 sm:text-[48px] sm:leading-[48px]"
          >
            내 얼굴은 무슨 과자상일까?
          </h1>
        </Reveal>
        {/* 스펙의 '28px'는 줄 높이로 보여 heading 토큰(18/28)을 쓴다. 피그마 확인 후 바뀌면 이 줄만 고친다. */}
        <Reveal delay={180}>
          <p className="text-heading text-neutral-700">얼굴을 찍으면 나와 닮은 과자를 찾아 드려요</p>
        </Reveal>
      </div>

      <Reveal variant="wave" delay={280} className="w-full max-w-[1000px]">
        <img
          src={convenienceStore}
          alt="불이 켜진 페이스낵 편의점. 앞에 ‘얼굴 찍고 과자상 찾기!’ 안내판이 서 있어요."
          width={1000}
          height={470}
          decoding="async"
          className="aspect-[1000/470] w-full max-w-[1000px] rounded-xl bg-neutral-200 object-cover"
        />
      </Reveal>

      <Reveal variant="tag" delay={460} className="flex flex-col items-center gap-8">
        <Button onClick={onEnter} className="w-[320px] max-w-full !rounded-2xl">
          편의점 입장하기
        </Button>
        <div className="flex flex-col items-center gap-1 text-neutral-600" aria-hidden="true">
          <span className="text-caption">아래로 내려 더 보기</span>
          <svg width="12" height="6" viewBox="0 0 12 6" fill="none" className="onb-bounce">
            <path
              d="M1.25 1.25 6 4.75l4.75-3.5"
              stroke="currentColor"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </div>
      </Reveal>
    </section>
  )
}
