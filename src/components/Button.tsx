import type { ComponentProps } from 'react'

const VARIANTS = {
  primary:
    'border-primary-500 bg-primary-500 text-white hover:border-primary-600 hover:bg-primary-600 active:border-primary-700 active:bg-primary-700 disabled:border-neutral-200 disabled:bg-neutral-200 disabled:text-neutral-600',
  secondary:
    'border-primary-300 bg-white text-primary-600 hover:border-primary-400 hover:bg-primary-100 active:border-primary-500 active:bg-primary-200 active:text-primary-700 disabled:border-neutral-200 disabled:bg-white disabled:text-neutral-600',
  danger:
    'border-red-500 bg-red-500 text-white hover:border-red-600 hover:bg-red-600 active:border-red-700 active:bg-red-700 disabled:border-neutral-200 disabled:bg-neutral-200 disabled:text-neutral-600',
}

interface ButtonProps extends ComponentProps<'button'> {
  variant?: keyof typeof VARIANTS
}

export default function Button({
  variant = 'primary',
  type = 'button',
  className = '',
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      className={`h-12 border px-[23px] text-body ${className.includes('rounded') ? '' : 'rounded-lg'} ${VARIANTS[variant]} ${className}`}
      {...props}
    />
  )
}
