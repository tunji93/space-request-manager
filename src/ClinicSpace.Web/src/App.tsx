import { Route, Routes } from 'react-router-dom'

import { ProtectedRoute } from './features/auth/ProtectedRoute'
import { PublicRoute } from './features/auth/PublicRoute'
import { RoleRedirect } from './features/auth/RoleRedirect'

import { AppLayout } from './layouts/AppLayout'

import { LoginPage } from './pages/LoginPage'
import { MyRequestsPage } from './pages/MyRequestsPage'
import { CreateRequestPage } from './pages/CreateRequestPage'
import { RequestDetailsPage } from './pages/RequestDetailsPage'
import { ManageRequestsPage } from './pages/ManageRequestsPage'
import { AccessDeniedPage } from './pages/AccessDeniedPage'
import { NotFoundPage } from './pages/NotFoundPage'

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<RoleRedirect />} />

      <Route element={<PublicRoute />}>
        <Route
          path="/login"
          element={<LoginPage />}
        />
      </Route>

      <Route
        element={
          <ProtectedRoute
            allowedRoles={['Requester']}
          />
        }
      >
        <Route element={<AppLayout />}>
          <Route
            path="/requests"
            element={<MyRequestsPage />}
          />

          <Route
            path="/requests/new"
            element={<CreateRequestPage />}
          />

          <Route
            path="/requests/:id"
            element={<RequestDetailsPage />}
          />
        </Route>
      </Route>

      <Route
        element={
          <ProtectedRoute
            allowedRoles={['Admin']}
          />
        }
      >
        <Route element={<AppLayout />}>
          <Route
            path="/admin/requests"
            element={<ManageRequestsPage />}
          />
        </Route>
      </Route>

      <Route
        path="/access-denied"
        element={<AccessDeniedPage />}
      />

      <Route
        path="*"
        element={<NotFoundPage />}
      />
    </Routes>
  )
}