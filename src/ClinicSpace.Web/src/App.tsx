import { Routes, Route } from 'react-router-dom'

import { ProtectedRoute } from './features/auth/ProtectedRoute'
import { PublicRoute } from './features/auth/PublicRoute'
import { RoleRedirect } from './features/auth/RoleRedirect'

import { AppLayout } from './layouts/AppLayout'

import { LoginPage } from './pages/LoginPage'
import { MyRequestsPage } from './pages/MyRequestsPage'
import { RequestDetailsPage } from './pages/RequestDetailsPage'
import { ManageRequestsPage } from './pages/ManageRequestsPage'
import { AccessDeniedPage } from './pages/AccessDeniedPage'
import { NotFoundPage } from './pages/NotFoundPage'

function App() {
  return (
    <Routes>
      {/* Default role-based redirect */}
      <Route path="/" element={<RoleRedirect />} />

      {/* Public routes */}
      <Route element={<PublicRoute />}>
        <Route path="/login" element={<LoginPage />} />
      </Route>

      {/* Requester routes */}
      <Route
        element={
          <ProtectedRoute allowedRoles={['Requester']} />
        }
      >
        <Route element={<AppLayout />}>
          <Route
            path="/requests"
            element={<MyRequestsPage />}
          />

          <Route
            path="/requests/:id"
            element={<RequestDetailsPage />}
          />
        </Route>
      </Route>

      {/* Administrator routes */}
      <Route
        element={
          <ProtectedRoute allowedRoles={['Admin']} />
        }
      >
        <Route element={<AppLayout />}>
          <Route
            path="/admin/requests"
            element={<ManageRequestsPage />}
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
  )
}

export default App