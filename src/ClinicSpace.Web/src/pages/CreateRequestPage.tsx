import { Link } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'

import {
  CreateRequestForm,
} from '../features/requests/CreateRequestForm'

export function CreateRequestPage() {
  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <Link
        to="/requests"
        className="inline-flex items-center gap-2
          font-semibold text-nhs-blue
          hover:underline"
      >
        <ArrowLeft
          className="h-4 w-4"
          aria-hidden="true"
        />

        Back to My Requests
      </Link>

      <div className="space-y-2">
        <h1 className="text-3xl font-bold md:text-4xl">
          Create a request
        </h1>

        <p className="text-nhs-muted">
          Complete the form below to request
          clinical space. Your request will be
          reviewed by an administrator.
        </p>
      </div>

      <CreateRequestForm />
    </div>
  )
}