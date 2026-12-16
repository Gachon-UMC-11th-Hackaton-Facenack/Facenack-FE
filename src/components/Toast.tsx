import type { ReactNode } from 'react'
import Icon from './Icon'

interface ToastProps {
  variant?: 'success' | 'error'
  children: ReactNode
}

/** 모양만 담당한다. 화면 위치와 표시 시간은 사용하는 쪽에서 정한다. */
export default function Toast({ variant = 'success', children }: ToastProps) {
  const isError = variant === 'error'

  return (
    <div
      role={isError ? 'alert' : 'status'}
      className="inline-flex min-h-13 items-center gap-2.5 rounded-lg bg-neutral-900 px-5 py-3.5 text-white"
    >
      <Icon
        name={isError ? 'alert' : 'check'}
        size={20}
        className={`shrink-0 ${isError ? 'text-yellow-300' : 'text-primary-300'}`}
      />
      {children}
    </div>
  )
}
