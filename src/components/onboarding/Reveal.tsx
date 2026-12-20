import type { CSSProperties, ReactNode } from 'react'
import { useInView } from '../../hooks/useInView'
import './onboardingMotion.css'

export type RevealVariant = 'up' | 'left' | 'right' | 'pop' | 'drop' | 'tag' | 'slide-scale' | 'wave'

interface RevealProps {
  /** 목록 항목(<ol>/<ul> 안)에서는 'li'로 쓴다. */
  as?: 'div' | 'li'
  variant?: RevealVariant
  /** 등장 지연(ms). 순차(stagger) 효과는 항목마다 다른 값을 넘겨 만든다. */
  delay?: number
  className?: string
  children: ReactNode
}

/** 뷰포트에 처음 들어올 때 한 번만 등장하는 래퍼. 모션 정의는 onboardingMotion.css. */
export default function Reveal({ as: Tag = 'div', variant = 'up', delay = 0, className = '', children }: RevealProps) {
  const [ref, inView] = useInView()

  return (
    <Tag
      ref={ref}
      data-variant={variant}
      data-in={inView}
      style={{ '--onb-delay': `${delay}ms` } as CSSProperties}
      className={`onb-reveal ${className}`}
    >
      {children}
    </Tag>
  )
}
