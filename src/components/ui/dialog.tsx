'use client'
import { Dialog as Primitive } from 'radix-ui'
import type { ComponentProps } from 'react'
import { cn } from '@/lib/utils'

export const Dialog = Primitive.Root
export const DialogClose = Primitive.Close
export const DialogTitle = Primitive.Title
export const DialogDescription = Primitive.Description

/** From the bottom on a phone, in the middle on a larger screen. */
export function DialogContent({ className, children, ...props }: ComponentProps<typeof Primitive.Content>) {
  return (
    <Primitive.Portal>
      <Primitive.Overlay className="fixed inset-0 z-40 bg-[#2a0c1bb0]" />
      <Primitive.Content
        data-slot="dialog-content"
        className={cn(
          'fixed inset-x-0 bottom-0 z-50 max-h-[92dvh] overflow-auto overscroll-contain rounded-t-2xl bg-background text-foreground outline-none sm:inset-x-auto sm:top-1/2 sm:bottom-auto sm:left-1/2 sm:w-[640px] sm:-translate-1/2 sm:rounded-2xl',
          className,
        )}
        // A tap on a message such as "Undo" must not close the panel.
        onInteractOutside={(e) => {
          if ((e.target as HTMLElement).closest('[data-sonner-toaster]')) e.preventDefault()
        }}
        {...props}
      >
        {children}
      </Primitive.Content>
    </Primitive.Portal>
  )
}
