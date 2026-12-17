import { Route, Routes } from 'react-router'
import CommunityPage from './pages/CommunityPage'
import ComponentsPage from './pages/ComponentsPage'
import PostDetailPage from './pages/PostDetailPage'
import ResultPage from './pages/ResultPage'

export default function App() {
  return (
    <Routes>
      <Route path="/face/result" element={<ResultPage />} />
      <Route path="/community" element={<CommunityPage />} />
      <Route path="/community/:postId" element={<PostDetailPage />} />
      {/* 페이지를 추가하면 path를 "/components"로 바꾸거나 이 라우트를 지운다. */}
      <Route path="*" element={<ComponentsPage />} />
    </Routes>
  )
}
