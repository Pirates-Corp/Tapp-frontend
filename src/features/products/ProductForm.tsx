'use client'
import { Button } from '@/components/ui/button'
import { useState } from 'react'
import { Garment } from '@/components/Garment'
import { Sheet } from '@/components/ui/Sheet'
import { useToast } from '@/components/ui/sonner'
import { Check, ErrorText, Field, Select } from '@/components/ui/fields'
import { useSheet } from '@/features/admin/SheetHost'
import { useSave } from '@/features/admin/useSave'
import { api, errorText } from '@/lib/api'
import { TYPE_NAMES } from '@/lib/format'
import { uploadPhoto } from '@/lib/photo'
import type { Product, ProductType } from '@/lib/types'

const COLORS = [['#b3124f', 'Magenta'], ['#127a6b', 'Teal'], ['#d8501c', 'Orange'], ['#5b3aa8', 'Purple'], ['#c4910a', 'Gold']] as const

export function ProductForm({ product }: { product?: Product }) {
  const { close } = useSheet()
  const toast = useToast()
  const { save, error, setError, busy } = useSave()
  const [uploading, setUploading] = useState(false)
  const [p, setP] = useState({
    name: product?.name ?? '',
    description: product?.description ?? '',
    type: product?.type ?? ('blouse' as ProductType),
    startingPrice: product ? String(product.startingPrice) : '',
    color: product?.color ?? '#b3124f',
    visible: product?.visible ?? true,
    photoKey: product?.photoKey ?? '',
    photoUrl: product?.photoUrl ?? null,
  })
  const set = (x: Partial<typeof p>) => setP((v) => ({ ...v, ...x }))

  async function photo(file?: File) {
    if (!file) return
    setUploading(true)
    setError('')
    try {
      const { key, url } = await uploadPhoto(file, '/uploads', { kind: 'products' })
      set({ photoKey: key, photoUrl: url })
    } catch (e) {
      setError(errorText(e))
    }
    setUploading(false)
  }

  return (
    <Sheet title={product ? 'Edit item' : 'Add product or service'} onClose={close}>
      <form
        className="grid gap-[18px]"
        noValidate
        onSubmit={(e) => {
          e.preventDefault()
          if (!p.name.trim()) return setError('Enter a name.')
          if (p.startingPrice.trim() === '' || !(Number(p.startingPrice) >= 0)) return setError('Enter a price.')
          const { name, description, type, color, visible, photoKey } = p
          void save(
            () => api(product ? `/products/${product.id}` : '/products', { method: product ? 'PUT' : 'POST', body: { name, description, type, color, visible, photoKey, startingPrice: Number(p.startingPrice) } }),
            () => {
              close()
              toast('Item saved.')
            },
          )
        }}
      >
        <div className="flex items-end gap-3">
          <Garment product={p} small />
          <div className="flex-1">
            <Field label="Name" maxLength={80} value={p.name} onChange={(e) => set({ name: e.target.value })} />
          </div>
        </div>
        <div className="flex flex-wrap gap-x-4">
          <Field label="Photo (optional)" type="file" accept="image/*" onChange={(e) => photo(e.target.files?.[0])} />
          {p.photoKey && (
            <Button type="button" variant="link" className="self-end" onClick={() => set({ photoKey: '', photoUrl: null })}>
              Remove photo
            </Button>
          )}
        </div>
        <Select label="Kind" value={p.type} options={Object.entries(TYPE_NAMES) as [ProductType, string][]} onChange={(type) => set({ type })} />
        <Field label="Short description" maxLength={200} value={p.description} onChange={(e) => set({ description: e.target.value })} />
        <div className="grid grid-cols-2 gap-3">
          <Field label="Starting price (₹)" type="number" min="0" inputMode="numeric" value={p.startingPrice} onChange={(e) => set({ startingPrice: e.target.value })} />
          {!p.photoKey && <Select label="Drawing colour" value={p.color} options={COLORS} onChange={(color) => set({ color })} />}
        </div>
        <Check checked={p.visible} onChange={(visible) => set({ visible })}>
          Customers can book this
        </Check>
        <ErrorText>{error}</ErrorText>
        <Button disabled={busy || uploading}>
          {uploading ? 'Adding photo…' : 'Save item'}
        </Button>
      </form>
      {product && (
        <Button
          type="button"
          variant="link"
          disabled={busy}
          onClick={() =>
            confirm(`Delete ${product.name}? Orders that have it stay as they are.`) &&
            save(
              () => api(`/products/${product.id}`, { method: 'DELETE' }),
              () => {
                close()
                toast(`${product.name} deleted.`)
              },
            )
          }
        >
          Delete item
        </Button>
      )}
    </Sheet>
  )
}
