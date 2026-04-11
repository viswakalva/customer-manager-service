import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Tabs } from '@/components/ui/tabs'
import { InlineEditField } from './InlineEditField'
import { useUpdateCustomer } from '@/hooks/useCustomers'
import { formatDate } from '@/lib/utils'
import type { Customer } from '@/types'

interface CustomerProfileProps {
  customer: Customer
}

export function CustomerProfile({ customer }: CustomerProfileProps) {
  const { mutateAsync } = useUpdateCustomer(customer.id)

  async function update(payload: Parameters<typeof mutateAsync>[0]) {
    await mutateAsync(payload)
  }

  const personalTab = (
    <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-5">
      <InlineEditField
        label="First Name"
        value={customer.firstName}
        onSave={(v) => update({ firstName: v })}
      />
      <InlineEditField
        label="Last Name"
        value={customer.lastName}
        onSave={(v) => update({ lastName: v })}
      />
      <InlineEditField
        label="Date of Birth"
        value={customer.dateOfBirth}
        displayValue={formatDate(customer.dateOfBirth)}
        type="date"
        onSave={(v) => update({ dateOfBirth: v })}
      />
    </dl>
  )

  return (
    <div className="space-y-6">
      {/* Hero card */}
      <Card>
        <CardHeader>
          <div className="flex items-start justify-between gap-4">
            <div className="flex items-center gap-4">
              {/* Avatar */}
              <div className="w-14 h-14 rounded-full bg-ca-indigo flex items-center justify-center text-white text-xl font-bold select-none shrink-0">
                {customer.firstName[0].toUpperCase()}
                {customer.lastName[0].toUpperCase()}
              </div>
              <div>
                <CardTitle className="text-xl">
                  {customer.firstName} {customer.lastName}
                </CardTitle>
                <p className="text-sm text-gray-500 mt-0.5">
                  Customer ID:{' '}
                  <span className="font-mono font-semibold text-ca-indigo">
                    {customer.id}
                  </span>
                </p>
              </div>
            </div>
            <Badge variant="success">Active</Badge>
          </div>
        </CardHeader>
      </Card>

      {/* Detail card with tabs */}
      <Card>
        <CardContent className="pt-6">
          <Tabs
            tabs={[
              { label: 'Personal Info', content: personalTab },
            ]}
          />
        </CardContent>
      </Card>
    </div>
  )
}
