import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card'
import { DatePicker } from '@/components/ui/date-picker'
import { useCreateCustomer } from '@/hooks/useCustomers'
import type { CreateCustomerPayload, FormErrors } from '@/types'

const INITIAL_STATE: CreateCustomerPayload = {
  firstName: '',
  lastName: '',
  dateOfBirth: '',
}

function validate(data: CreateCustomerPayload): FormErrors {
  const errors: FormErrors = {}

  if (!data.firstName.trim()) {
    errors.firstName = 'First name is required'
  }

  if (!data.lastName.trim()) {
    errors.lastName = 'Last name is required'
  }

  if (!data.dateOfBirth?.trim()) {
    errors.dateOfBirth = 'Date of birth is required'
  } else {
    const d = new Date(data.dateOfBirth)
    if (isNaN(d.getTime())) {
      errors.dateOfBirth = 'Enter a valid date'
    } else if (d > new Date()) {
      errors.dateOfBirth = 'Date of birth cannot be in the future'
    }
  }

  return errors
}

function FieldError({ message }: { message?: string }) {
  if (!message) return null
  return <p className="mt-1 text-xs text-ca-error">{message}</p>
}

export function CreateCustomerForm() {
  const navigate = useNavigate()
  const { mutateAsync, isPending, error: mutationError } = useCreateCustomer()

  const [form, setForm] = useState<CreateCustomerPayload>(INITIAL_STATE)
  const [errors, setErrors] = useState<FormErrors>({})
  const [touched, setTouched] = useState<Record<string, boolean>>({})

  function setField<K extends keyof CreateCustomerPayload>(
    key: K,
    value: CreateCustomerPayload[K],
  ) {
    setForm((prev) => ({ ...prev, [key]: value }))
  }

  function touch(field: string) {
    setTouched((prev) => ({ ...prev, [field]: true }))
    const errs = validate(form)
    setErrors(errs)
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    const errs = validate(form)
    setErrors(errs)
    setTouched({
      firstName: true,
      lastName: true,
      dateOfBirth: true,
    })
    if (Object.keys(errs).length > 0) return

    // Strip empty strings for optional fields
    const payload: CreateCustomerPayload = {
      firstName: form.firstName.trim(),
      lastName: form.lastName.trim(),
      dateOfBirth: form.dateOfBirth.trim(),
    }

    const created = await mutateAsync(payload)
    navigate(`/customers/${created.id}`)
  }

  return (
    <form onSubmit={(e) => void handleSubmit(e)} noValidate>
      <div className="space-y-6">
        {/* Personal Info */}
        <Card>
          <CardHeader>
            <CardTitle>Personal Information</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="firstName" required>First Name</Label>
                <Input
                  id="firstName"
                  value={form.firstName}
                  onChange={(e) => setField('firstName', e.target.value)}
                  onBlur={() => touch('firstName')}
                  error={touched.firstName ? errors.firstName : undefined}
                  placeholder="John"
                />
                {touched.firstName && <FieldError message={errors.firstName} />}
              </div>

              <div>
                <Label htmlFor="lastName" required>Last Name</Label>
                <Input
                  id="lastName"
                  value={form.lastName}
                  onChange={(e) => setField('lastName', e.target.value)}
                  onBlur={() => touch('lastName')}
                  error={touched.lastName ? errors.lastName : undefined}
                  placeholder="Doe"
                />
                {touched.lastName && <FieldError message={errors.lastName} />}
              </div>

              <div>
                <Label htmlFor="dob" required>Date of Birth</Label>
                <DatePicker
                  id="dob"
                  value={form.dateOfBirth}
                  onChange={(e) => setField('dateOfBirth', e)}
                  onBlur={() => touch('dateOfBirth')}
                  error={touched.dateOfBirth ? errors.dateOfBirth : undefined}
                />
                {touched.dateOfBirth && <FieldError message={errors.dateOfBirth} />}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* API error */}
        {mutationError && (
          <div className="rounded-lg border border-ca-error/30 bg-red-50 px-4 py-3 text-sm text-ca-error">
            {(mutationError as Error).message}
          </div>
        )}

        {/* Actions */}
        <div className="flex items-center gap-3 justify-end">
          <Button
            type="button"
            variant="secondary"
            onClick={() => navigate(-1)}
            disabled={isPending}
          >
            Cancel
          </Button>
          <Button type="submit" disabled={isPending}>
            {isPending ? 'Creating…' : 'Create Customer'}
          </Button>
        </div>
      </div>
    </form>
  )
}
