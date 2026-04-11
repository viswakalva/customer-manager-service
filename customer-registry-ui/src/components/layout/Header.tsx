import { Link } from 'react-router-dom'

function Logo() {
  return (
    <Link
      to="/"
      className="flex items-center gap-2.5 no-underline hover:no-underline"
    >
      <div className="w-9 h-9 rounded-lg bg-ca-indigo flex items-center justify-center shrink-0">
        <svg viewBox="0 0 24 24" className="w-5 h-5" fill="none" xmlns="http://www.w3.org/2000/svg">
          <circle cx="12" cy="8" r="4" fill="#F5A623" />
          <path
            d="M4 20c0-4 3.58-7 8-7s8 3 8 7"
            stroke="#F5A623"
            strokeWidth="2"
            strokeLinecap="round"
          />
        </svg>
      </div>
      <div className="leading-none">
        <span className="font-bold text-ca-indigo text-base">Customer</span>
        <span className="font-bold text-ca-orange text-base">Manager</span>
      </div>
    </Link>
  )
}

export function Header() {
  return (
    <header
      className="sticky top-0 z-40 bg-[#f8f9fa] border-b border-gray-200"
      style={{ boxShadow: '0 1px 4px rgba(0,0,0,0.08)' }}
    >
      <div className="container mx-auto px-4 max-w-4xl h-16 flex items-center gap-4">
        <Logo />

        <nav className="flex items-center gap-2 ml-auto">
          <Link
            to="/"
            className="h-9 px-4 inline-flex items-center rounded-lg text-sm font-medium text-gray-600 hover:text-ca-indigo hover:bg-gray-100 transition-colors no-underline hover:no-underline"
          >
            Search
          </Link>
          <Link
            to="/customers/new"
            className="inline-flex items-center gap-1.5 h-9 px-4 rounded-lg bg-ca-orange text-white text-sm font-bold uppercase tracking-wide hover:bg-ca-orange-dark transition-colors no-underline hover:no-underline"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
            </svg>
            New Customer
          </Link>
        </nav>
      </div>
    </header>
  )
}
