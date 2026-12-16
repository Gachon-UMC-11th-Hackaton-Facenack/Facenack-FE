import { request } from './client'

export interface Member {
  memberId: number
  loginId: string
  nickname: string
}

export const getMe = () => request<Member>('/api/members/me')

export const logout = () => request<null>('/api/auth/logout', { method: 'POST' })
