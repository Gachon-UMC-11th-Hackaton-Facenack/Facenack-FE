import { request } from './client'

/** 과자 등급: 일반, 레어, 꽝 */
export type SnackGrade = 'NORMAL' | 'RARE' | 'BLANK'

/** POST /api/generations 응답의 data */
export interface Generation {
  generationId: number
  snack: { snackId: number; name: string; imageUrl: string; snackGrade: SnackGrade }
  rankings: { rank: number; snackId: number; name: string; similarity: number }[]
  reasons: { title: string; description: string }[]
  messages: { mild: string; spicy: string }
  resultImageUrl: string
  createdAt: string
}

/** 과자상 생성은 오래 걸려서 제한 시간을 120초로 늘린다. */
export function createGeneration(photo: Blob) {
  const body = new FormData()
  body.append('image', photo, 'face.jpg')
  return request<Generation>('/api/generations', { method: 'POST', body }, 120_000)
}
