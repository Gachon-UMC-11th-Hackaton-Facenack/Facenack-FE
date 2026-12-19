import { useEffect, useRef, useState } from "react";
import { toCameraErrorType, type CameraErrorType } from "./useCameraAccess";

/** 미리보기와 캡처본을 좌우 반전(거울)할지. 둘이 어긋나면 '방금 찍은 사진'이 뒤집혀 보이므로 한 값으로 맞춘다. */
export const SELFIE_MIRROR = true;

interface UseCameraStreamOptions {
  /** true인 동안만 카메라를 켠다. false가 되거나 화면을 떠나면 모든 트랙을 끈다. */
  enabled: boolean;
  /** 권한 거부·카메라 없음·장치 연결 끊김 등. 03-1로 보낼 때 쓴다. */
  onError: (errorType: CameraErrorType) => void;
}

/**
 * 04 촬영 화면용 카메라 스트림.
 * - enabled가 true가 될 때 getUserMedia를 한 번만 호출하고, false·언마운트 때 트랙을 stop()한다.
 * - StrictMode(개발)가 effect를 두 번 돌려도, 늦게 도착한 스트림은 cancelled 플래그로 바로 끄므로 카메라가 두 개 켜지지 않는다.
 * - videoRef는 enabled일 때 렌더되는 <video>에 연결한다.
 */
export function useCameraStream({ enabled, onError }: UseCameraStreamOptions) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [isLive, setIsLive] = useState(false);

  // onError가 바뀌어도 스트림을 다시 만들지 않도록 ref로 최신 값만 들고 있는다.
  const onErrorRef = useRef(onError);
  useEffect(() => {
    onErrorRef.current = onError;
  });

  useEffect(() => {
    // enabled일 때는 <video>가 이미 렌더된 상태다. cleanup에서도 같은 요소를 비우려고 미리 잡아 둔다.
    const video = videoRef.current;
    if (!enabled || !video) return;

    let cancelled = false;
    let stream: MediaStream | null = null;

    const stopStream = () => {
      stream?.getTracks().forEach((track) => track.stop());
      stream = null;
    };
    // track.stop()은 ended 이벤트를 내지 않으므로, 이 이벤트는 장치가 뽑히는 등 바깥 원인일 때만 온다.
    const handleEnded = () => {
      if (!cancelled) onErrorRef.current("unknown");
    };

    const start = async () => {
      if (!navigator.mediaDevices?.getUserMedia) {
        onErrorRef.current("unknown");
        return;
      }
      try {
        const nextStream = await navigator.mediaDevices.getUserMedia({
          video: {
            facingMode: "user",
            width: { ideal: 1280 },
            height: { ideal: 720 },
          },
          audio: false,
        });
        // 기다리는 사이 화면이 바뀌었거나 effect가 다시 돌았다면 이 스트림은 쓰지 않고 바로 끈다.
        if (cancelled) {
          nextStream.getTracks().forEach((track) => track.stop());
          return;
        }
        stream = nextStream;

        nextStream
          .getVideoTracks()
          .forEach((track) => track.addEventListener("ended", handleEnded));
        video.srcObject = nextStream;
        await video.play();
        if (!cancelled) setIsLive(true);
      } catch (error) {
        // cleanup이 srcObject를 비우면 play()가 AbortError로 끝난다. 이미 떠난 화면이므로 무시한다.
        if (cancelled) return;
        stopStream();
        onErrorRef.current(toCameraErrorType(error));
      }
    };

    void start();

    return () => {
      cancelled = true;
      stopStream();
      video.srcObject = null;
      setIsLive(false);
    };
  }, [enabled]);

  return { videoRef, isLive };
}

interface CaptureOptions {
  mirror?: boolean;
  /** 긴 변의 최대 픽셀. 업로드 용량을 줄이려고 넘으면 줄인다. */
  maxSide?: number;
  quality?: number;
}

/**
 * 재생 중인 <video>의 현재 프레임을 JPEG Blob으로 만든다.
 * 실패(영상 준비 전, 캔버스 미지원, 인코딩 실패)는 reject한다. 호출한 쪽이 사용자에게 알린다.
 */
export function captureFrame(
  video: HTMLVideoElement,
  {
    mirror = SELFIE_MIRROR,
    maxSide = 1280,
    quality = 0.92,
  }: CaptureOptions = {},
): Promise<Blob> {
  const { videoWidth, videoHeight } = video;
  if (!videoWidth || !videoHeight) {
    return Promise.reject(new Error("video-not-ready"));
  }

  const scale = Math.min(1, maxSide / Math.max(videoWidth, videoHeight));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(videoWidth * scale);
  canvas.height = Math.round(videoHeight * scale);

  const context = canvas.getContext("2d");
  if (!context) return Promise.reject(new Error("canvas-unsupported"));

  if (mirror) {
    context.translate(canvas.width, 0);
    context.scale(-1, 1);
  }
  context.drawImage(video, 0, 0, canvas.width, canvas.height);

  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => (blob ? resolve(blob) : reject(new Error("encode-failed"))),
      "image/jpeg",
      quality,
    );
  });
}
