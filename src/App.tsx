import { Route, Routes, useLocation } from "react-router";
import ErrorBoundary from "./components/ErrorBoundary";
import ExceptionPage from "./pages/ExceptionPage";
import CameraGuidePage from "./pages/CameraGuidePage";
import CameraUnavailablePage from "./pages/CameraUnavailablePage";
import FaceCapturePage from "./pages/FaceCapturePage";
import CommunityPage from "./pages/CommunityPage";
import ComponentsPage from "./pages/ComponentsPage";
import PostDetailPage from "./pages/PostDetailPage";
import AnalyzePage from "./pages/AnalyzePage";
import CompositeFailedPage from "./pages/CompositeFailedPage";
import FaceNotDetectedPage from "./pages/FaceNotDetectedPage";
import ResultPage from "./pages/ResultPage";
import LoginPage from "./pages/LoginPage";
import SignupPage from "./pages/SignupPage";
import MyPostsPage from "./pages/MyPostsPage";
import SnackBookPage from "./pages/SnackBookPage";
import OnboardingPage from "./pages/OnboardingPage";

export default function App() {
  // 이동할 때마다(같은 주소로 다시 이동해도) 오류 화면에서 벗어나도록 key로 경계를 새로 만든다.
  const { key } = useLocation();

  return (
    <ErrorBoundary key={key}>
      <Routes>
        {/* 온보딩 */}
        <Route path="/" element={<OnboardingPage />} />
        <Route path="/onboarding" element={<OnboardingPage />} />

        {/* 로그인 */}
        <Route path="/login" element={<LoginPage />} />

        {/* 회원가입 */}
        <Route path="/signup" element={<SignupPage />} />
        <Route path="/02" element={<SignupPage />} />

        {/* 03 카메라 켜기 안내 / 03-1 카메라를 쓸 수 없음 / 04 촬영 + 04-1 촬영 확인 */}
        <Route path="/face" element={<CameraGuidePage />} />
        <Route path="/face/camera-error" element={<CameraUnavailablePage />} />
        <Route path="/face/capture" element={<FaceCapturePage />} />

        {/* 결과 */}
        <Route path="/face/analyze" element={<AnalyzePage />} />
        <Route
          path="/face/analyze/face-error"
          element={<FaceNotDetectedPage />}
        />
        <Route path="/face/analyze/failed" element={<CompositeFailedPage />} />
        <Route path="/face/result" element={<ResultPage />} />

        {/* 커뮤니티 */}
        <Route path="/community" element={<CommunityPage />} />
        <Route path="/community/:postId" element={<PostDetailPage />} />

        {/* 내 게시물 */}
        <Route path="/my-posts" element={<MyPostsPage />} />
        <Route path="/snack-book" element={<SnackBookPage />} />

        {/* 개발/컴포넌트 및 그 외 경로 */}
        <Route path="/components" element={<ComponentsPage />} />
        <Route path="*" element={<ExceptionPage variant="notFound" />} />
      </Routes>
    </ErrorBoundary>
  );
}
