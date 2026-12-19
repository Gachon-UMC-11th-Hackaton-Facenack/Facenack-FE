import type { ReactNode } from 'react'
import Button from './Button'
import Header from './Header'
import Mascot, { type MascotProps } from './Mascot'

interface AnalysisFailureLayoutProps {
  pose: MascotProps['pose']
  title: string
  /** 제목 칸 최소 높이(px). 05-2는 두 줄(72), 05-1은 한 줄(36)이다. */
  titleMinHeight: number
  description: string
  /** 설명 칸 최소 높이(px). 05-1은 최대 3줄(72), 05-2는 한 줄(24)이다. */
  descriptionMinHeight: number
  action: ReactNode
  nickname?: string
  onLogout?: () => void
}

/** 05-1 / 05-2 공통: 실패 화면만 보여 준다. 대체 결과나 06 폴백은 두지 않는다. */
export default function AnalysisFailureLayout({
  pose,
  title,
  titleMinHeight,
  description,
  descriptionMinHeight,
  action,
  nickname,
  onLogout,
}: AnalysisFailureLayoutProps) {
  return (
    <>
      <Header bordered nickname={nickname} onLogout={onLogout} />
      <main className="flex min-h-[820px] flex-col items-center justify-center gap-8 overflow-x-hidden px-4 sm:px-20">
        <Mascot pose={pose} size={240} className="block max-w-full" />
        <div role="alert" className="flex w-[640px] max-w-full flex-col items-center gap-2 text-center">
          <h1
            className="w-full text-title-l break-keep text-neutral-900"
            style={{ minHeight: titleMinHeight }}
          >
            {title}
          </h1>
          <p className="w-full text-body text-neutral-600" style={{ minHeight: descriptionMinHeight }}>
            {description}
          </p>
        </div>
        {action}
      </main>
    </>
  )
}

/** Primary/Default 버튼(radius-2xl, 12px 24px). 가로는 글자에 맞춘다(Hug). */
export function FailureButton({ onClick, children }: { onClick: () => void; children: ReactNode }) {
  return (
    <Button className="rounded-2xl!" onClick={onClick} autoFocus>
      {children}
    </Button>
  )
}
