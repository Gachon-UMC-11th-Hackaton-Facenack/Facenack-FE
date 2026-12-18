const BASE_URL = import.meta.env.VITE_API_BASE_URL ?? ''
const TOKEN_KEY = 'accessToken'
/** 토큰이 지워지면 window에 발생하는 이벤트 */
export const TOKEN_CLEARED = 'token-cleared'

/** 탭을 닫으면 지워지도록 sessionStorage에 둔다. 토큰은 로그로 남기거나 URL에 넣지 않는다. */
export const tokenStorage = {
  get: () => sessionStorage.getItem(TOKEN_KEY),
  set: (token: string) => sessionStorage.setItem(TOKEN_KEY, token),
  clear: () => {
    sessionStorage.removeItem(TOKEN_KEY)
    window.dispatchEvent(new Event(TOKEN_CLEARED))
  },
}

interface ApiResponse<T> {
  isSuccess: boolean
  code: string
  message: string
  data: T
}

export class ApiError extends Error {
  status: number
  code?: string

  constructor(status: number, code?: string, message = '요청에 실패했습니다.') {
    super(message)
    this.status = status
    this.code = code
  }
}

/**
 * 공통 응답에서 data만 꺼내 반환하고, 실패하면 ApiError를 던진다.
 * timeoutMs를 넘기지 않으면 15초 뒤 실패로 처리한다. 과자상 생성처럼 오래 걸리는 요청만 늘려서 쓴다. (예: 120_000)
 */
export async function request<T>(
  path: `/api/${string}`,
  init: RequestInit = {},
  timeoutMs = 15_000,
): Promise<T> {
  const token = tokenStorage.get()
  const headers = new Headers(init.headers)
  if (token) headers.set('Authorization', `Bearer ${token}`)

  // 응답이 오지 않아도 화면이 멈춰 있지 않도록 제한 시간이 지나면 실패로 처리한다.
  const response = await fetch(BASE_URL + path, { signal: AbortSignal.timeout(timeoutMs), ...init, headers })
  const body: ApiResponse<T> | null = await response.json().catch(() => null)

  if (!response.ok || !body?.isSuccess) {
    // 늦게 도착한 이전 요청의 401이 새로 로그인한 토큰을 지우지 않게 한다.
    if (response.status === 401 && tokenStorage.get() === token) tokenStorage.clear()
    throw new ApiError(response.status, body?.code, body?.message)
  }
  return body.data
}
