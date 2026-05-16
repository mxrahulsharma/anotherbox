import { PageShell } from '@/components/ui/PageShell'
import { Categories } from '@/components/sections/Categories'
import type { Metadata } from 'next'

export const metadata: Metadata = { title: 'Shop — AnotherBox' }

export default function ProductsPage() {
  return (
    <PageShell>
      <div className="max-w-7xl mx-auto px-5 md:px-10 py-16">
        <h1 className="font-syne font-800 text-5xl text-text mb-4">Shop fresh</h1>
        <p className="font-sans text-muted text-lg max-w-xl mb-4">
          500+ products across 8 categories. Sourced fresh, priced fairly,
          delivered in 10 minutes.
        </p>
      </div>
      <Categories />
    </PageShell>
  )
}
