import { cva, type VariantProps } from 'class-variance-authority'
import { Slot } from 'radix-ui'
import type { ComponentProps } from 'react'
import { cn } from '@/lib/utils'

/* shadcn/ui button, with taller touch targets and a measuring-tape yellow. */
const buttonVariants = cva(
  "inline-flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-lg text-center font-semibold transition-colors disabled:pointer-events-none disabled:opacity-50 [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-5",
  {
    variants: {
      variant: {
        default: 'bg-primary px-[18px] py-2 text-primary-foreground hover:bg-primary/90',
        outline: 'border bg-card px-[18px] py-2 text-foreground hover:bg-accent',
        tape: 'bg-tape px-[18px] py-2 text-[#2a0c1b] hover:bg-tape/90',
        link: 'px-1 py-2.5 text-link underline underline-offset-[3px]',
      },
    },
    defaultVariants: { variant: 'default' },
  },
)

function Button({ className, variant, asChild = false, ...props }: ComponentProps<'button'> & VariantProps<typeof buttonVariants> & { asChild?: boolean }) {
  const Comp = asChild ? Slot.Root : 'button'
  return <Comp data-slot="button" className={cn(buttonVariants({ variant, className }))} {...props} />
}

export { Button, buttonVariants }
