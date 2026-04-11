export interface Address {
  street?: string
  city?: string
  state?: string
  zipCode?: string
}

export interface Customer {
  id: string
  firstName: string
  lastName: string
  dateOfBirth: string
  age?: number
  createdAt?: string
  address?: Address
}

export interface CreateCustomerPayload {
  firstName: string
  lastName: string
  dateOfBirth: string
  address?: Address
}

export interface UpdateCustomerPayload {
  firstName?: string
  lastName?: string
  dateOfBirth?: string
  address?: Address
}

export interface FormErrors {
  firstName?: string
  lastName?: string
  dateOfBirth?: string
}
