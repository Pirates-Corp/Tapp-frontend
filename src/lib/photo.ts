import { api } from './api'
import type { Photo } from './types'

/** Makes a photo smaller, so that it uploads quickly on a phone. This also removes the place it was taken. */
async function shrink(file: File) {
  const url = URL.createObjectURL(file)
  try {
    const img = new Image()
    img.src = url
    await img.decode()
    const scale = Math.min(1, 1400 / Math.max(img.width, img.height))
    const canvas = document.createElement('canvas')
    canvas.width = Math.round(img.width * scale)
    canvas.height = Math.round(img.height * scale)
    const ctx = canvas.getContext('2d')!
    ctx.fillStyle = '#fff'
    ctx.fillRect(0, 0, canvas.width, canvas.height)
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height)
    const blob = await new Promise<Blob | null>((done) => canvas.toBlob(done, 'image/jpeg', 0.82))
    if (!blob) throw new Error()
    return blob
  } catch {
    throw new Error('That file could not be read as a photo. Try a JPEG or PNG.')
  } finally {
    URL.revokeObjectURL(url)
  }
}

/** Uploads a photo straight to storage. `path` is the address that gives upload links. */
export async function uploadPhoto(file: File, path: string, extra: object = {}): Promise<Photo> {
  const blob = await shrink(file)
  const link = await api<{ key: string; url: string; headers: Record<string, string> }>(path, {
    method: 'POST',
    body: { ...extra, contentType: blob.type, size: blob.size },
  })
  const res = await fetch(link.url, { method: 'PUT', headers: link.headers, body: blob }).catch(() => null)
  if (!res?.ok) throw new Error('The photo could not be uploaded. Please try again.')
  return { key: link.key, url: URL.createObjectURL(blob) }
}
