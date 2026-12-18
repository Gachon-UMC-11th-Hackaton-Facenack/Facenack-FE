import { Route, Routes, useLocation } from "react-router";
import ErrorBoundary from "./components/ErrorBoundary";
import ExceptionPage from "./pages/ExceptionPage";
import CommunityPage from "./pages/CommunityPage";
import ComponentsPage from "./pages/ComponentsPage";
import PostDetailPage from "./pages/PostDetailPage";
import ResultPage from "./pages/ResultPage";
import LoginPage from "./pages/LoginPage";
import MyPostsPage from "./pages/MyPostsPage";
import SnackBookPage from "./pages/SnackBookPage";

export default function App() {
  // 이동할 때마다(같은 주소로 다시 이동해도) 오류 화면에서 벗어나도록 key로 경계를 새로 만든다.
  const { key } = useLocation();

  return (
    <ErrorBoundary key={key}>
      <Routes>
        <Route path="/" element={<LoginPage />} />
        <Route path="/login" element={<LoginPage />} />

        <Route path="/face/result" element={<ResultPage />} />
        <Route path="/community" element={<CommunityPage />} />
        <Route path="/community/:postId" element={<PostDetailPage />} />

        <Route path="/my-posts" element={<MyPostsPage />} />
        <Route path="/snack-book" element={<SnackBookPage />} />

        <Route path="/components" element={<ComponentsPage />} />
        <Route path="*" element={<ExceptionPage variant="notFound" />} />
      </Routes>
    </ErrorBoundary>
  );
}
