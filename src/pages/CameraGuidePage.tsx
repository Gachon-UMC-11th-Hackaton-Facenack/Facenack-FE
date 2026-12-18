import { useNavigate } from "react-router";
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
import type { CameraUnavailableState } from "./CameraUnavailablePage";

interface CameraGuidePageProps {
  /** 권한을 허용받았을 때. 기본은 04 촬영 화면으로 이동. */
  onGranted?: () => void;
  /** 거부·카메라 없음·초기화 실패일 때. 기본은 03-1로 이동. */
  onFailed?: (errorType: CameraErrorType) => void;
}

/** 03 카메라 켜기 안내 */
export default function CameraGuidePage({
  onGranted,
  onFailed,
}: CameraGuidePageProps) {
  const navigate = useNavigate();
  const { nickname, logout } = useMember();
  const { isRequesting, requestCamera } = useCameraAccess();

  const handleStart = async () => {
    const result = await requestCamera();
    if (!result) return;

    if (result.ok) {
      if (onGranted) onGranted();
      else navigate(CAMERA_ROUTES.capture);
    } else if (onFailed) {
      onFailed(result.errorType);
    } else {
      const state: CameraUnavailableState = { errorType: result.errorType };
      navigate(CAMERA_ROUTES.unavailable, { state });
    }
  };

  return (
    <>
      <Header bordered nickname={nickname} onLogout={logout} />
      <CameraStage>
        <div className="absolute" style={{ top: 541, left: 90 }}>
          <Mascot pose="camera" size={260} className="block" />
        </div>
        <SpeechBubble
          top={415}
          left={60}
          title="이제 카메라를 켤게요"
          description={
            "브라우저가 물어보면 ‘허용’을 눌러 주세요.\n사진은 ‘촬영하기’를 눌러야 찍혀요."
          }
        />
        <Kiosk
          state="off"
          ctaLabel="카메라 켜기"
          onCtaClick={handleStart}
          isLoading={isRequesting}
        />
      </CameraStage>
    </>
  );
}
