import type { ReactNode } from 'react'
import plain from '../assets/background/plain.svg'
import storeLong from '../assets/background/store-long.svg'
import store from '../assets/background/store.svg'

const VARIANTS = {
  /** 바닥이 보이는 한 화면 높이 (820px) */
  short: { image: store, minHeight: 820 },
  /** 세로로 긴 목록 화면 (2100px) */
  long: { image: storeLong, minHeight: undefined },
  /** 진열대 없이 차양만 있는 배경 (1100px) */
  plain: { image: plain, minHeight: undefined },
}

interface StoreBackgroundProps {
  variant?: keyof typeof VARIANTS
  children?: ReactNode
}

export default function StoreBackground({ variant = 'short', children }: StoreBackgroundProps) {
  const { image, minHeight } = VARIANTS[variant]

  return (
    <div
      className="bg-[#fafdf6] bg-top bg-no-repeat"
      style={{
        backgroundImage: `url("${image}")`,
        backgroundSize: 'max(100%, 1440px) auto',
        minHeight,
      }}
    >
      {children}
    </div>
  )
}
