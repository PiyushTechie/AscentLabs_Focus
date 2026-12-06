import * as React from 'react'
import { cva, type VariantProps } from 'class-variance-authority'
import { cn } from '@/lib/utils'

const badgeVariants = cva(
  'inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium backdrop-blur-md transition-colors',
  {
    variants: {
      variant: {
        default: 'border-white/20 bg-white/10 text-white/90',
        focus: 'border-amber-300/35 bg-amber-400/20 text-amber-100',
        break: 'border-emerald-300/35 bg-emerald-400/20 text-emerald-100',
        streak: 'border-amber-300/30 bg-amber-400/15 text-amber-100',
      },
    },
    defaultVariants: {
      variant: 'default',
    },
  }
)

export interface BadgeProps
  extends React.HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof badgeVariants> {}

export function Badge({ className, variant, ...props }: BadgeProps) {
  return <span className={cn(badgeVariants({ variant }), className)} {...props} />
}
