import { Route, Routes } from "react-router";
import ComponentsPage from "./pages/ComponentsPage";
import ResultPage from "./pages/ResultPage";
import LoginPage from "./pages/LoginPage";

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<LoginPage />} />
      <Route path="/login" element={<LoginPage />} />

      <Route path="/face/result" element={<ResultPage />} />

      <Route path="*" element={<ComponentsPage />} />
    </Routes>
  );
}
