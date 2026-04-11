import { useState } from 'react'
import { cn } from '@/lib/utils'
import { DatePicker } from '@/components/ui/date-picker'

interface InlineEditFieldProps {
  label: string
  value?: string | null
  onSave: (newValue: string) => Promise<void>
  type?: 'text' | 'date' | 'email' | 'tel'
  placeholder?: string
  displayValue?: string
  readOnly?: boolean
}

function PencilIcon({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
      <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
    </svg>
  )
}

export function InlineEditField({
  label,
  value,
  onSave,
  type = 'text',
  placeholder,
  displayValue,
  readOnly = false,
}: InlineEditFieldProps) {
  const [editing, setEditing] = useState(false)
  const [editValue, setEditValue] = useState(value ?? '')
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)

  function handleEdit() {
    setEditValue(value ?? '')
    setError(null)
    setEditing(true)
  }

  function handleCancel() {
    setEditing(false)
    setEditValue(value ?? '')
    setError(null)
  }

  async function handleSave() {
    setSaving(true)
    setError(null)
    try {
      await onSave(editValue)
      setEditing(false)
    } catch (err) {
      setError((err as Error).message ?? 'Failed to save')
    } finally {
      setSaving(false)
    }
  }

  const shown = displayValue ?? value ?? '—'

  return (
    <div className="group">
      <dt className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-1">
        {label}
      </dt>
      <dd className="text-sm text-gray-900">
        {editing ? (
          <div className="space-y-2">
            {type === 'date' ? (
              <DatePicker
                value={editValue}
                onChange={(v) => setEditValue(v)}
                placeholder={placeholder}
              />
            ) : (
              <input
                type={type}
                value={editValue}
                onChange={(e) => setEditValue(e.target.value)}
                placeholder={placeholder}
                autoFocus
                onKeyDown={(e) => {
                  if (e.key === 'Enter') void handleSave()
                  if (e.key === 'Escape') handleCancel()
                }}
                className={cn(
                  'w-full h-8 px-2.5 rounded-md border text-sm',
                  'focus:outline-none focus:ring-2 focus:ring-ca-orange focus:border-transparent',
                  error ? 'border-ca-error' : 'border-gray-300',
                )}
              />
            )}
            {error && <p className="text-xs text-ca-error">{error}</p>}
            <div className="flex items-center gap-2">
              <button
                onClick={() => void handleSave()}
                disabled={saving}
                className="h-7 px-3 rounded-md bg-ca-orange text-white text-xs font-bold uppercase tracking-wide hover:bg-ca-orange-dark disabled:opacity-50 transition-colors"
              >
                {saving ? 'Saving…' : 'Save'}
              </button>
              <button
                onClick={handleCancel}
                disabled={saving}
                className="h-7 px-3 rounded-md border border-gray-300 text-xs font-medium text-gray-600 hover:bg-gray-50 disabled:opacity-50 transition-colors"
              >
                Cancel
              </button>
            </div>
          </div>
        ) : (
          <div className="flex items-center gap-2 min-h-[28px]">
            <span className={cn(!value && 'text-gray-400 italic')}>{shown}</span>
            {!readOnly && (
              <button
                onClick={handleEdit}
                className="opacity-0 group-hover:opacity-100 transition-opacity text-gray-400 hover:text-ca-orange p-0.5 rounded"
                title={`Edit ${label}`}
              >
                <PencilIcon className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        )}
      </dd>
    </div>
  )
}
