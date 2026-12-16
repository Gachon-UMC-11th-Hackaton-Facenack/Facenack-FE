import { useEffect, useRef, type ReactNode } from 'react'

interface ModalProps {
  /** 모달 제목 요소의 id */
  labelledBy: string
  /** Esc 키를 눌렀을 때도 호출된다. */
  onClose: () => void
  className?: string
  children: ReactNode
}

/** 화면에 렌더링하면 열리고, 제거하면 닫힌다. 포커스 가두기는 브라우저의 dialog가 처리한다. */
export default function Modal({ labelledBy, onClose, className = '', children }: ModalProps) {
  const ref = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    ref.current?.showModal()
  }, [])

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
