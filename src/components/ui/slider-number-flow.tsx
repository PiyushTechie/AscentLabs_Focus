import * as RadixSlider from '@radix-ui/react-slider'
import NumberFlow from '@number-flow/react'
import { cn } from '@/lib/utils'

interface SliderNumberFlowProps extends RadixSlider.SliderProps {
  suffix?: string
}

export function SliderNumberFlow({
  value,
  className,
  suffix = '%',
  ...props
}: SliderNumberFlowProps) {
  const currentValue = value?.[0] ?? 0

  return (
    <RadixSlider.Root
      {...props}
      value={value}
      className={cn(
        'relative flex h-5 w-full touch-none select-none items-center',
        className
      )}
    >
      <RadixSlider.Track className="relative h-1.5 w-full grow overflow-hidden rounded-full bg-white/20">
        <RadixSlider.Range className="absolute h-full rounded-full bg-white" />
      </RadixSlider.Track>

      <RadixSlider.Thumb
        className="group relative block h-4 w-4 cursor-pointer rounded-full border border-white/40 bg-white shadow-md transition-transform focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/50 active:scale-110"
      >
        <span className="pointer-events-none absolute -top-8 left-1/2 -translate-x-1/2 rounded-full border border-white/20 bg-black/60 px-2 py-0.5 font-mono text-[11px] font-semibold text-white opacity-0 shadow-sm backdrop-blur-md transition-opacity duration-150 group-hover:opacity-100 group-focus-visible:opacity-100 group-active:opacity-100">
          <NumberFlow
            value={currentValue}
            suffix={suffix}
            isolate
            willChange
          />
        </span>
      </RadixSlider.Thumb>
    </RadixSlider.Root>
  )
}
