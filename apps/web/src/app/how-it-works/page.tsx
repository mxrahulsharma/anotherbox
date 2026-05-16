import { PageShell } from '@/components/ui/PageShell'
import { HowItWorks } from '@/components/sections/HowItWorks'
import type { Metadata } from 'next'

export const metadata: Metadata = { title: 'How it works — AnotherBox' }

export default function HowItWorksPage() {
  return (
    <PageShell>
      <div className="max-w-7xl mx-auto px-5 md:px-10 py-16">
        <h1 className="font-syne font-800 text-5xl text-text mb-4">How it works</h1>
        <p className="font-sans text-muted text-lg max-w-xl mb-16">
          From opening the app to opening your door — here&apos;s how AnotherBox gets groceries
          to you in under 10 minutes.
        </p>
      </div>
      <HowItWorks />
    </PageShell>
  )
}
