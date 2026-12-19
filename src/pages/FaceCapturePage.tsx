import { useEffect, useRef, useState, type RefObject } from "react";
import { useNavigate } from "react-router";
import Button from "../components/Button";
import CameraStage from "../components/CameraStage";
import CaptureKiosk from "../components/CaptureKiosk";
import Header from "../components/Header";
import Mascot from "../components/Mascot";
import SpeechBubble from "../components/SpeechBubble";
import Toast from "../components/Toast";
import { CAMERA_ROUTES, type CameraErrorType } from "../hooks/useCameraAccess";
import {
  SELFIE_MIRROR,
  captureFrame,
  useCameraStream,
} from "../hooks/useCameraStream";
import { useMember } from "../hooks/useMember";
import type { CameraUnavailableState } from "./CameraUnavailablePage";

/** 04 촬영 / 04-1 촬영 확인은 한 페이지 안에서 step으로 전환한다. */
type Step = "capturing" | "confirm";

/** 04-1에서 '이 사진으로 분석'을 누르면 05 분석 단계로 넘기는 값. */
export interface AnalyzeRouteState {
  /** 서버로 보낼 JPEG. FormData.append('image', photo, 'face.jpg')로 POST /api/generations에 올린다. */
  photo: Blob;
  /** 결과 화면(ResultPage)의 '내 얼굴'에 쓰는 object URL. 넘겨받은 쪽이 더 안 쓸 때 revokeObjectURL 한다. */
  facePhotoUrl: string;
}

/** 04 / 04-1 시안은 store.svg를 흰 바탕 위에 약 56%로 얹은 색이다(시안 픽셀 대조). 03과 같은 진하기로 맞추려면 CameraStage에서 이 prop을 뺀다. */
const BACKGROUND_OPACITY = 0.56;

const STEPS = {
  capturing: {
    pose: "camera",
    bubbleTop: 356,
    title: "점선 안에\n얼굴을 맞춰 주세요",
    description:
      "정면을 바라봐 주세요.\n모자나 마스크는 벗어 주세요.\n밝은 곳에서 찍으면 더 잘 나와요.",
  },
  confirm: {
    pose: "peek",
    bubbleTop: 398,
    title: "이 사진으로 닮은\n과자를 찾아볼까요?",
    description: "마음에 들지 않으면 다시 찍을 수 있어요.",
  },
} as const;

interface FaceCapturePageProps {
  /** '이 사진으로 분석'을 눌렀을 때. 기본은 05 분석 단계(CAMERA_ROUTES.analyze)로 이동. */
  onAnalyze?: (state: AnalyzeRouteState) => void;
}

/** 04 카메라 촬영 + 04-1 촬영 확인 */
export default function FaceCapturePage({ onAnalyze }: FaceCapturePageProps) {
  const navigate = useNavigate();
  const { nickname, logout } = useMember();
  const [step, setStep] = useState<Step>("capturing");
  const [photo, setPhoto] = useState<{ blob: Blob; url: string } | null>(null);
  const [isCapturing, setIsCapturing] = useState(false);
  const [isCaptureFailed, setIsCaptureFailed] = useState(false);

  const isMounted = useRef(true);
  const isBusy = useRef(false);
  /** 05로 넘긴 뒤에는 object URL의 주인이 바뀌므로 여기서 revoke하지 않는다. */
  const isHandedOff = useRef(false);
  const photoUrlRef = useRef<string | null>(null);

  // 카메라가 막히거나 끊기면 03-1로 보낸다. 뒤로 가기로 빈 촬영 화면에 돌아오지 않게 교체한다.
  const handleCameraError = (errorType: CameraErrorType) => {
    const state: CameraUnavailableState = { errorType };
    navigate(CAMERA_ROUTES.unavailable, { replace: true, state });
  };

  // 04(capturing)에서만 카메라를 켠다. 04-1(confirm)로 넘어가는 순간 트랙을 모두 끈다.
  const { videoRef, isLive } = useCameraStream({
    enabled: step === "capturing",
    onError: handleCameraError,
  });

  useEffect(() => {
    isMounted.current = true;
    return () => {
      isMounted.current = false;
      if (!isHandedOff.current && photoUrlRef.current) {
        URL.revokeObjectURL(photoUrlRef.current);
      }
    };
  }, []);

  // 캡처 실패 안내는 3초 뒤 사라진다.
  useEffect(() => {
    if (!isCaptureFailed) return;
    const timer = setTimeout(() => setIsCaptureFailed(false), 3000);
    return () => clearTimeout(timer);
  }, [isCaptureFailed]);

  const discardPhoto = () => {
    if (photoUrlRef.current) URL.revokeObjectURL(photoUrlRef.current);
    photoUrlRef.current = null;
    setPhoto(null);
  };

  /** 촬영하기 → 04-1. 프레임을 먼저 뜬 뒤에 step을 바꿔야(=스트림이 꺼지기 전에) 검은 화면이 찍히지 않는다. */
  const handleCapture = async () => {
    const video = videoRef.current;
    if (!video || !isLive || isBusy.current) return;
    isBusy.current = true;
    setIsCapturing(true);
    setIsCaptureFailed(false);
    try {
      const blob = await captureFrame(video);
      if (!isMounted.current) return;
      const url = URL.createObjectURL(blob);
      photoUrlRef.current = url;
      setPhoto({ blob, url });
      setStep("confirm");
    } catch {
      if (isMounted.current) setIsCaptureFailed(true);
    } finally {
      isBusy.current = false;
      if (isMounted.current) setIsCapturing(false);
    }
  };

  /** 다시 찍기 → 04 */
  const handleRetake = () => {
    discardPhoto();
    setStep("capturing");
  };

  /** 이 사진으로 분석 → 05 */
  const handleAnalyze = () => {
    if (!photo || isHandedOff.current) return;
    isHandedOff.current = true;
    const state: AnalyzeRouteState = {
      photo: photo.blob,
      facePhotoUrl: photo.url,
    };
    if (onAnalyze) onAnalyze(state);
    else navigate(CAMERA_ROUTES.analyze, { state });
  };

  const { pose, bubbleTop, title, description } = STEPS[step];
  const isCapturingStep = step === "capturing";

  return (
    <>
      <Header bordered nickname={nickname} onLogout={logout} />
      <CameraStage backgroundOpacity={BACKGROUND_OPACITY}>
        {/* 04와 04-1이 같은 슬롯을 쓴다(03과 같은 자리·크기). 포즈만 바꾸므로 레이아웃이 밀리지 않는다. */}
        <div className="absolute" style={{ top: 541, left: 90 }}>
          <Mascot pose={pose} size={260} className="block" />
        </div>
        <SpeechBubble
          top={bubbleTop}
          left={60}
          title={title}
          description={description}
        />
        <CaptureKiosk
          variant={isCapturingStep ? "live" : "review"}
          screen={
            isCapturingStep ? (
              <LiveScreen videoRef={videoRef} isLive={isLive} />
            ) : (
              photo && (
                <img
                  src={photo.url}
                  alt="방금 찍은 사진"
                  className="absolute inset-0 size-full object-cover"
                />
              )
            )
          }
          actions={
            isCapturingStep ? (
              <Button
                className="w-[400px] rounded-3xl!"
                disabled={!isLive || isCapturing}
                onClick={handleCapture}
              >
                촬영하기
              </Button>
            ) : (
              <>
                <Button
                  variant="secondary"
                  className="w-[294px] rounded-3xl!"
                  onClick={handleRetake}
                >
                  다시 찍기
                </Button>
                <Button
                  className="w-[294px] rounded-3xl!"
                  onClick={handleAnalyze}
                  autoFocus
                >
                  이 사진으로 분석
                </Button>
              </>
            )
          }
        />

        <p role="status" className="sr-only">
          {isCapturingStep
            ? isLive
              ? "카메라가 켜졌어요."
              : ""
            : "사진을 찍었어요. 확인해 주세요."}
        </p>
      </CameraStage>

      {isCaptureFailed && (
        <div className="fixed bottom-10 left-1/2 -translate-x-1/2">
          <Toast variant="error">
            사진을 찍지 못했어요. 다시 시도해 주세요.
          </Toast>
        </div>
      )}
    </>
  );
}

interface LiveScreenProps {
  videoRef: RefObject<HTMLVideoElement | null>;
  isLive: boolean;
}

/** 04 모니터 안: 실시간 영상 + 얼굴 가이드 점선(F-04-01) + '카메라 켜짐' 표시(F-04-01). */
function LiveScreen({ videoRef, isLive }: LiveScreenProps) {
  return (
    <>
      <video
        ref={videoRef}
        autoPlay
        playsInline
        muted
        aria-label="내 얼굴이 보이는 카메라 화면"
        className={`absolute inset-0 size-full object-cover ${
          SELFIE_MIRROR ? "-scale-x-100" : ""
        } ${isLive ? "" : "invisible"}`}
      />

      {/* SVG 바탕의 점선과 같은 타원(중심 286,228 / 반지름 136×176 / 선 3px / 점선 12-10). 영상 위에 다시 그린다. */}
      <svg
        aria-hidden="true"
        width={572}
        height={456}
        viewBox="0 0 572 456"
        fill="none"
        className="pointer-events-none absolute inset-0"
      >
        <ellipse
          cx={286}
          cy={228}
          rx={136}
          ry={176}
          strokeWidth={3}
          strokeDasharray="12 10"
          className="stroke-neutral-900"
        />
      </svg>

      {isLive ? (
        <span className="absolute top-4 left-4 flex h-8 items-center gap-2 rounded-lg bg-white px-3 text-caption">
          <span aria-hidden="true" className="size-2 rounded-full bg-red-500" />
          카메라 켜짐
        </span>
      ) : (
        <p className="absolute inset-0 flex items-center justify-center text-body">
          카메라 켜는 중…
        </p>
      )}
    </>
  );
}
