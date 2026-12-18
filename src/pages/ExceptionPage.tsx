import { useNavigate } from 'react-router'
import { tokenStorage } from '../api/client'
import Button from '../components/Button'
import EmptyState from '../components/EmptyState'
import Header from '../components/Header'
import { useMember } from '../hooks/useMember'

const VARIANTS = {
  notFound: { pose: 'confused', title: '페이지를 찾을 수 없어요.', description: '주소를 다시 확인해 주세요.' },
  error: { pose: 'sad', title: '잠시 문제가 생겼어요.', description: '다시 시도해 주세요.' },
} as const

/**
 * 없는 주소(notFound)와 예기치 않은 오류(error)를 보여 준다. 비로그인도 볼 수 있다.
 * 처음으로: 로그인한 사용자는 촬영 화면(/face), 아니면 로그인 없이 볼 수 있는 커뮤니티로 보낸다.
 */
export default function ExceptionPage({ variant }: { variant: keyof typeof VARIANTS }) {
  const navigate = useNavigate()
  const { nickname, logout } = useMember({ required: false })

  return (
    <>
      <Header nickname={nickname} onLogout={logout} />
      <main className="flex min-h-[calc(100vh-80px)] items-center justify-center pb-20">
        <EmptyState
          {...VARIANTS[variant]}
          action={
            <Button onClick={() => navigate(tokenStorage.get() ? '/face' : '/community')}>처음으로</Button>
          }
        />
      </main>
    </>
  )
}
