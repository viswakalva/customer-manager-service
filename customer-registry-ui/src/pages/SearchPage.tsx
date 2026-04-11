import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAllCustomers, useCustomer } from '@/hooks/useCustomers'
import { Skeleton } from '@/components/ui/skeleton'
import type { Customer } from '@/types'

function useDebounce<T>(value: T, delay: number): T {
  const [debounced, setDebounced] = useState(value)
  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delay)
    return () => clearTimeout(timer)
  }, [value, delay])
  return debounced
}

function CustomerResultCard({ customer, onClick }: { customer: Customer; onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      className="w-full text-left p-4 rounded-xl border border-gray-200 bg-white hover:border-ca-orange hover:shadow-sm transition-all group"
    >
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-full bg-ca-indigo flex items-center justify-center text-white text-sm font-bold shrink-0 group-hover:bg-ca-orange transition-colors">
          {customer.firstName[0].toUpperCase()}
          {customer.lastName[0].toUpperCase()}
        </div>
        <div className="flex-1 min-w-0">
          <p className="font-semibold text-gray-900 text-sm truncate">
            {customer.firstName} {customer.lastName}
          </p>
          <p className="text-xs text-gray-500 mt-0.5">
            ID:{' '}
            <span className="font-mono font-semibold text-ca-indigo">{customer.id}</span>
          </p>
        </div>
        <svg
          className="w-4 h-4 text-gray-300 group-hover:text-ca-orange transition-colors shrink-0"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          strokeWidth={2}
        >
          <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
        </svg>
      </div>
    </button>
  )
}

function EmptyState({ term }: { term: string }) {
  return (
    <div className="text-center py-14">
      <div className="mx-auto w-16 h-16 rounded-full bg-gray-100 flex items-center justify-center mb-4">
        <svg
          className="w-8 h-8 text-gray-400"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          strokeWidth={1.5}
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M21 21l-4.35-4.35M17 11A6 6 0 1 1 5 11a6 6 0 0 1 12 0z"
          />
        </svg>
      </div>
      <p className="text-gray-900 font-semibold">No customers found</p>
      <p className="text-sm text-gray-500 mt-1">
        No results for <span className="font-medium">"{term}"</span>. Try a different name or ID.
      </p>
    </div>
  )
}

export function SearchPage() {
  const [term, setTerm] = useState('')
  const debouncedTerm = useDebounce(term.trim(), 300)
  const navigate = useNavigate()

  // Try to fetch by ID if term looks like a customer ID
  const { data: directCustomer, isFetching: isFetchingDirect } = useCustomer(debouncedTerm)

  // Otherwise search by name
  const { data: allCustomers, isFetching: isFetchingAll } = useAllCustomers(debouncedTerm.length > 0 && !directCustomer)

  // If we found the customer by ID, show it directly
  if (directCustomer) {
    const results = [directCustomer]
    return (
      <div className="max-w-xl mx-auto">
        {/* Hero */}
        <div className="text-center mb-8 pt-4">
          <h1 className="text-2xl font-bold text-ca-indigo">Customer Search</h1>
          <p className="text-gray-500 mt-1 text-sm">
            Search by customer ID or name to view a profile
          </p>
        </div>

        {/* Search input */}
        <div className="relative mb-6">
          <svg
            className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 pointer-events-none"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={2}
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M21 21l-4.35-4.35M17 11A6 6 0 1 1 5 11a6 6 0 0 1 12 0z"
            />
          </svg>
          <input
            type="search"
            value={term}
            onChange={(e) => setTerm(e.target.value)}
            placeholder="Search by customer ID or name…"
            className="w-full h-12 pl-11 pr-4 rounded-xl border border-gray-300 bg-white text-sm shadow-sm focus:outline-none focus:ring-2 focus:ring-ca-orange focus:border-transparent transition-colors placeholder:text-gray-400"
            autoFocus
          />
        </div>

        {/* Results */}
        <div className="space-y-3">
          {results.map((customer) => (
            <CustomerResultCard
              key={customer.id}
              customer={customer}
              onClick={() => navigate(`/customers/${customer.id}`)}
            />
          ))}
        </div>
      </div>
    )
  }

  // Otherwise search by name
  const results =
    debouncedTerm.length > 0 && allCustomers
      ? allCustomers.filter((c) => {
          const q = debouncedTerm.toLowerCase()
          return (
            c.firstName.toLowerCase().includes(q) ||
            c.lastName.toLowerCase().includes(q) ||
            `${c.firstName} ${c.lastName}`.toLowerCase().includes(q)
          )
        })
      : []

  const isFetching = isFetchingDirect || isFetchingAll
  const showResults = debouncedTerm.length > 0

  return (
    <div className="max-w-xl mx-auto">
      {/* Hero */}
      <div className="text-center mb-8 pt-4">
        <h1 className="text-2xl font-bold text-ca-indigo">Customer Search</h1>
        <p className="text-gray-500 mt-1 text-sm">
          Search by customer ID or name to view a profile
        </p>
      </div>

      {/* Search input */}
      <div className="relative mb-6">
        <svg
          className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 pointer-events-none"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          strokeWidth={2}
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M21 21l-4.35-4.35M17 11A6 6 0 1 1 5 11a6 6 0 0 1 12 0z"
          />
        </svg>
        <input
          type="search"
          value={term}
          onChange={(e) => setTerm(e.target.value)}
          placeholder="Search by customer ID or name…"
          className="w-full h-12 pl-11 pr-4 rounded-xl border border-gray-300 bg-white text-sm shadow-sm focus:outline-none focus:ring-2 focus:ring-ca-orange focus:border-transparent transition-colors placeholder:text-gray-400"
          autoFocus
        />
      </div>

      {/* Results */}
      {showResults && (
        <div>
          {isFetching ? (
            <div className="space-y-3">
              {Array.from({ length: 3 }).map((_, i) => (
                <Skeleton key={i} className="h-[72px] rounded-xl" />
              ))}
            </div>
          ) : results.length > 0 ? (
            <div className="space-y-2">
              <p className="text-xs text-gray-500 mb-3">
                {results.length} result{results.length !== 1 ? 's' : ''} found
              </p>
              {results.map((c) => (
                <CustomerResultCard
                  key={c.id}
                  customer={c}
                  onClick={() => navigate(`/customers/${c.id}`)}
                />
              ))}
            </div>
          ) : (
            <EmptyState term={debouncedTerm} />
          )}
        </div>
      )}

      {/* Idle hint */}
      {!showResults && (
        <div className="text-center py-8 text-sm text-gray-400">
          Start typing to search across all customers
        </div>
      )}
    </div>
  )
}
