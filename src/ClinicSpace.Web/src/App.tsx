import { lazy, Suspense } from 'react';
import { Route, Routes } from 'react-router-dom';

import { AppLayout } from './layouts/AppLayout';

import { ProtectedRoute } from './features/auth/ProtectedRoute';
import { PublicRoute } from './features/auth/PublicRoute';
import { RoleRedirect } from './features/auth/RoleRedirect';

import { LoginPage } from './pages/LoginPage';
import { AccessDeniedPage } from './pages/AccessDeniedPage';
import { NotFoundPage } from './pages/NotFoundPage';

const MyRequestsPage = lazy(() =>
  import('./pages/MyRequestsPage').then((module) => ({
    default: module.MyRequestsPage,
  })),
);

const CreateRequestPage = lazy(() =>
  import('./pages/CreateRequestPage').then((module) => ({
    default: module.CreateRequestPage,
  })),
);

const RequestDetailsPage = lazy(() =>
  import('./pages/RequestDetailsPage').then((module) => ({
    default: module.RequestDetailsPage,
  })),
);

const ManageRequestsPage = lazy(() =>
  import('./pages/ManageRequestsPage').then((module) => ({
    default: module.ManageRequestsPage,
  })),
);

const ReviewRequestPage = lazy(() =>
  import('./pages/ReviewRequestPage').then((module) => ({
    default: module.ReviewRequestPage,
  })),
);

function PageLoadingFallback() {
  return (
    <div
      role="status"
      aria-live="polite"
      className="flex min-h-48 items-center justify-center gap-3"
    >
      <span
        aria-hidden="true"
        className="h-6 w-6 animate-spin rounded-full border-2 border-[#005EB8] border-t-transparent motion-reduce:animate-none"
      />

      <span className="text-sm font-medium text-[#425563]">
        Loading page...
      </span>
    </div>
  );
}

export default function App() {
  return (
    <Routes>
      {/* Default role-based redirection */}
      <Route path="/" element={<RoleRedirect />} />

      {/* Public routes */}
      <Route element={<PublicRoute />}>
        <Route path="/login" element={<LoginPage />} />
      </Route>

      {/* Requester routes */}
      <Route
        element={<ProtectedRoute allowedRoles={['Requester']} />}
      >
        <Route element={<AppLayout />}>
          <Route
            path="/requests"
            element={
              <Suspense fallback={<PageLoadingFallback />}>
                <MyRequestsPage />
              </Suspense>
            }
          />

          <Route
            path="/requests/new"
            element={
              <Suspense fallback={<PageLoadingFallback />}>
                <CreateRequestPage />
              </Suspense>
            }
          />

          <Route
            path="/requests/:id"
            element={
              <Suspense fallback={<PageLoadingFallback />}>
                <RequestDetailsPage />
              </Suspense>
            }
          />
        </Route>
      </Route>

      {/* Administrator routes */}
      <Route
        element={<ProtectedRoute allowedRoles={['Admin']} />}
      >
        <Route element={<AppLayout />}>
          <Route
            path="/admin/requests"
            element={
              <Suspense fallback={<PageLoadingFallback />}>
                <ManageRequestsPage />
              </Suspense>
            }
          />

          <Route
            path="/admin/requests/:id"
            element={
              <Suspense fallback={<PageLoadingFallback />}>
                <ReviewRequestPage />
              </Suspense>
            }
          />
        </Route>
      </Route>

      {/* Error routes */}
      <Route
        path="/access-denied"
        element={<AccessDeniedPage />}
      />

      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}