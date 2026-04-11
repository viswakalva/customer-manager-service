import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import {
  fetchAllCustomers,
  fetchCustomer,
  createCustomer,
  updateCustomer,
} from '@/services/customerService'
import type { CreateCustomerPayload, UpdateCustomerPayload } from '@/types'

export function useAllCustomers(enabled: boolean) {
  return useQuery({
    queryKey: ['customers'],
    queryFn: fetchAllCustomers,
    enabled,
    staleTime: 30_000,
  })
}

export function useCustomer(id: string | undefined) {
  return useQuery({
    queryKey: ['customers', id],
    queryFn: () => fetchCustomer(id!),
    enabled: !!id,
    staleTime: 30_000,
    retry: (failureCount, error) => {
      if ((error as Error).message.includes('not found')) return false
      return failureCount < 2
    },
  })
}

export function useCreateCustomer() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (payload: CreateCustomerPayload) => createCustomer(payload),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['customers'] })
    },
  })
}

export function useUpdateCustomer(id: string | number) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (payload: UpdateCustomerPayload) => updateCustomer(id, payload),
    onSuccess: (updated) => {
      queryClient.setQueryData(['customers', String(id)], updated)
      void queryClient.invalidateQueries({ queryKey: ['customers'] })
    },
  })
}
