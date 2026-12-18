import type { SnackGrade } from './generation'
import { send } from './post'

// ponytail: 도감 API 명세가 나오기 전에 화면을 만들기 위해 가정한 응답이다. 명세가 정해지면 맞춘다.
export interface SnackBookItem {
  snackId: number
  name: string
  snackGrade: SnackGrade
  /** 내가 이 과자상을 받아 본 적이 있는지 */
  collected: boolean
  /** 모은 과자의 합성 사진 */
  resultImageUrl?: string
}

export const getSnackBook = () => send<{ snacks: SnackBookItem[] }>('/api/me/snacks')
