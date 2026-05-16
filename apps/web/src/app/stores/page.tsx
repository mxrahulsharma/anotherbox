import { PageShell } from '@/components/ui/PageShell'
import { Coverage } from '@/components/sections/Coverage'
import type { Metadata } from 'next'

export const metadata: Metadata = { title: 'Our stores — AnotherBox' }

export default function StoresPage() {
  return (
    <PageShell>
      <div className="max-w-7xl mx-auto px-5 md:px-10 py-16">
        <h1 className="font-syne font-800 text-5xl text-text mb-4">Our stores</h1>
        <p className="font-sans text-muted text-lg max-w-xl mb-4">
          Two dark stores strategically placed to cover 70% of Udhampur city.
          Each store stocks 500+ products, freshly sourced every morning.
        </p>
      </div>
      <Coverage />
    </PageShell>
  )
}
