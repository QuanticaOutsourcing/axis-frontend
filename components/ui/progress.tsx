'use client'

import * as React from 'react'
import * as ProgressPrimitive from '@radix-ui/react-progress'
import { motion } from 'framer-motion'

import { cn } from '@/lib/utils'

interface ProgressProps extends React.ComponentProps<typeof ProgressPrimitive.Root> {
  showPercentage?: boolean
}

function Progress({
  className,
  value,
  showPercentage = false,
  ...props
}: ProgressProps) {
  const [animatedValue, setAnimatedValue] = React.useState(0)
  const [mounted, setMounted] = React.useState(false)

  React.useEffect(() => {
    setMounted(true)
    // Animate from 0 to the target value
    const timeout = setTimeout(() => {
      setAnimatedValue(value || 0)
    }, 100)
    
    return () => clearTimeout(timeout)
  }, [value])

  return (
    <ProgressPrimitive.Root
      data-slot="progress"
      className={cn(
        'bg-muted relative h-2 w-full overflow-hidden rounded-full',
        className,
      )}
      {...props}
    >
      <motion.div
        initial={{ width: '0%' }}
        animate={{ width: `${animatedValue}%` }}
        transition={{ 
          duration: 1.5, 
          ease: [0.4, 0, 0.2, 1],
          delay: 0.2 
        }}
        className="h-full bg-[image:var(--primary-gradient)]"
        data-slot="progress-indicator"
      />
      {showPercentage && mounted && (
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none" style={{ zIndex: 10 }}>
          <motion.span
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 1, duration: 0.5 }}
            className="text-base font-bold text-foreground leading-none"
          >
            {Math.round(animatedValue)}%
          </motion.span>
        </div>
      )}
    </ProgressPrimitive.Root>
  )
}

export { Progress }
