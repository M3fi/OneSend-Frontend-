import * as React from 'react'

import { cn } from '@/lib/utils'

function Textarea({ className, ...props }: React.ComponentProps<'textarea'>) {
  return (
    <textarea
      data-slot="textarea"
      className={cn(
        'bg-input-bg border border-b-subtle border-b-cyan/30 text-t-primary font-mono text-xs tracking-[0.5px]',
        'flex field-sizing-content min-h-16 w-full px-3 py-2 shadow-xs transition-all duration-150',
        'placeholder:text-t-muted',
        'focus-visible:outline-none focus-visible:border-b-cyan focus-visible:shadow-[0_4px_12px_#00f5ff15]',
        'disabled:cursor-not-allowed disabled:opacity-50',
        'selection:bg-purple/40 selection:text-white',
        className,
      )}
      {...props}
    />
  )
}

export { Textarea }
