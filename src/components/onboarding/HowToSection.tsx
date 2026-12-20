import kiosk from '../../assets/onboarding/Kiosk.svg'
import { useParallax } from '../../hooks/useParallax'
import Reveal from './Reveal'

const STEPS = [
  { title: '얼굴을 찍어요', description: '카메라를 보고 촬영 버튼만 누르면 돼요.' },
  { title: 'AI가 닮은 과자를 골라요', description: '얼굴형과 머리 모양, 눈매를 살펴봐요.' },
  { title: '과자가 된 내 얼굴을 받아요', description: '왜 이 과자인지 이유도 함께 알려 드려요.' },
] as const

interface HowToSectionProps {
  /** 키오스크의 ‘촬영하기’ 버튼. 1 편의점 앞의 ‘편의점 입장하기’와 같은 동작을 넘긴다. */
  onCapture: () => void
}

/** 2 이용 방법 */
export default function HowToSection({ onCapture }: HowToSectionProps) {
  const parallaxRef = useParallax(14)

  return (
    <section aria-labelledby="onboarding-howto-title" className="bg-primary-100">
      <div className="mx-auto flex w-full max-w-[1440px] flex-col items-center justify-between gap-12 px-5 py-16 sm:px-10 xl:flex-row xl:px-16 min-[1440px]:p-[120px]">
        <div className="flex w-full flex-col gap-12 break-keep xl:w-auto">
          <Reveal>
            <h2
              id="onboarding-howto-title"
              className="text-[32px] leading-10 text-neutral-900 sm:text-[48px] sm:leading-[48px]"
            >
              키오스크 앞에서
              <br />
              한 장만 찍으세요
            </h2>
          </Reveal>
          <ol className="flex flex-col gap-8">
            {STEPS.map((step, index) => (
              <Reveal as="li" key={step.title} delay={140 + index * 140} className="flex gap-5">
                <span
                  aria-hidden="true"
                  className="flex size-10 shrink-0 items-center justify-center rounded-full bg-primary-500 text-white"
                >
                  {index + 1}
                </span>
                <div className="flex flex-col gap-1 pt-1.5">
                  <h3 className="text-heading text-neutral-900">{step.title}</h3>
                  <p className="text-body text-neutral-700">{step.description}</p>
                </div>
              </Reveal>
            ))}
          </ol>
        </div>

        {/* 시차(바깥) > 등장(안쪽) > 이미지 틀. 버튼은 이미지와 함께 움직이므로 좌표 비율이 그대로 맞는다. */}
        <div ref={parallaxRef} className="onb-parallax w-full max-w-[620px] shrink-0">
          <Reveal variant="slide-scale" delay={200}>
            {/* 620×560. ‘촬영하기’ 버튼은 SVG에 그려져 있어 같은 자리에 투명한 실제 버튼을 덮는다. */}
            <div className="relative aspect-[620/560] w-full max-w-[620px] shrink-0 overflow-hidden rounded-xl bg-neutral-200">
              <img
                src={kiosk}
                alt="편의점 키오스크 화면에 얼굴 위치를 맞추는 안내선과 ‘촬영하기’ 버튼이 보여요."
                width={620}
                height={560}
                decoding="async"
                className="h-full w-full object-cover"
              />
              <button
                type="button"
                aria-label="촬영하기"
                onClick={onCapture}
                // SVG 기준 좌표 (240, 333) 크기 170×44 를 비율로 환산했다.
                style={{ left: '38.7%', top: '59.5%', width: '27.5%', height: '7.9%' }}
                className="absolute rounded-full hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-700"
              />
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  )
}
