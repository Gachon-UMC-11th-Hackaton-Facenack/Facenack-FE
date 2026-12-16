import type { ComponentProps } from 'react'

export default function DeleteButton({ className = '', ...props }: ComponentProps<'button'>) {
  return (
    <button
      type="button"
      aria-label="삭제"
      className={`flex size-10 items-center justify-center rounded-lg bg-white hover:bg-red-100 hover:text-red-600 ${className}`}
      {...props}
    >
      <svg
        aria-hidden="true"
        viewBox="0 0 24 24"
        width={24}
        height={24}
        fill="none"
        stroke="currentColor"
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13m-8 4v5m4-5v5" />
      </svg>
    </button>
  )
}
