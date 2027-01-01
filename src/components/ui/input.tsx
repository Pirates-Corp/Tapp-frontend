import type { ComponentProps } from 'react'
import { cn } from '@/lib/utils'

/* 16px text, because iPhones zoom in on smaller inputs. */
export const inputClass =
  'min-h-[46px] w-full min-w-0 rounded-lg border border-input bg-card px-3 py-2 text-base text-foreground outline-none transition-[color,box-shadow] placeholder:text-muted-foreground disabled:opacity-50 focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/40'

export function Input({ className, ...props }: ComponentProps<'input'>) {
  return <input data-slot="input" className={cn(inputClass, 'read-only:bg-muted', className)} {...props} />
}
