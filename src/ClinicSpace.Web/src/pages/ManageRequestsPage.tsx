import { useAuth } from '../features/auth/use-auth'

export function ManageRequestsPage() {
  const { user } = useAuth()

  return (
    <section>
      <h1 className="mb-2 text-3xl font-bold">
        Manage Requests
      </h1>

      <p className="text-nhs-muted">
        Welcome, {user?.fullName}.
        Review and process clinical space requests.
      </p>
    </section>
  )
}