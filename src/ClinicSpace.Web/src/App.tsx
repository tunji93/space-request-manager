import {
  Routes,
  Route,
} from 'react-router-dom'

import {
  RoleRedirect,
} from './features/auth/RoleRedirect'

import {
  ProtectedRoute,
} from './features/auth/ProtectedRoute'

import {
  PublicRoute,
} from './features/auth/PublicRoute'

import { AppLayout } from './layouts/AppLayout'

import { LoginPage } from './pages/LoginPage'
import { MyRequestsPage } from './pages/MyRequestsPage'
import { ManageRequestsPage } from './pages/ManageRequestsPage'
import { AccessDeniedPage } from './pages/AccessDeniedPage'
import { NotFoundPage } from './pages/NotFoundPage'

function App() {
  return (
    <Routes>
      <Route
        path="/"
        element={<RoleRedirect />}
      />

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

export default App