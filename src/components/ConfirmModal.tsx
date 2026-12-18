import { useState, type ReactNode } from 'react'
import Button from './Button'
import Modal from './Modal'
import Toast from './Toast'

interface ConfirmModalProps {
  title: string
  children: ReactNode
  /** 성공하면 호출하는 쪽에서 모달을 닫는다. */
  onConfirm: () => Promise<unknown>
  onClose: () => void
}

/** 되돌릴 수 없는 삭제를 한 번 더 확인한다. */
export default function ConfirmModal({ title, children, onConfirm, onClose }: ConfirmModalProps) {
  const [status, setStatus] = useState<'idle' | 'pending' | 'failed'>('idle')

  return (
    <Modal
      labelledBy="confirm-modal-title"
      onClose={onClose}
      locked={status === 'pending'}
      className="w-[480px] text-center"
    >
      <h2 id="confirm-modal-title" className="text-title-m">
        {title}
      </h2>
      <p className="mt-3 whitespace-pre-line text-neutral-600">{children}</p>
      <div className="mt-6 grid grid-cols-2 gap-3">
        <Button variant="secondary" disabled={status === 'pending'} onClick={onClose}>
          취소
        </Button>
        <Button
          variant="danger"
          disabled={status === 'pending'}
          onClick={() => {
            setStatus('pending')
            onConfirm().catch(() => setStatus('failed'))
          }}
        >
          삭제하기
        </Button>
      </div>
      {status === 'failed' && (
        <div className="fixed bottom-9 left-1/2 -translate-x-1/2">
          <Toast variant="error">삭제하지 못했어요. 다시 시도해 주세요.</Toast>
        </div>
      )}
    </Modal>
  )
}
