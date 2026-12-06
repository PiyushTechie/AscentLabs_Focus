import { motion } from 'motion/react'
import { cn } from '@/lib/utils'

interface SwitchProps {
  checked: boolean
  onCheckedChange: (checked: boolean) => void
  id?: string
  'aria-label'?: string
}

export function Switch({
  checked,
  onCheckedChange,
  id,
  'aria-label': ariaLabel,
}: SwitchProps) {
  return (
    <button
      id={id}
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={ariaLabel}
      onClick={() => onCheckedChange(!checked)}
      className={cn(
        'relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full border border-white/20 p-0.5 transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/40',
        checked ? 'bg-white/35' : 'bg-black/25'
      )}
    >
      <motion.span
        layout
        initial={false}
        animate={{
          x: checked ? 20 : 0,
        }}
        whileTap={{
          scaleX: 1.22,
          scaleY: 0.9,
        }}
        transition={{
          type: 'spring',
          stiffness: 520,
          damping: 24,
          mass: 0.8,
        }}
        className="pointer-events-none block h-4.5 w-4.5 rounded-full bg-white shadow-sm"
      />
    </button>
  )
}
