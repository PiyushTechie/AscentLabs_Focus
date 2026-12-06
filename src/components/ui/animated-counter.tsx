import { useEffect } from 'react'
import { motion, type MotionValue, useSpring, useTransform } from 'motion/react'
import { cn } from '@/lib/utils'

interface NumberCellProps {
  mv: MotionValue<number>
  number: number
  height: number
}

function NumberCell({ mv, number, height }: NumberCellProps) {
  const y = useTransform(mv, (latest) => {
    const placeValue = latest % 10
    const offset = (10 + number - placeValue) % 10
    let memo = offset * height
    if (offset > 5) {
      memo -= 10 * height
    }
    return memo
  })

  return (
    <motion.span
      style={{ y, height }}
      className="absolute inset-x-0 flex items-center justify-center"
    >
      {number}
    </motion.span>
  )
}

interface DigitColumnProps {
  place: number
  value: number
  height: number
}

function DigitColumn({ place, value, height }: DigitColumnProps) {
  const valueRoundedToPlace = Math.floor(value / place)
  const animatedValue = useSpring(valueRoundedToPlace, {
    mass: 0.7,
    stiffness: 140,
    damping: 18,
  })

  useEffect(() => {
    animatedValue.set(valueRoundedToPlace)
  }, [animatedValue, valueRoundedToPlace])

  return (
    <div
      style={{ height }}
      className="relative w-[1ch] overflow-hidden tabular-nums"
    >
      {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((i) => (
        <NumberCell key={i} mv={animatedValue} number={i} height={height} />
      ))}
    </div>
  )
}

interface AnimatedCounterProps {
  value: number
  height?: number
  className?: string
}

export function AnimatedCounter({
  value,
  height = 24,
  className,
}: AnimatedCounterProps) {
  const places = value >= 100 ? [100, 10, 1] : [10, 1]

  return (
    <div
      aria-hidden="true"
      className={cn(
        'inline-flex items-center justify-center overflow-hidden font-mono text-sm font-semibold text-white select-none',
        className
      )}
      style={{ height }}
    >
      {places.map((place) => (
        <DigitColumn
          key={place}
          place={place}
          value={value}
          height={height}
        />
      ))}
    </div>
  )
}
