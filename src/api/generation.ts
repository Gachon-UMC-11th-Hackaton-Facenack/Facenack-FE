/** POST /api/generations 응답의 data */
export interface Generation {
  generationId: number
  snack: { snackId: number; name: string; imageUrl: string }
  rankings: { rank: number; snackId: number; name: string; similarity: number }[]
  reasons: { title: string; description: string }[]
  messages: { mild: string; spicy: string }
  resultImageUrl: string
  createdAt: string
}
