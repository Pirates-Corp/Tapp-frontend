'use client'
import { Toaster as Sonner, toast } from 'sonner'

export const Toaster = () => (
  <Sonner
    position="bottom-center"
    duration={6500}
    mobileOffset={{ bottom: 92 }}
    toastOptions={{
      className: 'pointer-events-auto! rounded-[10px]! border-0! bg-[#2a0c1b]! text-base! text-white! font-sans!',
      classNames: { actionButton: 'min-h-9! bg-tape! px-3! text-[15px]! font-semibold! text-[#2a0c1b]!' },
    }}
  />
)

const show = (text: string, undo?: () => void) => void toast(text, undo && { action: { label: 'Undo', onClick: undo } })
export const useToast = () => show
