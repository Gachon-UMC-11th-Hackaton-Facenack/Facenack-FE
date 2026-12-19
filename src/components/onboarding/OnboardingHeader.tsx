import { Link } from 'react-router'
import Logo from '../Logo'
import NavItem from '../NavItem'

/**
 * 로그인 전 헤더: 과자상 보기 · 커뮤니티 · 로그인.
 * 로그인 후에는 기존 Header를 그대로 쓴다. (OnboardingPage에서 분기)
 */
export default function OnboardingHeader() {
  return (
    <header className="flex min-h-20 flex-wrap items-center justify-between gap-x-4 bg-white px-4 py-2 whitespace-nowrap sm:px-10 xl:px-20">
      {/* 로고는 온보딩 화면에 머문다. ('/'는 현재 로그인 화면이다.) */}
      <Link to="/onboarding" className="flex">
        <Logo />
      </Link>
      <nav aria-label="주요 메뉴" className="flex gap-1">
        <NavItem to="/face">과자상 보기</NavItem>
        <NavItem to="/community">커뮤니티</NavItem>
        <NavItem to="/login">로그인</NavItem>
      </nav>
    </header>
  )
}
