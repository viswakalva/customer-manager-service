import { type HTMLAttributes } from 'react'
import { cn } from '@/lib/utils'

export function Skeleton({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn('shimmer-bg rounded', className)}
      {...props}
    />
  )
}

export function SkeletonText({ className }: { className?: string }) {
  return <Skeleton className={cn('h-4 rounded', className)} />
}

export function CustomerProfileSkeleton() {
  return (
    <div className="space-y-6">
      {/* Header skeleton */}
      <div className="flex items-center gap-4">
        <Skeleton className="h-16 w-16 rounded-full" />
        <div className="space-y-2 flex-1">
          <SkeletonText className="w-48" />
          <SkeletonText className="w-32" />
        </div>
      </div>

      {/* Tabs skeleton */}
      <div className="flex gap-4 border-b border-gray-200 pb-0">
        <SkeletonText className="w-24 mb-2" />
        <SkeletonText className="w-20 mb-2" />
      </div>

      {/* Fields skeleton */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="space-y-1.5">
            <SkeletonText className="w-20 h-3" />
            <SkeletonText className="w-full" />
          </div>
        ))}
      </div>
    </div>
  )
}
