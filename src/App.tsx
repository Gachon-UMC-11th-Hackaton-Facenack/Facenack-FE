import { Route, Routes } from 'react-router'
import ComponentsPage from './pages/ComponentsPage'

export default function App() {
  return (
    <Routes>
      {/* 페이지를 추가하면 path를 "/components"로 바꾸거나 이 라우트를 지운다. */}
      <Route path="*" element={<ComponentsPage />} />
    </Routes>
  )
}
