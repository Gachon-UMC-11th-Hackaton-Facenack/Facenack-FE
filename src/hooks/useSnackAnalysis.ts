import { useCallback, useEffect, useRef, useState } from 'react'
import { useBlocker, useNavigate } from 'react-router'
import { ApiError, tokenStorage } from '../api/client'
import { createGeneration } from '../api/generation'
import type { AnalyzeRouteState } from '../pages/FaceCapturePage'
import type { ResultPageState } from '../pages/ResultPage'
import { CAMERA_ROUTES } from './useCameraAccess'
import type {
  AnalysisFailureType,
  AnalysisStage,
  CompositeFailedState,
  FaceNotDetectedState,
} from '../types/analysis'

/** 요청이 이 시간을 넘기면 합성 실패(05-2)로 본다. */
export const ANALYSIS_TIMEOUT_MS = 120_000

/**
 * TODO: BE의 POST /api/generations는 한 번의 요청이라 '과자 찾기 → 사진 합성' 전환 시점을 알려 주지 않는다.
 * 진행 이벤트(SSE·폴링 등)가 생기기 전까지는 경과 시간으로 단계를 나눈다. 값은 체감에 맞춰 조정한다.
 */
export const COMPOSITING_START_MS = 5_000

/** 응답이 올 때까지 진행률은 이 값을 넘지 않고 머문다(체감 피드백). 완료는 06 이동으로만 표현한다. */
const PROGRESS_HOLD = 95
const PROGRESS_TICK_MS = 500
/** 값이 클수록 천천히 오른다. 120초 즈음 약 94%에 닿는다. */
const PROGRESS_EASE_MS = 25_000

/** BE 에러 코드(백엔드 명세서 3-1): GEN400 얼굴 인식 실패, GEN500 이미지 생성 실패 */
function toFailureType(error: unknown): AnalysisFailureType {
  return error instanceof ApiError && error.code === 'GEN400' ? 'FACE_NOT_DETECTED' : 'COMPOSITE_FAILED'
}

/**
 * 05 분석 중: 요청 1회 + 단계·진행률 + 결과별 라우팅.
 * - 성공 → 06, 얼굴 인식 실패 → 05-1, 합성 실패·120초 초과·네트워크 오류 → 05-2. 대체 결과/06 폴백은 없다.
 * - 취소·언마운트·타임아웃에서 요청을 abort하고 타이머를 모두 정리한다.
 * - settledRef로 어떤 경로로든 라우팅은 한 번만 일어난다.
 */
export function useSnackAnalysis(state: AnalyzeRouteState | null) {
  const navigate = useNavigate()
  const [stage, setStage] = useState<AnalysisStage>('finding_snack')
  const [progress, setProgress] = useState(0)
  const settledRef = useRef(false)
  const controllerRef = useRef<AbortController | null>(null)

  /** 처음 호출한 쪽만 true를 받는다. */
  const settle = useCallback(() => {
    if (settledRef.current) return false
    settledRef.current = true
    return true
  }, [])

  const photo = state?.photo
  const facePhotoUrl = state?.facePhotoUrl

  useEffect(() => {
    if (!photo || !facePhotoUrl) return
    const controller = new AbortController()
    controllerRef.current = controller
    // StrictMode가 effect를 다시 실행해도(정리 → 재설정) 새 요청이 정상 동작하도록 매번 초기화한다.
    settledRef.current = false
    const startedAt = Date.now()

    const fail = (type: AnalysisFailureType) => {
      if (!settle()) return
      controller.abort()
      if (type === 'FACE_NOT_DETECTED') {
        // TODO: BE가 실패 사유(여러 명/너무 어두움)를 내려주면 reason에 넣는다. 지금은 구분할 수 없어 NO_FACE로 보낸다.
        const next: FaceNotDetectedState = { reason: 'NO_FACE', facePhotoUrl }
        navigate(CAMERA_ROUTES.faceNotDetected, { replace: true, state: next })
      } else {
        // '다시 시도'로 05에 돌아올 수 있게 사진을 그대로 들고 간다.
        const next: CompositeFailedState = { photo, facePhotoUrl }
        navigate(CAMERA_ROUTES.compositeFailed, { replace: true, state: next })
      }
    }

    const ticker = setInterval(() => {
      const elapsed = Date.now() - startedAt
      setStage(elapsed >= COMPOSITING_START_MS ? 'compositing' : 'finding_snack')
      setProgress(Math.min(PROGRESS_HOLD, Math.round(PROGRESS_HOLD * (1 - Math.exp(-elapsed / PROGRESS_EASE_MS)))))
    }, PROGRESS_TICK_MS)

    const timeout = setTimeout(() => fail('COMPOSITE_FAILED'), ANALYSIS_TIMEOUT_MS)

    // 0ms 뒤에 요청한다: StrictMode의 즉시 정리에서 타이머가 취소되어 요청이 두 번 나가지 않는다.
    const start = setTimeout(() => {
      createGeneration(photo, controller.signal).then(
        (generation) => {
          if (!settle()) return
          const next: ResultPageState = { generation, facePhotoUrl }
          navigate(CAMERA_ROUTES.result, { replace: true, state: next })
        },
        (error: unknown) => {
          // 취소·언마운트·타임아웃으로 이미 정리됐다면 abort 오류는 무시한다.
          if (settledRef.current) return
          if (error instanceof ApiError && error.status === 401) {
            if (settle()) navigate('/login', { replace: true })
            return
          }
          fail(toFailureType(error))
        },
      )
    }, 0)

    return () => {
      settledRef.current = true
      clearTimeout(start)
      clearTimeout(timeout)
      clearInterval(ticker)
      controller.abort()
    }
  }, [photo, facePhotoUrl, navigate, settle])

  // 분석이 끝나기 전에 다른 화면으로 나가려 하면(메뉴·뒤로가기) 막고 확인을 받는다.
  // 결과·실패·취소로 정리된 뒤(settledRef)의 이동은 막지 않는다.
  // 토큰이 없으면(세션 만료 401로 /login에 가는 경우) 지킬 세션이 없으니 막지 않는다.
  const leaveBlocker = useBlocker(() => !!photo && !settledRef.current && !!tokenStorage.get())

  // 새로고침·탭 닫기는 브라우저 기본 경고로 확인한다.
  useEffect(() => {
    if (!photo) return
    const warn = (event: BeforeUnloadEvent) => {
      if (!settledRef.current) event.preventDefault()
    }
    window.addEventListener('beforeunload', warn)
    return () => window.removeEventListener('beforeunload', warn)
  }, [photo])

  /** 취소: 요청을 중단하고 사진을 정리한 뒤 이전 화면(04)으로 돌아간다. */
  const cancel = useCallback(() => {
    if (!settle()) return
    controllerRef.current?.abort()
    if (facePhotoUrl) URL.revokeObjectURL(facePhotoUrl)
    // 04 → 05는 push, 05 ↔ 05-1/05-2는 replace라 -1이 항상 04다.
    navigate(-1)
  }, [facePhotoUrl, navigate, settle])

  return { stage, progress, cancel, leaveBlocker }
}
