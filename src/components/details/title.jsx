import React from 'react'
import { cva } from 'class-variance-authority'
import { cn } from '@/lib/utils'

const titleVariants = cva(
  'font-semibold text-gray-900 leading-tight',
  {
    variants: {
      variant: {
        default: 'text-[1rem] sm:text-[1.125rem]',
        large: 'text-xl sm:text-2xl mb-3',
        small: 'text-sm sm:text-base mb-1'
      }
    },
    defaultVariants: {
      variant: 'default'
    }
  }
)

const Title = ({ 
  children, 
  className, 
  variant,
  as: Component = 'h1',
  ...props 
}) => {
  return (
    <Component 
      className={cn(titleVariants({ variant, className }))}
      {...props}
    >
      {children}
    </Component>
  )
}

export default Title