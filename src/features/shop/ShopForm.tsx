'use client'
import { Button } from '@/components/ui/button'
import { useState } from 'react'
import { Sheet } from '@/components/ui/Sheet'
import { useToast } from '@/components/ui/sonner'
import { ErrorText } from '@/components/ui/fields'
import { useSheet } from '@/features/admin/SheetHost'
import { useSave } from '@/features/admin/useSave'
import { api } from '@/lib/api'
import { useShop } from '@/lib/hooks'
import { ShopFields, type ShopDetails } from './ShopFields'

export function ShopForm() {
  const { close } = useSheet()
  const toast = useToast()
  const { save, error, busy } = useSave()
  const { name, slug, phone, email, address, hours } = useShop()
  const [v, setV] = useState<ShopDetails>({ name, slug, phone, email, address, hours })
  return (
    <Sheet title="Shop details" onClose={close}>
      <form
        className="grid gap-[18px]"
        noValidate
        onSubmit={(e) => {
          e.preventDefault()
          void save(
            () => api('/shop', { method: 'PATCH', body: v }),
            () => {
              close()
              toast('Shop details saved.')
            },
          )
        }}
      >
        <ShopFields value={v} change={(x) => setV((o) => ({ ...o, ...x }))} />
        {v.slug !== slug && <p className="error">Your old booking link will stop working. Send customers the new one.</p>}
        <ErrorText>{error}</ErrorText>
        <Button disabled={busy}>
          Save
        </Button>
      </form>
    </Sheet>
  )
}
