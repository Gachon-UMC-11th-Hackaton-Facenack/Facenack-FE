import { useState } from 'react'
import type { PostSort } from '../api/post'
import Icon from './Icon'

const OPTIONS: { value: PostSort; label: string }[] = [
  { value: 'like', label: '좋아요 많은 순' },
  { value: 'latest', label: '최신순' },
]

interface SortMenuProps {
  value: PostSort
  onChange: (value: PostSort) => void
}

export default function SortMenu({ value, onChange }: SortMenuProps) {
  const [isOpen, setIsOpen] = useState(false)

  return (
    <div
      className="relative w-[190px]"
      // 포커스가 메뉴 밖으로 나가면 닫는다.
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setIsOpen(false)
      }}
      onKeyDown={(event) => {
        if (event.key === 'Escape') setIsOpen(false)
      }}
    >
      <button
        type="button"
        aria-expanded={isOpen}
        onClick={(event) => {
          event.currentTarget.focus() // Safari는 클릭해도 버튼에 포커스를 주지 않는다.
          setIsOpen(!isOpen)
        }}
        className={`flex h-[50px] w-full items-center justify-between rounded-lg px-[15px] ${
          isOpen ? 'border-2 border-primary-500' : 'border border-neutral-200'
        }`}
      >
        {OPTIONS.find((option) => option.value === value)?.label}
        <svg
          aria-hidden="true"
          viewBox="0 0 24 24"
          width={20}
          height={20}
          fill="none"
          stroke="currentColor"
          strokeWidth={2}
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="m6 9 6 6 6-6" />
        </svg>
      </button>
      {isOpen && (
        <ul className="absolute top-[58px] right-0 z-10 flex w-full flex-col gap-1 rounded-lg bg-white p-2 shadow-lg">
          {OPTIONS.map((option) => {
            const isSelected = option.value === value

            return (
              <li key={option.value}>
                <button
                  type="button"
                  aria-pressed={isSelected}
                  onMouseDown={(event) => event.preventDefault()}
                  onClick={() => {
                    onChange(option.value)
                    setIsOpen(false)
                  }}
                  className={`flex h-11 w-full items-center justify-between rounded-md px-3 hover:bg-neutral-100 ${
                    isSelected ? 'bg-primary-100 text-primary-600' : ''
                  }`}
                >
                  {option.label}
                  {isSelected && <Icon name="check" size={18} />}
                </button>
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}
