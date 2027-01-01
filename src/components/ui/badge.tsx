import { cva, type VariantProps } from 'class-variance-authority'
import type { ComponentProps } from 'react'
import { cn } from '@/lib/utils'

const badgeVariants = cva('inline-flex items-center rounded-[5px] px-2 py-px text-[13px] font-semibold whitespace-nowrap', {
  variants: { variant: { default: 'bg-muted text-foreground', warn: 'bg-warnbg text-warn', tape: 'bg-tape text-[#2a0c1b]' } },
  defaultVariants: { variant: 'default' },
})

export function Badge({ className, variant, ...props }: ComponentProps<'span'> & VariantProps<typeof badgeVariants>) {
  return <span data-slot="badge" className={cn(badgeVariants({ variant, className }))} {...props} />
}
