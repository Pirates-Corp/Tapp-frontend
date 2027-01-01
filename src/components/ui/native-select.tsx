import { ChevronDown } from 'lucide-react'
import type { ComponentProps } from 'react'
import { cn } from '@/lib/utils'
import { inputClass } from './input'

/* The phone's own picker is easier to use than a drawn list, above all with many customers. */
export function NativeSelect({ className, wrapperClassName, ...props }: ComponentProps<'select'> & { wrapperClassName?: string }) {
  return (
    <span className={cn('relative block w-full', wrapperClassName)}>
      <select data-slot="native-select" className={cn(inputClass, 'appearance-none truncate pr-9', className)} {...props} />
      <ChevronDown aria-hidden className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 opacity-60" />
    </span>
  )
}
