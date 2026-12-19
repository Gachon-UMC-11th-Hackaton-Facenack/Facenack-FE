import type { AnalyzeRouteState } from "../pages/FaceCapturePage";

/** 05 분석 중의 두 단계. 화면(문구·마스코트·진행바)만 다르고 요청은 하나다. */
export type AnalysisStage = "finding_snack" | "compositing";

/** 05 → 05-1/05-2로 나뉘는 실패 종류. (F-05-02 / F-05-03) */
export type AnalysisFailureType = "FACE_NOT_DETECTED" | "COMPOSITE_FAILED";

/** 05-1에서 보여 줄 얼굴 인식 실패 사유. location.state 또는 ?reason= 쿼리로 넘긴다. */
export const FACE_FAILURE_REASONS = [
  "NO_FACE",
  "MULTIPLE_FACES",
  "TOO_DARK",
] as const;
export type FaceFailureReason = (typeof FACE_FAILURE_REASONS)[number];

export function isFaceFailureReason(
  value: unknown,
): value is FaceFailureReason {
  return FACE_FAILURE_REASONS.some((reason) => reason === value);
}

/** 05 → 05-1 (navigate state). 사진은 더 쓰지 않으므로 05-1이 object URL을 정리한다. */
export interface FaceNotDetectedState {
  reason?: FaceFailureReason;
  facePhotoUrl?: string;
}

/** 05 → 05-2 (navigate state). '다시 시도'로 05에 돌아갈 때 그대로 다시 넘긴다. */
export type CompositeFailedState = AnalyzeRouteState;

/** 단계별로 달라지는 값만 모은 설정. AnalysisLoadingLayout에 주입한다. */
export interface AnalysisStageConfig {
  pose: "peek" | "expect";
  /** stage1.svg / stage2.svg. 트랙(#EEFAE4)과 채움(#4C9E55)이 함께 들어 있는 440×14 그림이다. */
  barSrc: string;
  /** 마스코트 + 문구 묶음의 가로 폭(px). 좁은 화면에서는 100%까지 줄어든다. */
  bundleWidth: number;
  title: string;
  subtitle: string;
}
