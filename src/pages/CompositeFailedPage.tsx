import { useLocation, useNavigate } from 'react-router'
import AnalysisFailureLayout, { FailureButton } from '../components/AnalysisFailureLayout'
import { CAMERA_ROUTES } from '../hooks/useCameraAccess'
import { useMember } from '../hooks/useMember'
import type { CompositeFailedState } from '../types/analysis'

/** 05-2 합성 실패·시간 초과. '다시 시도'는 같은 사진으로 05를 다시 시작한다. */
export default function CompositeFailedPage() {
  const navigate = useNavigate()
  const { nickname, logout } = useMember()
  const state = useLocation().state as CompositeFailedState | null

  // 사진 state가 없으면(새로고침 등) 05가 알아서 촬영 안내(/face)로 돌려보낸다.
  const handleRetry = () => {
    navigate(CAMERA_ROUTES.analyze, { replace: true, state })
  }

  return (
    <AnalysisFailureLayout
      pose="sad"
      title="닮은 과자와 합성하는 중에 문제가 생겼어요"
      titleMinHeight={72}
      description="잠시 후 다시 시도해 주세요."
      descriptionMinHeight={24}
      action={<FailureButton onClick={handleRetry}>다시 시도</FailureButton>}
      nickname={nickname}
      onLogout={logout}
    />
  )
}
