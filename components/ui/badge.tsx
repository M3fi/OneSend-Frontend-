import * as React from 'react'
import { Slot } from '@radix-ui/react-slot'
import { cva, type VariantProps } from 'class-variance-authority'

import { cn } from '@/lib/utils'

const badgeVariants = cva(
  'inline-flex items-center justify-center border px-2 py-0.5 text-xs font-medium w-fit whitespace-nowrap shrink-0 [&>svg]:size-3 gap-1 [&>svg]:pointer-events-none focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:ring-[3px] aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 aria-invalid:border-destructive transition-[color,box-shadow] overflow-hidden font-[\'Share_Tech_Mono\'] tracking-[0.5px]',
  {
    variants: {
      variant: {
        default: 'border-purple/40 bg-purple/10 text-[#bb8fff]',
        secondary: 'border-cyan/40 bg-cyan/10 text-cyan',
        destructive: 'border-magenta/40 bg-magenta/10 text-magenta',
        outline: 'border-b-subtle text-t-secondary',
        'cyber-success': 'border-[#00ff9f44] bg-[#00ff9f0d] text-[#00ff9f]',
        'cyber-warning': 'border-[#ffb70044] bg-[#ffb7000d] text-[#ffb700] animate-pulse-glow',
        'cyber-danger': 'border-[#ff2fa044] bg-[#ff2fa00d] text-[#ff2fa0]',
        'cyber-info': 'border-[#7b2fff44] bg-[#7b2fff0d] text-[#bb8fff]',
      },
    },
    defaultVariants: {
      variant: 'default',
    },
  },
)

function Badge({
  className,
  variant,
  asChild = false,
  ...props
}: React.ComponentProps<'span'> &
  VariantProps<typeof badgeVariants> & { asChild?: boolean }) {
  const Comp = asChild ? Slot : 'span'

  return (
    <Comp
      data-slot="badge"
      className={cn(badgeVariants({ variant }), className)}
      {...props}
    />
  )
}

export { Badge, badgeVariants }
