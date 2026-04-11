import type { Customer, CreateCustomerPayload, UpdateCustomerPayload } from '@/types'

const BASE = '/api/v1/customers'

export async function fetchAllCustomers(): Promise<Customer[]> {
  const response = await fetch(BASE, {
    headers: { Accept: 'application/json' },
  })
  if (!response.ok) {
    throw new Error(`Failed to fetch customers: ${response.status} ${response.statusText}`)
  }
  return response.json() as Promise<Customer[]>
}

export async function fetchCustomer(customerId: string | number): Promise<Customer> {
  const response = await fetch(`${BASE}/${customerId}`, {
    headers: { Accept: 'application/json' },
  })
  if (response.status === 404) {
    throw new Error(`Customer ${customerId} not found.`)
  }
  if (!response.ok) {
    throw new Error(`Failed to fetch: ${response.status} ${response.statusText}`)
  }
  return response.json() as Promise<Customer>
}

export async function createCustomer(payload: CreateCustomerPayload): Promise<Customer> {
  const response = await fetch(BASE, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
    },
    body: JSON.stringify(payload),
  })
  if (!response.ok) {
    const errorBody = await response.text()
    console.error('Create customer error:', {
      status: response.status,
      statusText: response.statusText,
      body: errorBody,
      payload,
    })
    throw new Error(`Failed to create customer: ${response.status} ${response.statusText}`)
  }
  return response.json() as Promise<Customer>
}

export async function updateCustomer(
  customerId: string | number,
  payload: UpdateCustomerPayload,
): Promise<Customer> {
  const response = await fetch(`${BASE}/${customerId}`, {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
    },
    body: JSON.stringify(payload),
  })
  if (response.status === 404) {
    throw new Error(`Customer ${customerId} not found.`)
  }
  if (!response.ok) {
    throw new Error(`Failed to update customer: ${response.status} ${response.statusText}`)
  }
  return response.json() as Promise<Customer>
}
