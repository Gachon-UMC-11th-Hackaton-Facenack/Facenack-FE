import { useEffect, useRef, type ReactNode } from 'react'

interface ModalProps {
  /** 모달 제목 요소의 id */
  labelledBy: string
  /** Esc 키를 눌렀을 때도 호출된다. */
  onClose: () => void
  className?: string
  /** true면 Esc로 닫히지 않는다. */
  locked?: boolean
  children: ReactNode
}

/** 화면에 렌더링하면 열리고, 제거하면 닫힌다. 포커스 가두기는 브라우저의 dialog가 처리한다. */
export default function Modal({ labelledBy, onClose, className = '', locked = false, children }: ModalProps) {
  const ref = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    ref.current?.showModal()
  }, [])

  // 버튼이 비활성화되면 포커스가 dialog 밖으로 나갈 수 있어 document에서 막는다.
  useEffect(() => {
    if (!locked) return
    const block = (event: KeyboardEvent) => {
      if (event.key === 'Escape') event.preventDefault()
    }
    document.addEventListener('keydown', block)
    return () => document.removeEventListener('keydown', block)
  }, [locked])

  return (
    <dialog
      ref={ref}
      aria-labelledby={labelledBy}
      onClose={onClose}
      className={`m-auto rounded-xl bg-white p-8 text-neutral-900 backdrop:bg-neutral-900/45 ${className}`}
    >
      {children}
    </dialog>
  )
}
