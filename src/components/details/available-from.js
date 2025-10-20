import React from 'react'
import { cva } from 'class-variance-authority'
import { cn } from '@/lib/utils'

const availableFromVariants = cva(
  'text-[#5B5B5B]',
  {
    variants: {
      variant: {
        default: 'text-sm',
        large: 'text-base',
        small: 'text-xs'
      }
    },
    defaultVariants: {
      variant: 'default'
    }
  }
)

const AvailableFrom = ({ 
  date, 
  className, 
  variant,
  showLabel = true,
  ...props 
}) => {
  // Handle cases where date is null, undefined, or "Flexible"
  const displayDate = date || "Flexible"
  
  return (
    <p 
      className={cn(availableFromVariants({ variant, className }))}
      {...props}
    >
      {showLabel ? (
        <>
          <span className='text-gray-500'>Available From  : </span> <span style={{ color: '#232E38' }}>{displayDate}</span>
        </>
      ) : (
        <span style={{ color: '#232E38' }}>{displayDate}</span>
      )}
    </p>
  )
}

export default AvailableFrom