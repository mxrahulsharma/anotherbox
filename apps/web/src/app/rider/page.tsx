import { PageShell } from '@/components/ui/PageShell'
import { RiderCTA } from '@/components/sections/RiderCTA'
import type { Metadata } from 'next'

export const metadata: Metadata = { title: 'Become a rider — AnotherBox' }

export default function RiderPage() {
  return (
    <PageShell>
      <div className="max-w-7xl mx-auto px-5 md:px-10 py-16">
        <h1 className="font-syne font-800 text-5xl text-text mb-4">Ride with us</h1>
        <p className="font-sans text-muted text-lg max-w-xl mb-4">
          Join Udhampur&apos;s fastest growing delivery team. Good pay, flexible hours,
          and a city that depends on you.
        </p>
      </div>
      <RiderCTA />
    </PageShell>
  )
}
