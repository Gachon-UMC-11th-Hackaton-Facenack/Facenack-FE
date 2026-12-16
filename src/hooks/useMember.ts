import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router'
import { ApiError, tokenStorage } from '../api/client'
import { getMe, logout as requestLogout } from '../api/member'

/** 로그인한 회원의 닉네임과 로그아웃. 로그인하지 않았으면 로그인 화면으로 보낸다. */
export function useMember() {
  const navigate = useNavigate()
  // 로그인 화면이 생기기 전까지 개발 서버에서는 로그인 없이도 화면을 볼 수 있게 한다.
  const [nickname, setNickname] = useState(
    import.meta.env.DEV && !tokenStorage.get() ? '바삭한하루' : undefined,
  )

  useEffect(() => {
    if (!tokenStorage.get()) {
      if (!import.meta.env.DEV) navigate('/login', { replace: true })
      return
    }

    let ignore = false
    getMe()
      .then((member) => {
        if (!ignore) setNickname(member.nickname)
      })
      .catch((error) => {
        if (!ignore && error instanceof ApiError && error.status === 401) {
          navigate('/login', { replace: true })
        }
      })
    return () => {
      ignore = true
    }
  }, [navigate])

  const logout = async () => {
    // 서버 요청이 실패해도 이 브라우저에서는 로그아웃한다.
    await requestLogout().catch(() => {})
    tokenStorage.clear()
    navigate('/login', { replace: true })
  }

  return { nickname, logout }
}
