'use client'

import * as React from 'react'
import * as SwitchPrimitive from '@radix-ui/react-switch'

import { cn } from '@/lib/utils'

function Switch({
  className,
  ...props
}: React.ComponentProps<typeof SwitchPrimitive.Root>) {
  return (
    <SwitchPrimitive.Root
      data-slot="switch"
      className={cn(
        'peer inline-flex h-5 w-10 shrink-0 items-center border border-[#2a2a50] bg-[#12122a] shadow-xs transition-all duration-200 outline-none',
        'focus-visible:border-cyan focus-visible:shadow-[0_0_12px_#00f5ff20]',
        'data-[state=checked]:border-[#00f5ff66] data-[state=checked]:shadow-[0_0_12px_#00f5ff20]',
        'disabled:cursor-not-allowed disabled:opacity-50',
        className,
      )}
      {...props}
    >
      <SwitchPrimitive.Thumb
        data-slot="switch-thumb"
        className={cn(
          'pointer-events-none block h-[14px] w-3 bg-[#4a4a7a] transition-all duration-200',
          'data-[state=checked]:translate-x-[22px] data-[state=checked]:bg-cyan',
          'data-[state=unchecked]:translate-x-[2px]',
        )}
      />
    </SwitchPrimitive.Root>
  )
}

export { Switch }
