import type { SnackGrade } from './generation'
import { send } from './post'

export interface SnackBookItem {
  snackId: number
  name: string
  snackGrade: SnackGrade
  /** 내가 이 과자상을 받아 본 적이 있는지 */
  collected: boolean
  /** 모은 과자의 가장 최근 합성 사진. 못 모았으면 null */
  resultImageUrl: string | null
}

export interface SnackBook {
  snacks: SnackBookItem[]
  collectedCount: number
  totalCount: number
  normalCount: number
  rareCount: number
}

export const getSnackBook = () => send<SnackBook>('/api/users/me/snack-collections')
