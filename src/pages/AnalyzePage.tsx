import { useState } from "react";
import { Navigate, useLocation } from "react-router";
import LeaveConfirmModal from "../components/LeaveConfirmModal";
import { CAMERA_ROUTES } from "../hooks/useCameraAccess";
import { useMember } from "../hooks/useMember";
import { useSnackAnalysis } from "../hooks/useSnackAnalysis";
import AnalysisCompositingPage from "./AnalysisCompositingPage";
import AnalysisFindingSnackPage from "./AnalysisFindingSnackPage";
import type { AnalyzeRouteState } from "./FaceCapturePage";

/**
 * 05 분석 중. 요청은 이 화면 하나가 보내고, 단계(과자 찾기 / 사진 합성)에 따라 보여 주는 화면만 바뀐다.
 * 결과는 06(성공), 05-1(얼굴 인식 실패), 05-2(합성 실패·시간 초과)로 나뉜다.
 */
export default function AnalyzePage() {
  const { nickname, logout } = useMember();
  const state = useLocation().state as AnalyzeRouteState | null;
  // 로그아웃은 토큰부터 지우므로, 나가기를 확인받은 뒤에만 실행한다.
  const [confirmLogout, setConfirmLogout] = useState(false);
  const { stage, progress, cancel, leaveBlocker } = useSnackAnalysis(state);

  // 새로고침하면 사진이 사라지므로 촬영 안내부터 다시 한다.
  if (!state) return <Navigate to={CAMERA_ROUTES.guide} replace />;

  const View =
    stage === "compositing"
      ? AnalysisCompositingPage
      : AnalysisFindingSnackPage;
  return (
    <>
      <View
        progress={progress}
        onCancel={cancel}
        nickname={nickname}
        onLogout={logout && (() => setConfirmLogout(true))}
      />
      {leaveBlocker.state === "blocked" && (
        <LeaveConfirmModal
          onStay={() => leaveBlocker.reset()}
          onLeave={() => leaveBlocker.proceed()}
        />
      )}
      {confirmLogout && (
        <LeaveConfirmModal
          onStay={() => setConfirmLogout(false)}
          onLeave={() => logout?.()}
        />
      )}
    </>
  );
}
