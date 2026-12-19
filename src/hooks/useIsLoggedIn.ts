import { useEffect, useState } from 'react'
import { TOKEN_CLEARED, tokenStorage } from '../api/client'

/** 토큰이 있으면 로그인한 것으로 본다. 만료로 토큰이 지워지면 비로그인으로 다시 그린다. */
export function useIsLoggedIn() {
  const [isLoggedIn, setIsLoggedIn] = useState(() => Boolean(tokenStorage.get()))

  useEffect(() => {
    const sync = () => setIsLoggedIn(Boolean(tokenStorage.get()))
    window.addEventListener(TOKEN_CLEARED, sync)
    return () => window.removeEventListener(TOKEN_CLEARED, sync)
  }, [])

  return isLoggedIn
}
