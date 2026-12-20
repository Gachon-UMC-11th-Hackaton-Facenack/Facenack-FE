import Button from '../Button'
import mascot3d from '../../assets/mascot/3D.svg'
import type { TermsType } from '../../data/terms'
import Reveal from './Reveal'

interface FinalSectionProps {
  onEnter: () => void
  /** 약관·개인정보 처리방침 모달을 연다. (모달은 페이지에서 그린다.) */
  onOpenTerms: (type: Extract<TermsType, 'service' | 'privacy'>) => void
}

/** 6 마지막 안내 */
export default function FinalSection({ onEnter, onOpenTerms }: FinalSectionProps) {
  return (
    <section
      aria-labelledby="onboarding-final-title"
      className="flex min-h-[700px] flex-col bg-[#00313F] text-white"
    >
      <div className="flex flex-1 flex-col items-center justify-center gap-8 px-5 py-16 text-center break-keep">
        <Reveal variant="pop">
          <img src={mascot3d} alt="" aria-hidden="true" width={240} height={240} className="size-[240px] max-w-full" />
        </Reveal>
        <Reveal delay={120}>
          <h2
            id="onboarding-final-title"
            className="text-[32px] leading-10 sm:text-[44px] sm:leading-[56px] lg:text-[56px] lg:leading-[70px]"
          >
            내 과자상, 지금 확인해 볼까요?
          </h2>
        </Reveal>
        <div className="flex w-full flex-col items-center gap-4">
          {/* 위에서 톡 내려앉은 뒤, 버튼 둘레의 링이 은은하게 퍼지며 클릭을 유도한다. */}
          <Reveal variant="drop" delay={280} className="w-[480px] max-w-full">
            <div className="onb-cta">
              <Button
                onClick={onEnter}
                className="!h-16 w-full !rounded-full !text-[24px] !leading-8 sm:!h-20 sm:!text-[32px] sm:!leading-10"
              >
                편의점 입장하기
              </Button>
            </div>
          </Reveal>
          <Reveal delay={440}>
            <p className="text-caption">얼굴 사진은 동의를 받은 뒤에만 찍어요.</p>
          </Reveal>
        </div>
      </div>

      <div className="flex justify-center gap-7 px-5 pb-7 text-caption text-[#BFD8DC]">
        <button
          type="button"
          onClick={() => onOpenTerms('service')}
          className="hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
        >
          서비스 이용약관
        </button>
        <button
          type="button"
          onClick={() => onOpenTerms('privacy')}
          className="hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
        >
          개인정보 처리방침
        </button>
      </div>
    </section>
  )
}
