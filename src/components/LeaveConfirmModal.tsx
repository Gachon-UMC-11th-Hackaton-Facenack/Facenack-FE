import Button from './Button'
import Modal from './Modal'

interface LeaveConfirmModalProps {
  onStay: () => void
  onLeave: () => void
}

/** 분석 중 다른 화면으로 나가려 할 때 한 번 더 확인한다. */
export default function LeaveConfirmModal({ onStay, onLeave }: LeaveConfirmModalProps) {
  return (
    <Modal labelledBy="leave-modal-title" onClose={onStay} className="w-[480px] text-center">
      <h2 id="leave-modal-title" className="text-title-m">
        분석을 그만두고 나갈까요?
      </h2>
      <p className="mt-3 whitespace-pre-line text-neutral-600">
        {'지금 나가면 분석 중이던 내용이 사라져요.\n다시 보려면 처음부터 시작해야 해요.'}
      </p>
      <div className="mt-6 grid grid-cols-2 gap-3">
        <Button
          variant="secondary"
          className="rounded-full! border-neutral-400! text-neutral-600! hover:bg-neutral-100!"
          onClick={onStay}
        >
          계속 분석하기
        </Button>
        <Button variant="danger" className="rounded-full!" onClick={onLeave}>
          나가기
        </Button>
      </div>
    </Modal>
  )
}
