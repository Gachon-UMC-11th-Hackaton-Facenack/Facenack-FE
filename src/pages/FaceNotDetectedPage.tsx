import { useLocation, useNavigate, useSearchParams } from 'react-router'
import AnalysisFailureLayout, { FailureButton } from '../components/AnalysisFailureLayout'
import { CAMERA_ROUTES } from '../hooks/useCameraAccess'
import { useMember } from '../hooks/useMember'
import { isFaceFailureReason, type FaceFailureReason, type FaceNotDetectedState } from '../types/analysis'

const DESCRIPTIONS: Record<FaceFailureReason, string> = {
  NO_FACE: '얼굴이 화면에 잘 보이게 찍어 주세요.',
  MULTIPLE_FACES: '한 명만 나오게 찍어 주세요.',
  TOO_DARK: '조금 더 밝은 곳에서 찍어 주세요.',
}

/** 05-1 얼굴 인식 실패. 사유는 location.state.reason → ?reason= 쿼리 → 기본값(NO_FACE) 순으로 읽는다. */
export default function FaceNotDetectedPage() {
  const navigate = useNavigate()
  const { nickname, logout } = useMember()
  const state = useLocation().state as FaceNotDetectedState | null
  const [searchParams] = useSearchParams()

  const queryReason = searchParams.get('reason')
  const reason: FaceFailureReason = isFaceFailureReason(state?.reason)
    ? state.reason
    : isFaceFailureReason(queryReason)
      ? queryReason
      : 'NO_FACE'

  // 실패한 사진은 더 쓰지 않으므로 다시 찍으러 가기 전에 정리한다.
  const handleRetake = () => {
    if (state?.facePhotoUrl) URL.revokeObjectURL(state.facePhotoUrl)
    navigate(CAMERA_ROUTES.capture, { replace: true })
  }

  return (
    <AnalysisFailureLayout
      pose="surprised"
      title="얼굴을 찾지 못했어요"
      titleMinHeight={36}
      description={DESCRIPTIONS[reason]}
      descriptionMinHeight={72}
      action={<FailureButton onClick={handleRetake}>다시 찍기</FailureButton>}
      nickname={nickname}
      onLogout={logout}
    />
  )
}
