import { BrowserRouter, Link, Route, Routes } from 'react-router-dom';
import { MotionConfig } from 'framer-motion';
import { AuthProvider, useAuth } from './context/AuthContext';
import { NotificationProvider } from './context/NotificationContext';
import { ToastContainer } from './components/common/ToastContainer';
import { HardwareFlipReveal } from './components/common/HardwareFlipReveal';
import {
  ProtectedRoute,
  AdminRoute,
  PublicOnlyRoute,
} from './routes/ProtectedRoute';

import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import ForgotPassword from './pages/ForgotPassword';
import Dashboard from './pages/Dashboard';
import Explore from './pages/Explore';
import ReportLost from './pages/ReportLost';
import ReportFound from './pages/ReportFound';
import ItemDetails from './pages/ItemDetails';
import MyReports from './pages/MyReports';
import MyClaims from './pages/MyClaims';
import Notifications from './pages/Notifications';
import AdminDashboard from './pages/AdminDashboard';

function PostLoginRevealHost() {
  const { showDashboardReveal, dismissDashboardReveal, isAuthenticated } = useAuth();
  let pendingFlag = false;
  if (!showDashboardReveal && isAuthenticated) {
    try {
      const ts = Number(sessionStorage.getItem('findit_login_reveal') || '0');
      if (ts > 0 && Date.now() - ts < 2500) {
        pendingFlag = true;
      }
    } catch {
      // Ignore storage errors
    }
  }
  return (
    <HardwareFlipReveal
      active={Boolean(showDashboardReveal || pendingFlag)}
      onComplete={dismissDashboardReveal}
    />
  );
}

function NotFoundPage() {
  return (
    <div className="min-h-screen bg-[#070709] text-[#F5F5F7] flex flex-col items-center justify-center px-4 text-center">
      <p className="font-mono text-xs uppercase tracking-widest text-sky-400 font-bold">404</p>
      <h1 className="mt-2 font-serif text-4xl">Page not found</h1>
      <p className="mt-2 text-sm text-[#9A9AA8]">
        The page you requested does not exist or has been moved.
      </p>
      <Link to="/" className="btn-primary mt-6 text-xs">
        Return Home
      </Link>
    </div>
  );
}

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <AuthProvider>
        <NotificationProvider>
          <BrowserRouter>
            <Routes>
              {/* Public Routes */}
              <Route path="/" element={<Home />} />
              <Route path="/explore" element={<Explore />} />
              <Route path="/items/:id" element={<ItemDetails />} />
              <Route
                path="/login"
                element={
                  <PublicOnlyRoute>
                    <Login />
                  </PublicOnlyRoute>
                }
              />
              <Route
                path="/register"
                element={
                  <PublicOnlyRoute>
                    <Register />
                  </PublicOnlyRoute>
                }
              />
              <Route path="/forgot-password" element={<ForgotPassword />} />
              <Route path="/reset-password" element={<ForgotPassword />} />

              {/* Authenticated User Routes */}
              <Route
                path="/dashboard"
                element={
                  <ProtectedRoute>
                    <Dashboard />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/report-lost"
                element={
                  <ProtectedRoute>
                    <ReportLost />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/report-found"
                element={
                  <ProtectedRoute>
                    <ReportFound />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/my-reports"
                element={
                  <ProtectedRoute>
                    <MyReports />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/my-claims"
                element={
                  <ProtectedRoute>
                    <MyClaims />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/notifications"
                element={
                  <ProtectedRoute>
                    <Notifications />
                  </ProtectedRoute>
                }
              />

              {/* Admin Protected Route */}
              <Route
                path="/admin"
                element={
                  <AdminRoute>
                    <AdminDashboard />
                  </AdminRoute>
                }
              />

              <Route path="*" element={<NotFoundPage />} />
            </Routes>
            <PostLoginRevealHost />
            <ToastContainer />
          </BrowserRouter>
        </NotificationProvider>
      </AuthProvider>
    </MotionConfig>
  );
}
