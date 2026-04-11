import { useParams, Link } from 'react-router-dom'
import { useCustomer } from '@/hooks/useCustomers'
import { CustomerProfile } from '@/components/customer/CustomerProfile'
import { CustomerProfileSkeleton } from '@/components/ui/skeleton'

function NotFoundState({ customerId }: { customerId: string }) {
  return (
    <div className="flex flex-col items-center justify-center py-20 text-center">
      <div className="w-20 h-20 rounded-full bg-amber-50 border-2 border-amber-200 flex items-center justify-center mb-6">
        <svg
          className="w-10 h-10 text-amber-400"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          strokeWidth={1.5}
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M15.75 6a3.75 3.75 0 1 1-7.5 0 3.75 3.75 0 0 1 7.5 0ZM4.501 20.118a7.5 7.5 0 0 1 14.998 0A17.933 17.933 0 0 1 12 21.75c-2.676 0-5.216-.584-7.499-1.632Z"
          />
        </svg>
      </div>
      <h2 className="text-xl font-bold text-gray-900 mb-2">Customer Not Found</h2>
      <p className="text-gray-500 text-sm max-w-sm mb-6">
        We couldn't find a customer with ID{' '}
        <span className="font-mono font-semibold text-ca-indigo">{customerId}</span>.
        They may have been removed or the ID may be incorrect.
      </p>
      <Link
        to="/"
        className="inline-flex items-center gap-2 h-10 px-5 rounded-lg bg-ca-orange text-white font-bold uppercase tracking-wide text-sm hover:bg-ca-orange-dark transition-colors no-underline hover:no-underline"
      >
        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M10 19l-7-7m0 0l7-7m-7 7h18" />
        </svg>
        Back to Search
      </Link>
    </div>
  )
}

function ErrorState({ message }: { message: string }) {
  return (
    <div className="flex flex-col items-center justify-center py-20 text-center">
      <div className="w-20 h-20 rounded-full bg-red-50 border-2 border-red-200 flex items-center justify-center mb-6">
        <svg
          className="w-10 h-10 text-ca-error"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          strokeWidth={1.5}
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126ZM12 15.75h.007v.008H12v-.008Z"
          />
        </svg>
      </div>
      <h2 className="text-xl font-bold text-gray-900 mb-2">Something Went Wrong</h2>
      <p className="text-gray-500 text-sm max-w-sm mb-6">{message}</p>
      <Link
        to="/"
        className="inline-flex items-center gap-2 h-10 px-5 rounded-lg bg-ca-orange text-white font-bold uppercase tracking-wide text-sm hover:bg-ca-orange-dark transition-colors no-underline hover:no-underline"
      >
        Back to Search
      </Link>
    </div>
  )
}

export function CustomerProfilePage() {
  const { id } = useParams<{ id: string }>()
  const { data: customer, isPending, error } = useCustomer(id)

  if (isPending) {
    return (
      <div className="max-w-2xl mx-auto">
        <div className="rounded-xl bg-white border border-gray-100 shadow-sm p-6">
          <CustomerProfileSkeleton />
        </div>
      </div>
    )
  }

  if (error) {
    const msg = (error as Error).message ?? ''
    if (msg.toLowerCase().includes('not found')) {
      return <NotFoundState customerId={id ?? ''} />
    }
    return <ErrorState message={msg} />
  }

  if (!customer) return null

  return (
    <div className="max-w-2xl mx-auto">
      {/* Breadcrumb */}
      <nav className="mb-4 flex items-center gap-2 text-sm text-gray-500">
        <Link to="/" className="hover:text-ca-orange transition-colors no-underline">
          Search
        </Link>
        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
        </svg>
        <span className="text-gray-900 font-medium">
          {customer.firstName} {customer.lastName}
        </span>
      </nav>

      <CustomerProfile customer={customer} />
    </div>
  )
}
