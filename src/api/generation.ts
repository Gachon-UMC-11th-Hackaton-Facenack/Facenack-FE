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
