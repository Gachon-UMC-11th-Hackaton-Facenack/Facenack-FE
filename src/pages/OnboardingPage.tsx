import { useCallback, useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router'
import { tokenStorage } from '../api/client'
import Header from '../components/Header'
import TermsModal from '../components/TermsModal'
import FinalSection from '../components/onboarding/FinalSection'
import HeroSection from '../components/onboarding/HeroSection'
import HowToSection from '../components/onboarding/HowToSection'
import OnboardingHeader from '../components/onboarding/OnboardingHeader'
import PopularSection from '../components/onboarding/PopularSection'
import ResultExampleSection from '../components/onboarding/ResultExampleSection'
import ShelfSection from '../components/onboarding/ShelfSection'
import type { TermsType } from '../data/terms'
import { useIsLoggedIn } from '../hooks/useIsLoggedIn'
import { useMember } from '../hooks/useMember'
import { useTopPost } from '../hooks/useTopPost'

// 라우트 상수 파일이 아직 없어 기존 코드처럼 경로를 그대로 쓴다.
const MAIN_PATH = '/face' // 03 카메라 켜기 안내. 로그인 직후에도 여기로 간다.
const LOGIN_PATH = '/login'
const COMMUNITY_PATH = '/community'

type OnboardingTerms = Extract<TermsType, 'service' | 'privacy'>

/** 00 온보딩 */
export default function OnboardingPage() {
  const navigate = useNavigate()
  const isLoggedIn = useIsLoggedIn()
  const { nickname, logout } = useMember({ required: false })
  const top = useTopPost()
  const [terms, setTerms] = useState<OnboardingTerms | null>(null)

  // 버튼을 연달아 눌러도 이동은 한 번만 한다.
  const settledRef = useRef(false)
  useEffect(() => {
    settledRef.current = false
    return () => {
      settledRef.current = true
    }
  }, [])

  const go = useCallback(
    (to: string) => {
      if (settledRef.current) return
      settledRef.current = true
      navigate(to)
    },
    [navigate],
  )

  // 편의점 입장하기 · 촬영하기 공통: 누른 시점의 토큰으로 갈라서 오래된 화면 상태에 속지 않는다.
  const enter = useCallback(() => go(tokenStorage.get() ? MAIN_PATH : LOGIN_PATH), [go])
  const browseCommunity = useCallback(() => go(COMMUNITY_PATH), [go])

  return (
    <>
      {isLoggedIn ? <Header nickname={nickname} onLogout={logout} /> : <OnboardingHeader />}

      <main className="overflow-x-clip">
        <HeroSection onEnter={enter} />
        <HowToSection onCapture={enter} />
        <ResultExampleSection />
        <PopularSection top={top} onBrowseCommunity={browseCommunity} />
        <ShelfSection />
        <FinalSection onEnter={enter} onOpenTerms={setTerms} />
      </main>

      {terms && <TermsModal type={terms} onClose={() => setTerms(null)} />}
    </>
  )
}
