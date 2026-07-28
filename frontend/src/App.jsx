import { BrowserRouter, Routes, Route } from "react-router-dom";
import Navbar from "./components/Navbar";
import { ToastProvider } from "./components/Toast";
import BillsListPage from "./pages/BillsListPage";
import UploadPage from "./pages/UploadPage";
import StatusPage from "./pages/StatusPage";
import ReviewPage from "./pages/ReviewPage";

function App() {
  return (
    <BrowserRouter>
      <ToastProvider>
        <Navbar />
        <main className="app-content">
          <Routes>
            <Route path="/" element={<BillsListPage />} />
            <Route path="/upload" element={<UploadPage />} />
            <Route path="/bills/:id/status" element={<StatusPage />} />
            <Route path="/bills/:id/review" element={<ReviewPage />} />
          </Routes>
        </main>
      </ToastProvider>
    </BrowserRouter>
  );
}

export default App;