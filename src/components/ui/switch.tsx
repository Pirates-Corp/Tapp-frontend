'use client'
import { Switch as Primitive } from 'radix-ui'
import type { ComponentProps } from 'react'
import { cn } from '@/lib/utils'

export function Switch({ className, ...props }: ComponentProps<typeof Primitive.Root>) {
  return (
    <Primitive.Root
      data-slot="switch"
      className={cn('inline-flex h-[30px] w-[50px] shrink-0 items-center rounded-full bg-[light-dark(#a98495,#7a5061)] outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50 data-[state=checked]:bg-primary', className)}
      {...props}
    >
      <Primitive.Thumb className="block size-6 translate-x-[3px] rounded-full bg-white transition-transform data-[state=checked]:translate-x-[23px]" />
    </Primitive.Root>
  )
}
