import Button from './Button'
import Header from './Header'
import Mascot from './Mascot'
import type { AnalysisStageConfig } from '../types/analysis'

export interface AnalysisLoadingLayoutProps {
  config: AnalysisStageConfig
  /** 0~100. 진행 바의 채움 너비로 쓴다. */
  progress: number
  onCancel: () => void
  nickname?: string
  onLogout?: () => void
}

/** 05 분석 중 공통 뼈대. 단계마다 달라지는 값은 config로만 받는다. */
export default function AnalysisLoadingLayout({
  config: { pose, bundleWidth, title, subtitle },
  progress,
  onCancel,
  nickname,
  onLogout,
}: AnalysisLoadingLayoutProps) {
  return (
    <>
      {/* '과자상 보기'는 /face/* 아래라 NavItem이 알아서 선택 상태가 된다. */}
      <Header bordered nickname={nickname} onLogout={onLogout} />
      <main className="flex min-h-[820px] items-center justify-center overflow-x-hidden px-4 sm:px-20">
        {/* 본문 > 분석 중: Flow Vertical, gap 24, padding 16 */}
        <div className="flex max-w-full flex-col items-center gap-6 p-4">
          <div
            role="status"
            className="flex max-w-full flex-col items-center text-center"
            style={{ width: bundleWidth }}
          >
            <Mascot pose={pose} size={240} className="block max-w-full" />
            {/* 마스코트 아래 여백·문구 간격은 시안(본문.svg) 픽셀에 맞췄다. */}
            <h1 className="mt-[42px] text-title-l break-keep text-neutral-900">{title}</h1>
            <p className="mt-[11px] min-h-6 text-body text-neutral-600">{subtitle}</p>
          </div>

          <div className="flex w-[344px] max-w-full flex-col items-center gap-7 sm:w-[440px]">
            <div
              role="progressbar"
              aria-label="분석 진행률"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={progress}
              className="h-3.5 w-full rounded-full bg-primary-100"
            >
              {/* 진행률은 0.5초마다 갱신되므로 같은 시간 동안 일정한 속도로 따라가게 해 끊겨 보이지 않게 한다. */}
              <div
                className="h-3.5 min-w-3.5 rounded-full bg-primary-500 transition-[width] duration-500 ease-linear motion-reduce:transition-none"
                style={{ width: `${progress}%` }}
              />
            </div>
            <Button variant="secondary" className="rounded-2xl!" onClick={onCancel}>
              취소
            </Button>
          </div>
        </div>
      </main>
    </>
  )
}
