import { useState } from "react";
import { useLocation, useNavigate } from "react-router";
import CameraStage from "../components/CameraStage";
import Header from "../components/Header";
import Kiosk from "../components/Kiosk";
import Mascot from "../components/Mascot";
import SpeechBubble from "../components/SpeechBubble";
import {
  CAMERA_ROUTES,
  useCameraAccess,
  type CameraErrorType,
} from "../hooks/useCameraAccess";
import { useMember } from "../hooks/useMember";

/** 03에서 navigate(CAMERA_ROUTES.unavailable, { state })로 넘긴다. */
export interface CameraUnavailableState {
  errorType: CameraErrorType;
}

const ERROR_MESSAGES: Record<CameraErrorType, string> = {
  permission: "권한 거부: 브라우저 설정에서 카메라 권한을 허용해 주세요.",
  "not-found": "카메라 없음: 연결된 카메라를 찾지 못했어요.",
  unknown:
    "카메라를 시작하지 못했어요. 다른 앱에서 카메라를 쓰고 있지 않은지 확인하고 다시 시도해 주세요.",
};

interface CameraUnavailablePageProps {
  /** 없으면 라우트 state, 그것도 없으면 'permission'으로 본다. */
  errorType?: CameraErrorType;
  /** '다시 시도'를 누를 때 먼저 호출된다(분석·로그용). 재요청 자체는 이 페이지가 한다. */
  onRetry?: () => void;
}

/** 03-1 카메라를 쓸 수 없음 */
export default function CameraUnavailablePage({
  errorType: errorTypeProp,
  onRetry,
}: CameraUnavailablePageProps) {
  const navigate = useNavigate();
  const routeState = useLocation().state as CameraUnavailableState | null;
  const { nickname, logout } = useMember();
  const { isRequesting, requestCamera } = useCameraAccess();
  // 다시 시도해도 실패하면 이 값이 03에서 넘어온 원인을 덮어쓴다.
  const [failure, setFailure] = useState<{
    errorType: CameraErrorType;
    attempt: number;
  } | null>(null);

  const errorType =
    failure?.errorType ??
    errorTypeProp ??
    routeState?.errorType ??
    "permission";

  const handleRetry = async () => {
    onRetry?.();
    const result = await requestCamera();
    if (!result) return;

    if (result.ok) {
      // 뒤로 가기로 오류 화면에 돌아오지 않게 교체한다.
      navigate(CAMERA_ROUTES.capture, { replace: true });
    } else {
      setFailure((prev) => ({
        errorType: result.errorType,
        attempt: (prev?.attempt ?? 0) + 1,
      }));
    }
  };

  return (
    <>
      <Header bordered nickname={nickname} onLogout={logout} />
      <CameraStage backgroundOpacity={0.18}>
        <div className="absolute" style={{ top: 538, left: 90 }}>
          <Mascot pose="sad" size={260} className="block" />
        </div>
        <SpeechBubble
          top={452}
          left={60}
          title="카메라를 켤 수 없어요"
          description="아래 내용을 확인하고 다시 시도해 주세요."
        />
        <Kiosk
          state="error"
          ctaLabel="다시 시도"
          loadingLabel="다시 확인하는 중…"
          onCtaClick={handleRetry}
          isLoading={isRequesting}
          notice={errorType === "unknown" ? ERROR_MESSAGES.unknown : undefined}
        />
        {/* 오류 이미지는 스크린 리더에서 숨기므로 원인을 텍스트로 알려 준다. key로 재시도 때마다 다시 읽힌다. */}
        <p key={failure?.attempt ?? 0} role="alert" className="sr-only">
          {ERROR_MESSAGES[errorType]}
        </p>
      </CameraStage>
    </>
  );
}
