import type { ReactNode } from 'react'
import Mascot, { type MascotProps } from './Mascot'

interface EmptyStateProps {
  pose: MascotProps['pose']
  title: string
  description?: string
  /** 보통 Button을 넘긴다. */
  action?: ReactNode
}

export default function EmptyState({ pose, title, description, action }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center text-center">
      <Mascot pose={pose} />
      <h2 className="mt-4 text-title-l whitespace-pre-line">{title}</h2>
      {description && <p className="mt-2 text-neutral-600">{description}</p>}
      {action && <div className="mt-6">{action}</div>}
    </div>
  )
}
