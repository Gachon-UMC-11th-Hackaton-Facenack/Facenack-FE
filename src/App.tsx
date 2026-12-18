import { Route, Routes } from "react-router";
import CommunityPage from "./pages/CommunityPage";
import ComponentsPage from "./pages/ComponentsPage";
import PostDetailPage from "./pages/PostDetailPage";
import ResultPage from "./pages/ResultPage";
import LoginPage from "./pages/LoginPage";
import SignupPage from "./pages/SignupPage";

export default function App() {
  return (
    <Routes>
      {/* 로그인 */}
      <Route path="/" element={<LoginPage />} />
      <Route path="/login" element={<LoginPage />} />

      {/* 회원가입 */}
      <Route path="/signup" element={<SignupPage />} />
      <Route path="/02" element={<SignupPage />} />

      {/* 결과 */}
      <Route path="/face/result" element={<ResultPage />} />

      {/* 커뮤니티 */}
      <Route path="/community" element={<CommunityPage />} />
      <Route path="/community/:postId" element={<PostDetailPage />} />

      {/* 그 외 경로 */}
      <Route path="*" element={<ComponentsPage />} />
    </Routes>
  );
}
