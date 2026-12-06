import { useEffect, useId, useRef, useState } from 'react'
import { motion, type MotionValue, useSpring, useTransform } from 'motion/react'
import { cn } from '@/lib/utils'

const TRANSITION = {
  type: 'spring' as const,
  stiffness: 280,
  damping: 24,
  mass: 0.3,
}

interface DigitProps {
  value: number
  place: number
}

function Digit({ value, place }: DigitProps) {
  const valueRoundedToPlace = Math.floor(value / place) % 10
  const initial = useSpring(valueRoundedToPlace, TRANSITION)

  useEffect(() => {
    initial.set(valueRoundedToPlace)
  }, [initial, valueRoundedToPlace])

  return (
    <div className="relative inline-block w-[1ch] overflow-x-visible overflow-y-clip leading-none tabular-nums">
      <div className="invisible">0</div>
      {Array.from({ length: 10 }, (_, i) => (
        <NumberCell key={i} mv={initial} number={i} />
      ))}
    </div>
  )
}

interface NumberCellProps {
  mv: MotionValue<number>
  number: number
}

function NumberCell({ mv, number }: NumberCellProps) {
  const uniqueId = useId()
  const ref = useRef<HTMLSpanElement>(null)
  const [height, setHeight] = useState(0)

  useEffect(() => {
    const el = ref.current
    if (!el) return

    const updateHeight = () => {
      const rect = el.getBoundingClientRect()
      if (rect.height > 0) {
        setHeight(rect.height)
      }
    }

    updateHeight()
    const observer = new ResizeObserver(updateHeight)
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  const y = useTransform(mv, (latest) => {
    if (!height) return 0
    const placeValue = latest % 10
    const offset = (10 + number - placeValue) % 10
    let memo = offset * height

    if (offset > 5) {
      memo -= 10 * height
    }

    return memo
  })

  if (!height) {
    return (
      <span ref={ref} className="invisible absolute inset-x-0 flex justify-center">
        {number}
      </span>
    )
  }

  return (
    <motion.span
      style={{ y }}
      layoutId={`${uniqueId}-${number}`}
      transition={TRANSITION}
      className="absolute inset-0 flex items-center justify-center"
      ref={ref}
    >
      {number}
    </motion.span>
  )
}

interface SlidingNumberProps {
  value: number
  padStart?: boolean
  className?: string
}

export function SlidingNumber({
  value,
  padStart = false,
  className,
}: SlidingNumberProps) {
  const absValue = Math.abs(Math.floor(value))
  const str = padStart && absValue < 10 ? `0${absValue}` : `${absValue}`
  const digits = str.split('')
  const places = digits.map((_, idx) => 10 ** (digits.length - idx - 1))

  return (
    <span className={cn('inline-flex items-center', className)}>
      {digits.map((_, index) => (
        <Digit
          key={`pos-${places[index]}`}
          value={absValue}
          place={places[index]}
        />
      ))}
    </span>
  )
}
