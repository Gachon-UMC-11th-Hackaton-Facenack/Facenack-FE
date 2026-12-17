import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router'
import { ApiError, tokenStorage } from '../api/client'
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

  // 만료된 토큰이 지워지면 비로그인 화면으로 다시 그린다.
  const [, setIsExpired] = useState(false)

  useEffect(() => {
    if (!tokenStorage.get()) {
      if (required && !import.meta.env.DEV) navigate('/login', { replace: true })
      return
    }

    let ignore = false
    getMe()
      .then((me) => {
        if (!ignore) setMember(me)
      })
      .catch((error) => {
        if (ignore || !(error instanceof ApiError && error.status === 401)) return
        if (required) navigate('/login', { replace: true })
        else setIsExpired(true)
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
