import * as React from 'react'
import { Slot } from '@radix-ui/react-slot'
import { cva, type VariantProps } from 'class-variance-authority'

import { cn } from '@/lib/utils'

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap text-sm font-medium transition-all duration-150 disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg:not([class*='size-'])]:size-4 shrink-0 [&_svg]:shrink-0 outline-none",
  {
    variants: {
      variant: {
        default: 'bg-purple text-t-bright hover:bg-purple/90',
        destructive: 'bg-magenta text-white hover:bg-magenta/90',
        outline: 'border border-b-subtle bg-transparent text-t-secondary hover:bg-hover-bg hover:text-t-bright',
        secondary: 'bg-cyan/10 text-cyan border border-cyan/40 hover:bg-cyan/20',
        ghost: 'text-t-secondary hover:bg-hover-bg hover:text-t-bright',
        link: 'text-cyan underline-offset-4 hover:underline',
        'cyber-primary': [
          'bg-transparent border border-cyan text-cyan font-[\'Orbitron\'] text-[10px] uppercase tracking-[2px] clip-cyber',
          'hover:shadow-[0_0_20px_#00f5ff33] hover:translate-y-[-1px] active:scale-[0.97]',
        ].join(' '),
        'cyber-secondary': 'border border-purple/50 text-[#bb8fff] font-[\'Share_Tech_Mono\'] text-[11px] tracking-[1.5px] hover:bg-[#7b2fff12] hover:shadow-[0_0_16px_#7b2fff33]',
        'cyber-danger': 'border border-magenta/50 text-magenta font-[\'Share_Tech_Mono\'] text-[11px] tracking-[1.5px] hover:bg-[#ff2fa010] hover:shadow-[0_0_16px_#ff2fa033]',
        'cyber-outline': 'border border-b-subtle text-t-secondary font-[\'Share_Tech_Mono\'] text-[11px] tracking-[1px] hover:bg-hover-bg hover:text-t-bright',
      },
      size: {
        default: 'h-9 px-4 py-2 has-[>svg]:px-3',
        sm: 'h-8 px-3 has-[>svg]:px-2.5',
        lg: 'h-10 px-6 has-[>svg]:px-4',
        icon: 'size-9',
        'icon-sm': 'size-8',
        'icon-lg': 'size-10',
      },
    },
    defaultVariants: {
      variant: 'default',
      size: 'default',
    },
  },
)

function Button({
  className,
  variant,
  size,
  asChild = false,
  ...props
}: React.ComponentProps<'button'> &
  VariantProps<typeof buttonVariants> & {
    asChild?: boolean
  }) {
  const Comp = asChild ? Slot : 'button'

  return (
    <Comp
      data-slot="button"
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  )
}

export { Button, buttonVariants }
