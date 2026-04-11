import { Link } from 'react-router-dom'
import { CreateCustomerForm } from '@/components/customer/CreateCustomerForm'

export function CreateCustomerPage() {
  return (
    <div className="max-w-2xl mx-auto">
      {/* Breadcrumb */}
      <nav className="mb-4 flex items-center gap-2 text-sm text-gray-500">
        <Link to="/" className="hover:text-ca-orange transition-colors no-underline">
          Search
        </Link>
        <svg
          className="w-4 h-4"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          strokeWidth={2}
        >
          <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
        </svg>
        <span className="text-gray-900 font-medium">New Customer</span>
      </nav>

      <div className="mb-6">
        <h1 className="text-2xl font-bold text-ca-indigo">Create Customer</h1>
        <p className="text-gray-500 text-sm mt-1">
          Fill in the details below to register a new customer.
        </p>
      </div>

      <CreateCustomerForm />
    </div>
  )
}
