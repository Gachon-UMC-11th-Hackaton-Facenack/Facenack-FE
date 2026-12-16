import type { ReactNode } from 'react'
import Icon from './Icon'

const VARIANTS = {
  rank: 'bg-yellow-300 text-neutral-900',
  rare: 'bg-primary-500 text-white',
}

interface BadgeProps {
  variant: keyof typeof VARIANTS
  children: ReactNode
}

export default function Badge({ variant, children }: BadgeProps) {
  return (
    <span
      className={`inline-flex h-7 items-center gap-1.5 rounded-sm px-2.5 text-caption ${VARIANTS[variant]}`}
    >
      <Icon name="crown" size={16} />
      {children}
    </span>
  )
}
