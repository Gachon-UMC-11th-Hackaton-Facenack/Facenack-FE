import { useCallback, useEffect, useRef, useState } from "react";

/** 03-1에서 보여 줄 원인: 권한 거부 / 카메라 없음 / 그 외(스트림 초기화 실패 등) */
export type CameraErrorType = "permission" | "not-found" | "unknown";

/** 03 → 04 → 05 / 03-1 이동 경로. */
export const CAMERA_ROUTES = {
  guide: "/face",
  unavailable: "/face/camera-error",
  capture: "/face/capture",
  // TODO: 05 분석 화면을 만들 때 이 경로로 App.tsx에 라우트를 연결한다(경로가 다르면 여기만 바꾼다).
  analyze: "/face/analyze",
} as const;

export type CameraResult =
  | { ok: true }
  | { ok: false; errorType: CameraErrorType };

/** getUserMedia가 던진 예외를 03-1의 원인 3가지로 나눈다. */
export function toCameraErrorType(error: unknown): CameraErrorType {
  const name =
    typeof error === "object" && error !== null && "name" in error
      ? String(error.name)
      : "";
  switch (name) {
    case "NotAllowedError": // 사용자가 거부했거나 브라우저·OS 설정에서 막힘
    case "PermissionDeniedError": // 구형 브라우저
    case "SecurityError": // 보안 컨텍스트(https)가 아니거나 permissions-policy로 막힘
      return "permission";
    case "NotFoundError": // 카메라 장치가 없음
    case "DevicesNotFoundError": // 구형 브라우저
      return "not-found";
    default: // NotReadableError(다른 앱이 사용 중), AbortError, TypeError 등
      return "unknown";
  }
}

/**
 * 권한 요청만 확인하고 스트림은 바로 끈다.
 * MediaStream은 router state로 넘길 수 없고 켜 둔 채 화면을 옮기면 카메라 표시등이 계속 켜지므로,
 * 04에서 getUserMedia를 다시 호출한다. 한 번 허용하면 브라우저가 다시 묻지 않는다.
 */
async function probeCamera(): Promise<CameraResult> {
  if (!navigator.mediaDevices?.getUserMedia)
    return { ok: false, errorType: "unknown" };
  try {
    const stream = await navigator.mediaDevices.getUserMedia({
      video: true,
      audio: false,
    });
    stream.getTracks().forEach((track) => track.stop());
    return { ok: true };
  } catch (error) {
    return { ok: false, errorType: toCameraErrorType(error) };
  }
}

export function useCameraAccess() {
  const [isRequesting, setIsRequesting] = useState(false);
  const isBusy = useRef(false);
  const isMounted = useRef(true);

  useEffect(() => {
    isMounted.current = true;
    return () => {
      isMounted.current = false;
    };
  }, []);

  /** 이미 요청 중이면 null을 돌려준다(중복 클릭 방지). */
  const requestCamera = useCallback(async (): Promise<CameraResult | null> => {
    if (isBusy.current) return null;
    isBusy.current = true;
    setIsRequesting(true);
    const result = await probeCamera();
    isBusy.current = false;
    if (isMounted.current) setIsRequesting(false);
    return result;
  }, []);

  return { isRequesting, requestCamera };
}
