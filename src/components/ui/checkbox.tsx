'use client'
import { Check } from 'lucide-react'
import { Checkbox as Primitive } from 'radix-ui'
import type { ComponentProps } from 'react'
import { cn } from '@/lib/utils'

export function Checkbox({ className, ...props }: ComponentProps<typeof Primitive.Root>) {
  return (
    <Primitive.Root
      data-slot="checkbox"
      className={cn('grid size-6 shrink-0 place-items-center rounded-[6px] border border-input bg-card outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50 data-[state=checked]:border-primary data-[state=checked]:bg-primary data-[state=checked]:text-primary-foreground', className)}
      {...props}
    >
      <Primitive.Indicator>
        <Check className="size-4" strokeWidth={3} />
      </Primitive.Indicator>
    </Primitive.Root>
  )
}
