'use client'
import type { ReactNode } from 'react'
import { Button } from './button'
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogTitle } from './dialog'

export function Sheet({ title, sub, onClose, children }: { title: string; sub?: string; onClose: () => void; children: ReactNode }) {
  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      {/* Phones would otherwise open the keyboard at once. */}
      <DialogContent onOpenAutoFocus={(e) => e.preventDefault()} {...(!sub && { 'aria-describedby': undefined })}>
        <div className="grid gap-[18px] px-4 pt-5 pb-7 sm:px-6">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <DialogTitle className="text-[26px] leading-[1.15] font-bold break-words">{title}</DialogTitle>
              {sub && <DialogDescription className="text-muted-foreground">{sub}</DialogDescription>}
            </div>
            <DialogClose asChild>
              <Button variant="outline">Close</Button>
            </DialogClose>
          </div>
          {children}
        </div>
      </DialogContent>
    </Dialog>
  )
}
