import { useState } from 'react'
import type { ReportReason } from '../api/post'
import Button from './Button'
import Modal from './Modal'

const REASONS: { value: ReportReason; label: string }[] = [
  { value: 'UNAUTHORIZED_FACE', label: '다른 사람의 얼굴을 허락 없이 올렸어요' },
  { value: 'HARASSMENT', label: '욕설이나 괴롭히는 내용이 있어요' },
  { value: 'INAPPROPRIATE_IMAGE', label: '보기 불쾌한 사진이에요' },
  { value: 'SPAM', label: '광고나 도배예요' },
]

interface ReportModalProps {
  onSubmit: (reason: ReportReason) => Promise<unknown>
  onClose: () => void
}

export default function ReportModal({ onSubmit, onClose }: ReportModalProps) {
  const [reason, setReason] = useState<ReportReason>()
  const [isPending, setIsPending] = useState(false)

  return (
    <Modal labelledBy="report-modal-title" onClose={onClose} locked={isPending} className="w-[520px]">
      <h2 id="report-modal-title" className="text-title-m">
        신고하는 이유를 골라 주세요
      </h2>
      <div role="radiogroup" aria-labelledby="report-modal-title" className="mt-6 flex flex-col gap-2.5">
        {REASONS.map(({ value, label }) => (
          <label
            key={value}
            className="flex h-14 cursor-pointer items-center gap-3 rounded-lg border border-neutral-200 px-[19px] has-checked:border-2 has-checked:border-primary-500 has-checked:bg-primary-100 has-checked:px-[18px]"
          >
            <input
              type="radio"
              name="reason"
              value={value}
              checked={reason === value}
              onChange={() => setReason(value)}
              className="size-[22px] appearance-none rounded-full border-2 border-primary-300 bg-white checked:border-primary-500 checked:bg-primary-500 checked:shadow-[inset_0_0_0_4px_white]"
            />
            {label}
          </label>
        ))}
      </div>
      <div className="mt-[22px] grid grid-cols-2 gap-3">
        <Button variant="secondary" disabled={isPending} onClick={onClose}>
          취소
        </Button>
        <Button
          disabled={!reason || isPending}
          onClick={() => {
            if (!reason) return
            setIsPending(true)
            onSubmit(reason)
          }}
        >
          신고하기
        </Button>
      </div>
    </Modal>
  )
}
