import { Route, Routes, useLocation } from "react-router";
import ErrorBoundary from "./components/ErrorBoundary";
import ExceptionPage from "./pages/ExceptionPage";
import CommunityPage from "./pages/CommunityPage";
import ComponentsPage from "./pages/ComponentsPage";
import PostDetailPage from "./pages/PostDetailPage";
import ResultPage from "./pages/ResultPage";
import LoginPage from "./pages/LoginPage";

export default function App() {
  // 주소가 바뀌면 오류 화면에서 벗어나도록 key로 경계를 새로 만든다.
  const { pathname } = useLocation();

  return (
    <ErrorBoundary key={pathname}>
      <Routes>
        <Route path="/" element={<LoginPage />} />
        <Route path="/login" element={<LoginPage />} />

        <Route path="/face/result" element={<ResultPage />} />
        <Route path="/community" element={<CommunityPage />} />
        <Route path="/community/:postId" element={<PostDetailPage />} />

        <Route path="/components" element={<ComponentsPage />} />
        <Route path="*" element={<ExceptionPage variant="notFound" />} />
      </Routes>
    </ErrorBoundary>
  );
}
