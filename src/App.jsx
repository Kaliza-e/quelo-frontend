import { lazy, Suspense, useEffect, useState } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'sonner';
import ProtectedRoute from './components/ProtectedRoute';
import { QueloSplash } from './components/brand/QueloBrand';

// Code-split routes for fast initial load & PWA performance
const Splash = lazy(() => import('./pages/Splash'));
const Login = lazy(() => import('./pages/Login'));
const Register = lazy(() => import('./pages/Register'));
const ForgotPassword = lazy(() => import('./pages/ForgotPassword'));
const NotFound = lazy(() => import('./pages/NotFound'));

// Community App
const QueloHome = lazy(() => import('./pages/quelo/QueloHome'));
const SmartQueue = lazy(() => import('./pages/quelo/SmartQueue'));
const LostAndFound = lazy(() => import('./pages/quelo/LostAndFound'));
const Activity = lazy(() => import('./pages/quelo/Activity'));
const Profile = lazy(() => import('./pages/quelo/Profile'));

// Institution Workspace
const InstitutionOverview = lazy(() => import('./pages/institution/InstitutionOverview'));
const QueueOperatorDesk = lazy(() => import('./pages/institution/QueueOperatorDesk'));
const InstitutionServices = lazy(() => import('./pages/institution/InstitutionServices'));
const InstitutionLostFound = lazy(() => import('./pages/institution/InstitutionLostFound'));
const InstitutionStaffReports = lazy(() => import('./pages/institution/InstitutionStaffReports'));

// Platform Administration Workspace
const PlatformOverview = lazy(() => import('./pages/platform/PlatformOverview'));
const PlatformInstitutions = lazy(() => import('./pages/platform/PlatformInstitutions'));
const PlatformUsers = lazy(() => import('./pages/platform/PlatformUsers'));
const PlatformAuditSettings = lazy(() => import('./pages/platform/PlatformAuditSettings'));

function App() {
  const [isMobile, setIsMobile] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth < 640 : false
  );

  useEffect(() => {
    const onResize = () => setIsMobile(window.innerWidth < 640);
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  return (
    <>
      <Toaster
        position={isMobile ? 'top-center' : 'top-right'}
        offset={isMobile ? 12 : 20}
        gap={10}
        visibleToasts={4}
      />
      <Suspense fallback={<QueloSplash message="Loading Quelo…" />}>
        <Routes>
          {/* Entry Splash -> hydrates session & directs to Auth or Role Destination */}
          <Route path="/" element={<Splash />} />
          <Route path="/splash" element={<Splash />} />

          {/* Authentication */}
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />

          {/* Unified Community Services */}
          <Route path="/home" element={<QueloHome />} />
          <Route path="/queues" element={<SmartQueue />} />
          <Route path="/lost-found" element={<LostAndFound />} />
          <Route path="/activity" element={<Activity />} />
          <Route path="/profile" element={<Profile />} />

          {/* Institution Workspace (Operators & Institution Admins) */}
          <Route
            path="/institution"
            element={
              <ProtectedRoute allowedRoles={['OPERATOR', 'INSTITUTION_ADMIN', 'PLATFORM_ADMIN']}>
                <InstitutionOverview />
              </ProtectedRoute>
            }
          />
          <Route
            path="/institution/queue-desk"
            element={
              <ProtectedRoute allowedRoles={['OPERATOR', 'INSTITUTION_ADMIN', 'PLATFORM_ADMIN']}>
                <QueueOperatorDesk />
              </ProtectedRoute>
            }
          />
          <Route
            path="/institution/services"
            element={
              <ProtectedRoute allowedRoles={['INSTITUTION_ADMIN', 'PLATFORM_ADMIN']}>
                <InstitutionServices />
              </ProtectedRoute>
            }
          />
          <Route
            path="/institution/lost-found"
            element={
              <ProtectedRoute allowedRoles={['OPERATOR', 'INSTITUTION_ADMIN', 'PLATFORM_ADMIN']}>
                <InstitutionLostFound />
              </ProtectedRoute>
            }
          />
          <Route
            path="/institution/staff"
            element={
              <ProtectedRoute allowedRoles={['INSTITUTION_ADMIN', 'PLATFORM_ADMIN']}>
                <InstitutionStaffReports />
              </ProtectedRoute>
            }
          />

          {/* Platform Administration (Strictly separated governance workspace) */}
          <Route
            path="/platform"
            element={
              <ProtectedRoute allowedRoles={['PLATFORM_ADMIN']}>
                <PlatformOverview />
              </ProtectedRoute>
            }
          />
          <Route
            path="/platform/institutions"
            element={
              <ProtectedRoute allowedRoles={['PLATFORM_ADMIN']}>
                <PlatformInstitutions />
              </ProtectedRoute>
            }
          />
          <Route
            path="/platform/users"
            element={
              <ProtectedRoute allowedRoles={['PLATFORM_ADMIN']}>
                <PlatformUsers />
              </ProtectedRoute>
            }
          />
          <Route
            path="/platform/audit"
            element={
              <ProtectedRoute allowedRoles={['PLATFORM_ADMIN']}>
                <PlatformAuditSettings />
              </ProtectedRoute>
            }
          />

          {/* Safe redirects for legacy bookmarks */}
          <Route path="/dashboard" element={<Navigate to="/home" replace />} />
          <Route path="/admin" element={<Navigate to="/platform" replace />} />
          <Route path="/driver" element={<Navigate to="/institution/queue-desk" replace />} />

          {/* Fallback */}
          <Route path="*" element={<NotFound />} />
        </Routes>
      </Suspense>
    </>
  );
}

export default App;
