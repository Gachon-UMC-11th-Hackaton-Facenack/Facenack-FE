import type { ComponentProps } from 'react'
import Icon from './Icon'

interface CheckboxProps extends Omit<ComponentProps<'input'>, 'type'> {
  label: string
  /** 넘기면 오른쪽에 '보기' 버튼이 나타난다. */
  onView?: () => void
}

export default function Checkbox({ label, onView, className = '', ...props }: CheckboxProps) {
  return (
    <div className={`flex items-center justify-between gap-4 ${className}`}>
      <label className="group flex cursor-pointer items-center gap-2.5">
        <span className="relative size-[22px] shrink-0">
          <input
            {...props}
            type="checkbox"
            className="peer block size-full cursor-pointer appearance-none rounded-sm border-2 border-neutral-400 bg-white group-hover:border-primary-400 group-hover:bg-primary-100 group-active:border-primary-500 group-active:bg-primary-200 checked:border-primary-500 checked:bg-primary-500 group-hover:checked:border-primary-600 group-hover:checked:bg-primary-600 group-active:checked:border-primary-700 group-active:checked:bg-primary-700"
          />
          <Icon
            name="check"
            size={16}
            className="pointer-events-none absolute inset-[3px] hidden text-white peer-checked:block"
          />
        </span>
        {label}
      </label>
      {onView && (
        <button
          type="button"
          onClick={onView}
          aria-label={`${label} 보기`}
          className="shrink-0 text-caption text-primary-600 underline"
        >
          보기
        </button>
      )}
    </div>
  )
}
