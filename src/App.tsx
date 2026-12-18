import { Route, Routes } from "react-router";
import CommunityPage from "./pages/CommunityPage";
import ComponentsPage from "./pages/ComponentsPage";
import PostDetailPage from "./pages/PostDetailPage";
import ResultPage from "./pages/ResultPage";
import LoginPage from "./pages/LoginPage";
import MyPostsPage from "./pages/MyPostsPage";

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<LoginPage />} />
      <Route path="/login" element={<LoginPage />} />

      <Route path="/face/result" element={<ResultPage />} />
      <Route path="/community" element={<CommunityPage />} />
      <Route path="/community/:postId" element={<PostDetailPage />} />

      <Route path="/my-posts" element={<MyPostsPage />} />

      <Route path="*" element={<ComponentsPage />} />
    </Routes>
  );
}
