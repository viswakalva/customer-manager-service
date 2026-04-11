import { useRef, useState, useEffect } from 'react'
import { DayPicker } from 'react-day-picker'
import { format, parse, startOfMonth } from 'date-fns'
import { Input } from './input'
import 'react-day-picker/style.css'

interface DatePickerProps {
  value?: string
  onChange: (value: string) => void
  onBlur?: () => void
  error?: string
  placeholder?: string
  id?: string
}

export function DatePicker({
  value,
  onChange,
  onBlur,
  error,
  placeholder = 'MM/DD/YYYY',
  id,
}: DatePickerProps) {
  const [isOpen, setIsOpen] = useState(false)
  const [showMonthYearPicker, setShowMonthYearPicker] = useState(false)
  const [month, setMonth] = useState<Date>(new Date())
  const containerRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  // Initialize month from value if it exists
  useEffect(() => {
    if (value) {
      try {
        const date = parse(value, 'yyyy-MM-dd', new Date())
        setMonth(startOfMonth(date))
      } catch {
        // Keep current month if parsing fails
      }
    }
  }, [value])

  const selectedDate = value
    ? parse(value, 'yyyy-MM-dd', new Date())
    : undefined

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false)
        setShowMonthYearPicker(false)
        onBlur?.()
      }
    }

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside)
      return () => document.removeEventListener('mousedown', handleClickOutside)
    }
  }, [isOpen, onBlur])

  const handleDayClick = (day: Date) => {
    onChange(format(day, 'yyyy-MM-dd'))
    setIsOpen(false)
  }

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const inputValue = e.target.value
    try {
      const parsed = parse(inputValue, 'MM/dd/yyyy', new Date())
      if (!isNaN(parsed.getTime())) {
        onChange(format(parsed, 'yyyy-MM-dd'))
        setMonth(startOfMonth(parsed))
      }
    } catch {
      // Invalid format
      onChange(inputValue)
    }
  }

  const displayValue = value
    ? format(parse(value, 'yyyy-MM-dd', new Date()), 'MM/dd/yyyy')
    : ''

  // Month/Year picker helpers
  const currentYear = month.getFullYear()
  const currentMonth = month.getMonth()

  const months = [
    'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
    'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'
  ]

  const today = new Date()
  const maxYear = today.getFullYear()
  
  // Years from 1970 to current year only (no future years)
  const years = Array.from({ length: maxYear - 1970 + 1 }, (_, i) => 1970 + i)

  const handleMonthYearSelect = (monthIdx: number, year: number) => {
    const newDate = new Date(year, monthIdx, 1)
    setMonth(newDate)
    setShowMonthYearPicker(false)
  }

  return (
    <div ref={containerRef} className="relative">
      <Input
        ref={inputRef}
        id={id}
        type="text"
        value={displayValue}
        onChange={handleInputChange}
        onFocus={() => setIsOpen(true)}
        error={error}
        placeholder={placeholder}
        autoComplete="off"
      />

      {isOpen && (
        <div className="absolute top-full mt-1 z-50 bg-white border border-gray-300 rounded-lg shadow-lg p-3 pointer-events-auto">
          {showMonthYearPicker ? (
            <div className="space-y-4">
              <div className="text-center font-semibold text-gray-700 mb-3">
                Select Month & Year
              </div>
              
              {/* Year Selector */}
              <div>
                <div className="text-xs font-semibold text-gray-600 mb-2">Year</div>
                <div className="h-40 overflow-y-auto border border-gray-200 rounded-lg p-2">
                  {years.map((year) => (
                    <button
                      key={year}
                      onClick={() => handleMonthYearSelect(currentMonth, year)}
                      className={`w-full text-sm py-1.5 rounded transition-colors ${
                        year === currentYear
                          ? 'bg-ca-orange text-white font-semibold'
                          : 'hover:bg-gray-100 text-gray-700'
                      }`}
                    >
                      {year}
                    </button>
                  ))}
                </div>
              </div>

              {/* Month Selector */}
              <div>
                <div className="text-xs font-semibold text-gray-600 mb-2">Month</div>
                <div className="grid grid-cols-3 gap-2">
                  {months.map((m, idx) => (
                    <button
                      key={m}
                      onClick={() => handleMonthYearSelect(idx, currentYear)}
                      className={`py-2 px-1 text-sm rounded transition-colors ${
                        idx === currentMonth
                          ? 'bg-ca-orange text-white font-semibold'
                          : 'hover:bg-gray-100 border border-gray-200 text-gray-700'
                      }`}
                    >
                      {m}
                    </button>
                  ))}
                </div>
              </div>

              <button
                onClick={() => setShowMonthYearPicker(false)}
                className="w-full py-2 text-sm font-semibold text-gray-700 border border-gray-300 rounded hover:bg-gray-50 transition-colors"
              >
                Done
              </button>
            </div>
          ) : (
            <div>
              <button
                onClick={() => setShowMonthYearPicker(true)}
                className="w-full text-center py-2 mb-3 font-semibold text-ca-orange hover:text-ca-orange-dark transition-colors"
              >
                {format(month, 'MMMM yyyy')}
              </button>
              <DayPicker
                mode="single"
                selected={selectedDate}
                onSelect={(day) => {
                  if (day) handleDayClick(day)
                }}
                month={month}
                onMonthChange={setMonth}
                disabled={(date) => date > new Date()}
                className="rdp-custom"
              />
            </div>
          )}
        </div>
      )}

      <style>{`
        .rdp-custom {
          --rdp-cell-size: 40px;
          --rdp-accent-color: #f97316;
          --rdp-background-color: #f97316;
        }

        .rdp-custom .rdp-head_cell {
          font-weight: 600;
          color: #6b7280;
          font-size: 0.875rem;
        }

        .rdp-custom .rdp-cell {
          text-align: center;
        }

        .rdp-custom .rdp-day {
          border-radius: 6px;
          font-size: 0.875rem;
        }

        .rdp-custom .rdp-day_today {
          font-weight: bold;
          color: #f97316;
        }

        .rdp-custom .rdp-day_selected {
          background-color: #f97316;
          color: white;
        }

        .rdp-custom .rdp-day_disabled {
          color: #d1d5db;
          cursor: not-allowed;
        }

        .rdp-custom .rdp-day_outside {
          color: #d1d5db;
        }

        .rdp-custom .rdp-button:hover:not([disabled]):not(.rdp-day_selected) {
          background-color: #fed7aa;
        }

        .rdp-custom .rdp-caption {
          margin-bottom: 0.5rem;
        }

        .rdp-custom .rdp-caption_label {
          font-weight: 600;
          color: #1f2937;
        }

        .rdp-custom .rdp-button {
          border-radius: 6px;
        }
      `}</style>
    </div>
  )
}
