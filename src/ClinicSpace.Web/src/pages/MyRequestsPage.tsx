import { Link } from 'react-router-dom'
import { useAuth } from '../features/auth/use-auth'

export function MyRequestsPage() {
  const { user } = useAuth()

  return (
    <section>
      <h1 className="mb-2 text-3xl font-bold">
        My Requests
      </h1>

      <p className="mb-6 text-nhs-muted">
        Welcome, {user?.fullName}.
        View and manage your clinical space requests.
      </p>

      <Link
        to="/requests/new"
        className="inline-block rounded bg-nhs-blue
          px-5 py-3 font-semibold text-white
          hover:bg-nhs-dark-blue"
      >
        Create Request
      </Link>
    </section>
  )
}