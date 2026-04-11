export interface Customer {
  id: string
  firstName: string
  lastName: string
  dateOfBirth: string
  age?: number
  createdAt?: string
}

export interface CreateCustomerPayload {
  firstName: string
  lastName: string
  dateOfBirth: string
}

export interface UpdateCustomerPayload {
  firstName?: string
  lastName?: string
  dateOfBirth?: string
}

export interface FormErrors {
  firstName?: string
  lastName?: string
  dateOfBirth?: string
}
