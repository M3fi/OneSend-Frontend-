import * as React from 'react'

import { cn } from '@/lib/utils'

function Input({ className, type, ...props }: React.ComponentProps<'input'>) {
  return (
    <input
      type={type}
      data-slot="input"
      className={cn(
        'bg-input-bg border border-b-subtle border-b-cyan/30 text-t-primary font-mono text-xs tracking-[0.5px]',
        'h-9 w-full min-w-0 px-3 py-1 shadow-xs transition-all duration-150',
        'file:inline-flex file:h-7 file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-t-primary',
        'placeholder:text-t-muted',
        'focus-visible:outline-none focus-visible:border-b-cyan focus-visible:shadow-[0_4px_12px_#00f5ff15]',
        'disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50',
        'selection:bg-purple/40 selection:text-white',
        className,
      )}
      {...props}
    />
  )
}

export { Input }
