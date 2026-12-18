import { Link } from 'react-router'
import Logo from './Logo'
import NavItem from './NavItem'

interface HeaderProps {
  /** 불러오는 중이면 비워 둔다. */
  nickname?: string
  /** 없으면 비로그인으로 보고 '로그인' 링크를 보여준다. */
  onLogout?: () => void
}

export default function Header({ nickname, onLogout }: HeaderProps) {
  return (
    <header className="flex h-20 items-center justify-between bg-white px-20 whitespace-nowrap">
      <div className="flex items-center gap-11">
        <Link to="/" className="flex">
          <Logo />
        </Link>
        <nav aria-label="주요 메뉴" className="flex gap-1">
          <NavItem to="/face">과자상 보기</NavItem>
          <NavItem to="/community">커뮤니티</NavItem>
          <NavItem to="/my-posts">내 게시물</NavItem>
        </nav>
      </div>
      <div className="flex items-center gap-5">
        {nickname && <span>{nickname} 님</span>}
        {onLogout ? (
          <button type="button" onClick={onLogout} className="text-neutral-600">
            로그아웃
          </button>
        ) : (
          <Link to="/login" className="text-neutral-600">
            로그인
          </Link>
        )}
      </div>
    </header>
  )
}
