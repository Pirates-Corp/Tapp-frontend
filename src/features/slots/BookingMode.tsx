'use client'
import { useToast } from '@/components/ui/sonner'
import { ErrorText, Segments, Switch } from '@/components/ui/fields'
import { useSave } from '@/features/admin/useSave'
import { api } from '@/lib/api'
import { useShop } from '@/lib/hooks'

export function BookingMode() {
  const shop = useShop()
  const toast = useToast()
  const { save, error } = useSave()
  const change = (body: object, text: string) => save(() => api('/shop', { method: 'PATCH', body }), () => toast(text))
  const open = shop.bookingMode === 'open'
  return (
    <div className="grid gap-3.5">
      <Segments
        label="Booking mode"
        options={[['slots', 'By slot'], ['open', 'Open booking']]}
        value={shop.bookingMode}
        onChange={(bookingMode) => bookingMode !== shop.bookingMode && change({ bookingMode }, bookingMode === 'open' ? 'Open booking is on.' : 'Customers now book by slot.')}
      />
      <p className="text-muted-foreground">{open ? 'Customers can send any number of orders without a slot. You set each ready date.' : 'Customers pick a slot, and it closes when it is full.'}</p>
      {!open && (
        <Switch
          title="Allow overbooking"
          text={shop.allowOverbooking ? 'On. Full slots keep taking orders, marked Overbooked.' : 'Off. A full slot takes no more orders.'}
          checked={shop.allowOverbooking}
          onChange={(allowOverbooking) => change({ allowOverbooking }, allowOverbooking ? 'Overbooking is on.' : 'Overbooking is off.')}
        />
      )}
      <ErrorText>{error}</ErrorText>
    </div>
  )
}
