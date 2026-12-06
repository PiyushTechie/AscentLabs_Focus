import * as React from 'react'
import { cva, type VariantProps } from 'class-variance-authority'
import { cn } from '@/lib/utils'

const buttonVariants = cva(
  'inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-xl text-sm font-medium transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/40 disabled:pointer-events-none disabled:opacity-40 active:scale-[0.98] cursor-pointer',
  {
    variants: {
      variant: {
        default:
          'bg-white/20 text-white border border-white/25 backdrop-blur-md shadow-sm hover:bg-white/30',
        focus:
          'bg-gradient-to-b from-amber-400 to-orange-500 text-white border border-amber-300/40 shadow-lg shadow-orange-500/25 hover:from-amber-300 hover:to-orange-400',
        break:
          'bg-gradient-to-b from-emerald-400 to-teal-500 text-white border border-emerald-300/40 shadow-lg shadow-emerald-500/25 hover:from-emerald-300 hover:to-teal-400',
        outline:
          'border border-white/20 bg-white/10 text-white/90 backdrop-blur-md shadow-xs hover:bg-white/20 hover:text-white',
        ghost:
          'text-white/75 hover:bg-white/15 hover:text-white',
        secondary:
          'bg-white/15 text-white hover:bg-white/25',
      },
      size: {
        default: 'h-10 px-4 py-2',
        sm: 'h-8 rounded-lg px-3 text-xs',
        lg: 'h-12 rounded-2xl px-7 text-base',
        icon: 'h-10 w-10',
      },
    },
    defaultVariants: {
      variant: 'default',
      size: 'default',
    },
  }
)

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, ...props }, ref) => (
    <button
      ref={ref}
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  )
)
Button.displayName = 'Button'
