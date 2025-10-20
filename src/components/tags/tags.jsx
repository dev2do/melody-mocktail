import * as React from "react"
import { Slot } from "@radix-ui/react-slot"
import { cva } from "class-variance-authority"

import { cn } from "@/lib/utils"

const tagVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md text-sm font-medium transition-all w-fit shrink-0 [&_svg]:size-4 [&_svg]:pointer-events-none [&_svg]:shrink-0 outline-none focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:ring-[3px] aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 aria-invalid:border-destructive",
  {
    variants: {
      variant: {
        filled:
          "bg-primary text-primary-foreground shadow-xs border border-transparent",
        outline:
          "bg-transparent border shadow-xs hover:bg-accent/50 transition-colors",
      },
      size: {
        xs: "px-1.5 py-0.5 text-xs rounded-full",
        sm: "px-2 py-1 text-xs rounded-full",
        default: "px-3 py-1.5 text-sm rounded-full",
        lg: "px-4 py-2 text-base rounded-full",
      },
    },
    defaultVariants: {
      variant: "filled",
      size: "default",
    },
  }
)

function Tag({
  className,
  variant,
  size,
  icon,
  text,
  children,
  borderColor,
  textColor,
  backgroundColor,
  asChild = false,
  style = {},
  ...props
}) {
  const Comp = asChild ? Slot : "span"
  
  // Build custom styles
  const customStyles = {
    ...style,
    ...(borderColor && { borderColor }),
    ...(textColor && { color: textColor }),
    ...(backgroundColor && variant === "filled" && { backgroundColor }),
  }

  // Content to render - prioritize children, then text, then just icon
  const content = children || (
    <>
      {icon && <span className="inline-flex">{icon}</span>}
      {text && <span className="truncate min-w-0">{text}</span>}
    </>
  )

  return (
    <Comp
      data-slot="tag"
      className={cn(tagVariants({ variant, size }), className)}
      style={customStyles}
      aria-label={text || (typeof children === 'string' ? children : 'Tag')}
      {...props}
    >
      {content}
    </Comp>
  )
}

export { Tag, tagVariants }
