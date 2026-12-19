import { request } from "./client";

/** 과자 등급: 일반, 레어, 꽝 */
export type SnackGrade = "NORMAL" | "RARE" | "BLANK";

/** POST /api/generations 응답의 data */
export interface Generation {
  generationId: number;
  snack: {
    snackId: number;
    name: string;
    imageUrl: string;
    snackGrade: SnackGrade;
  };
  rankings: {
    rank: number;
    snackId: number;
    name: string;
    similarity: number;
    /** 과자 봉투 사진 */
    packageImageUrl?: string;
  }[];
  reasons: { title: string; description: string }[];
  messages: { mild: string; spicy: string };
  resultImageUrl: string;
  createdAt: string;
}

/**
 * 과자상 생성은 오래 걸려서 제한 시간을 120초로 늘린다.
 * signal을 넘기면 취소할 수 있다. 주의: request()는 init.signal이 있으면 자체 타임아웃 signal을 대체하므로,
 * signal을 넘기는 쪽(05 분석 화면의 useSnackAnalysis)이 120초 제한을 직접 건다.
 */
export function createGeneration(photo: Blob, signal?: AbortSignal) {
  const body = new FormData();
  body.append("image", photo, "face.jpg");
  // signal: undefined를 그대로 넘기면 request()의 기본 타임아웃이 사라지므로 있을 때만 넣는다.
  const init: RequestInit = signal
    ? { method: "POST", body, signal }
    : { method: "POST", body };
  return request<Generation>("/api/generations", init, 120_000);
}
