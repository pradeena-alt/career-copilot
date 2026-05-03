import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { ThemeProvider, CssBaseline } from '@mui/material';
import { theme } from './theme';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import Layout from './components/Layout';
import AuthPage from './pages/AuthPage';
import ResumeAnalyzerPage from './pages/ResumeAnalyzerPage';
import PipelineTrackerPage from './pages/PipelineTrackerPage';
import SkillGapAnalyzerPage from './pages/SkillGapAnalyzerPage';
import AnalyticsPage from './pages/AnalyticsPage';

export default function App() {
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <AuthProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/login" element={<AuthPage />} />
            <Route path="/dashboard" element={
              <ProtectedRoute>
                <Layout><Navigate to="/dashboard/resume" replace /></Layout>
              </ProtectedRoute>
            } />
            <Route path="/dashboard/resume" element={
              <ProtectedRoute><Layout><ResumeAnalyzerPage /></Layout></ProtectedRoute>
            } />
            <Route path="/dashboard/pipeline" element={
              <ProtectedRoute><Layout><PipelineTrackerPage /></Layout></ProtectedRoute>
            } />
            <Route path="/dashboard/skills" element={
              <ProtectedRoute><Layout><SkillGapAnalyzerPage /></Layout></ProtectedRoute>
            } />
            <Route path="/dashboard/analytics" element={
              <ProtectedRoute><Layout><AnalyticsPage /></Layout></ProtectedRoute>
            } />
            <Route path="*" element={<Navigate to="/login" replace />} />
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </ThemeProvider>
  );
}
