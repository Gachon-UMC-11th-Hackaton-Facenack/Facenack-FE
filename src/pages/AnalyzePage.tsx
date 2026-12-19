import { useEffect, useRef, useState } from 'react'
import { Navigate, useLocation, useNavigate } from 'react-router'
import { createGeneration } from '../api/generation'
import Button from '../components/Button'
import EmptyState from '../components/EmptyState'
import Header from '../components/Header'
import { useMember } from '../hooks/useMember'
import type { AnalyzeRouteState } from './FaceCapturePage'
import type { ResultPageState } from './ResultPage'

// ponytail: 05 분석 대기 화면이 나오기 전까지 쓰는 임시 화면이다. 그 화면이 생기면 이 파일을 교체한다.
export default function AnalyzePage() {
  const navigate = useNavigate()
  const { nickname, logout } = useMember()
  const state = useLocation().state as AnalyzeRouteState | null
  const [isFailed, setIsFailed] = useState(false)
  // StrictMode가 effect를 두 번 실행해도 요청은 한 번만 보낸다.
  const started = useRef(false)
  const cancelled = useRef(false)

  useEffect(() => {
    cancelled.current = false
    if (!state || started.current) return
    started.current = true
    createGeneration(state.photo).then(
      (generation) => {
        if (cancelled.current) return
        const next: ResultPageState = { generation, facePhotoUrl: state.facePhotoUrl }
        navigate('/face/result', { replace: true, state: next })
      },
      () => {
        if (!cancelled.current) setIsFailed(true)
      },
    )
    return () => {
      cancelled.current = true
    }
  }, [state, navigate])

  // 새로고침하면 사진이 사라지므로 촬영부터 다시 한다.
  if (!state) return <Navigate to="/face" replace />

  return (
    <>
      <Header nickname={nickname} onLogout={logout} />
      <main className="py-24">
        {isFailed ? (
          <EmptyState
            pose="sad"
            title="분석에 실패했어요."
            description="잠시 후 다시 시도해 주세요."
            action={<Button onClick={() => navigate('/face/capture', { replace: true })}>다시 찍기</Button>}
          />
        ) : (
          <p role="status" className="py-40 text-center text-neutral-600">
            닮은 과자를 찾고 있어요...
          </p>
        )}
      </main>
    </>
  )
}
