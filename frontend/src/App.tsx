import { Routes, Route } from 'react-router-dom';
import ErrorBoundary from './components/ui/ErrorBoundary';
import ToastContainer from './components/ui/Toast';
import AppLayout from './components/layout/AppLayout';
import Dashboard from './pages/Dashboard';
import Editor from './pages/Editor';
import ATSAnalysis from './pages/ATSAnalysis';
import JobMatch from './pages/JobMatch';

function PageFallback() {
  return (
    <div className="flex items-center justify-center py-20 px-6 text-center text-slate-500">
      <p>页面加载失败，请刷新重试。</p>
    </div>
  );
}

export default function App() {
  return (
    <>
      <Routes>
        <Route element={<AppLayout />}>
          <Route
            path="/"
            element={
              <ErrorBoundary fallback={<PageFallback />}>
                <Dashboard />
              </ErrorBoundary>
            }
          />
          <Route
            path="/editor"
            element={
              <ErrorBoundary fallback={<PageFallback />}>
                <Editor />
              </ErrorBoundary>
            }
          />
          <Route
            path="/ats"
            element={
              <ErrorBoundary fallback={<PageFallback />}>
                <ATSAnalysis />
              </ErrorBoundary>
            }
          />
          <Route
            path="/match"
            element={
              <ErrorBoundary fallback={<PageFallback />}>
                <JobMatch />
              </ErrorBoundary>
            }
          />
        </Route>
      </Routes>
      <ToastContainer />
    </>
  );
}
