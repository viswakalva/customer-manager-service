import { forwardRef, type InputHTMLAttributes } from 'react'
import { cn } from '@/lib/utils'

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  error?: string
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ className, error, ...props }, ref) => (
    <input
      ref={ref}
      className={cn(
        'flex h-10 w-full rounded-lg border bg-white px-3 py-2 text-sm transition-colors',
        'placeholder:text-gray-400',
        'focus:outline-none focus:ring-2 focus:ring-ca-orange focus:border-transparent',
        'disabled:cursor-not-allowed disabled:opacity-50',
        error
          ? 'border-ca-error focus:ring-ca-error'
          : 'border-gray-300 hover:border-gray-400',
        className,
      )}
      {...props}
    />
  ),
)

Input.displayName = 'Input'
