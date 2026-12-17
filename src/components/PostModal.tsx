import { useState } from 'react'
import { useNavigate } from 'react-router'
import { ApiError } from '../api/client'
import Button from './Button'
import Checkbox from './Checkbox'
import CompositePhoto from './CompositePhoto'
import Icon from './Icon'
import Mascot from './Mascot'
import Modal from './Modal'
import Toast from './Toast'

interface PostModalProps {
  photoUrl: string
  nickname?: string
  /** 동의한 뒤 게시를 요청한다. */
  onSubmit: () => Promise<unknown>
  onPosted: () => void
  onClose: () => void
}

/** 게시 동의를 받고, 게시에 성공하면 완료 화면으로 바뀐다. */
export default function PostModal({
  photoUrl,
  nickname,
  onSubmit,
  onPosted,
  onClose,
}: PostModalProps) {
  const navigate = useNavigate()
  const [isAgreed, setIsAgreed] = useState(false)
  const [status, setStatus] = useState<'idle' | 'posting' | 'failed' | 'posted'>('idle')

  const submit = async () => {
    setStatus('posting')
    try {
      await onSubmit()
    } catch (error) {
      if (error instanceof ApiError && error.status === 401) {
        navigate('/login')
        return
      }
      // 이미 게시된 결과라면 올라간 상태이므로 완료로 본다.
      if (!(error instanceof ApiError && error.code === 'GEN409')) {
        setStatus('failed')
        return
      }
    }
    setStatus('posted')
    onPosted()
  }

  if (status === 'posted') {
    return (
      <Modal key="posted" labelledBy="post-modal-title" onClose={onClose} className="w-[480px]">
        <div className="flex items-end justify-center gap-2">
          <CompositePhoto
            src={photoUrl}
            alt="게시한 합성 사진"
            className="h-[220px] w-[260px] rounded-md"
          />
          <Mascot pose="celebrate" size={120} />
        </div>
        <h2 id="post-modal-title" className="my-6 text-center text-title-m">
          커뮤니티에 올렸어요!
        </h2>
        <div className="grid grid-cols-2 gap-3">
          <Button variant="secondary" onClick={onClose}>
            결과 계속 보기
          </Button>
          <Button onClick={() => navigate('/community')}>커뮤니티로 가기</Button>
        </div>
      </Modal>
    )
  }

  return (
    <Modal
      key="consent"
      labelledBy="post-modal-title"
      onClose={onClose}
      // 요청을 보낸 뒤에는 취소할 수 없으므로 결과가 올 때까지 닫지 않는다.
      locked={status === 'posting'}
      className="w-[560px]"
    >
      <div className="flex flex-col gap-[22px]">
        <h2 id="post-modal-title" className="text-title-m">
          커뮤니티에 올릴까요?
        </h2>
        <section className="rounded-xl bg-neutral-100 p-[18px]">
          <h3 className="text-primary-600">다른 사람에게 보이는 정보</h3>
          <div className="mt-3.5 flex items-center gap-5">
            <CompositePhoto
              src={photoUrl}
              alt="게시할 합성 사진"
              className="size-[140px] shrink-0 rounded-lg"
            />
            <ul className="flex flex-col gap-2">
              {['합성된 사진', `닉네임${nickname ? ` (${nickname})` : ''}`, '과자 이름과 뽑힌 이유'].map(
                (item) => (
                  <li key={item} className="flex items-center gap-2">
                    <Icon name="check" size={18} className="shrink-0 text-primary-600" />
                    {item}
                  </li>
                ),
              )}
            </ul>
          </div>
        </section>
        <Checkbox
          label="(필수) 합성 사진의 수집과 커뮤니티 게시에 동의합니다."
          checked={isAgreed}
          onChange={(event) => setIsAgreed(event.target.checked)}
        />
        <div className="grid grid-cols-2 gap-3">
          <Button variant="secondary" disabled={status === 'posting'} onClick={onClose}>
            취소
          </Button>
          <Button disabled={!isAgreed || status === 'posting'} onClick={submit}>
            동의하고 올리기
          </Button>
        </div>
      </div>
      {status === 'failed' && (
        <div className="fixed bottom-9 left-1/2 -translate-x-1/2">
          <Toast variant="error">게시에 실패했어요. 다시 시도해 주세요.</Toast>
        </div>
      )}
    </Modal>
  )
}
