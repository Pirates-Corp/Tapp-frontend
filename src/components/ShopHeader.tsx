import Link from 'next/link'

export function ShopHeader({ name, slug }: { name: string; slug: string }) {
  return (
    <header className="bg-deep text-white">
      <div className="wrap flex min-h-14 items-center py-2.5">
        <Link href={`/s/${slug}`} className="text-lg leading-tight font-bold break-words">
          {name}
        </Link>
      </div>
    </header>
  )
}
