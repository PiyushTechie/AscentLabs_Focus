import { cn } from '@/lib/utils'

interface SegmentedOption<T extends string> {
  value: T
  label: string
}

interface SegmentedTabsProps<T extends string> {
  value: T
  onValueChange: (value: T) => void
  options: SegmentedOption<T>[]
  className?: string
}

export function SegmentedTabs<T extends string>({
  value,
  onValueChange,
  options,
  className,
}: SegmentedTabsProps<T>) {
  return (
    <div
      role="tablist"
      className={cn(
        'inline-flex items-center rounded-xl border border-white/15 bg-black/25 p-1 backdrop-blur-md',
        className
      )}
    >
      {options.map((option) => {
        const active = option.value === value
        return (
          <button
            key={option.value}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onValueChange(option.value)}
            className={cn(
              'cursor-pointer rounded-lg px-4 py-1.5 text-xs font-medium transition-all duration-150',
              active
                ? 'bg-white/20 text-white shadow-xs ring-1 ring-white/20'
                : 'text-white/60 hover:text-white'
            )}
          >
            {option.label}
          </button>
        )
      })}
    </div>
  )
}
