import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router'
import { ApiError, TOKEN_CLEARED, tokenStorage } from '../api/client'
import { getMe, logout as requestLogout, type Member } from '../api/member'

type Profile = Pick<Member, 'memberId' | 'nickname'>

/**
 * 로그인한 회원 정보와 로그아웃. 로그인하지 않았으면 로그인 화면으로 보낸다.
 * required가 false면 비로그인도 그대로 두고, logout 대신 undefined를 돌려준다.
 */
export function useMember({ required = true } = {}) {
  const navigate = useNavigate()
  // 로그인 화면이 생기기 전까지 개발 서버에서는 로그인 없이도 화면을 볼 수 있게 한다.
  const [member, setMember] = useState<Profile | undefined>(
    import.meta.env.DEV && !tokenStorage.get() ? { memberId: 1, nickname: '바삭한하루' } : undefined,
  )

  // 어느 요청에서든 만료된 토큰이 지워지면 비로그인 화면으로 다시 그린다.
  const [, setIsExpired] = useState(false)

  useEffect(() => {
    const forget = () => {
      setMember(undefined)
      setIsExpired(true)
    }
    window.addEventListener(TOKEN_CLEARED, forget)
    return () => window.removeEventListener(TOKEN_CLEARED, forget)
  }, [])

  useEffect(() => {
    if (!tokenStorage.get()) {
      if (required && !import.meta.env.DEV) navigate('/login', { replace: true })
      return
    }

    let ignore = false
    const token = tokenStorage.get()
    getMe()
      .then((me) => {
        // 응답을 기다리는 사이 토큰이 만료·교체됐다면 버린다.
        if (!ignore && tokenStorage.get() === token) setMember(me)
      })
      .catch((error) => {
        if (required && !ignore && error instanceof ApiError && error.status === 401) {
          navigate('/login', { replace: true })
        }
      })
    return () => {
      ignore = true
    }
  }, [navigate, required])

  const logout = () => {
    // 서버 응답을 기다리지 않고 이 브라우저에서 바로 로그아웃한다.
    requestLogout().catch(() => {})
    tokenStorage.clear()
    navigate('/login', { replace: true })
  }

  const isGuest = !required && !member && !tokenStorage.get()

  return {
    memberId: member?.memberId,
    nickname: member?.nickname,
    logout: isGuest ? undefined : logout,
  }
}
