import { PageShell } from '@/components/ui/PageShell'
import type { Metadata } from 'next'

export const metadata: Metadata = { title: 'Terms of Service — AnotherBox' }

export default function TermsPage() {
  return (
    <PageShell>
      <div className="max-w-3xl mx-auto px-5 md:px-10 py-24">
        <h1 className="font-syne font-800 text-5xl text-text mb-3">Terms of Service</h1>
        <p className="font-sans text-muted text-[13px] mb-12">Last updated: 1 May 2025</p>
        <div className="space-y-8 font-sans text-muted text-[15px] leading-relaxed">
          {[
            { title: '1. Acceptance', body: 'By using AnotherBox you agree to these terms. If you do not agree, do not use the platform.' },
            { title: '2. Service', body: 'AnotherBox provides hyperlocal grocery delivery in Udhampur, J&K. We reserve the right to modify the service, pricing, or coverage area at any time.' },
            { title: '3. Orders', body: 'All orders are subject to product availability. We will notify you if an item is unavailable and offer a refund or substitution.' },
            { title: '4. Payments', body: 'Payments are processed securely via Razorpay. AnotherBox does not store card details.' },
            { title: '5. Cancellations', body: 'Orders may be cancelled before they are confirmed. Once confirmed, cancellations are subject to our refund policy.' },
            { title: '6. Contact', body: 'For any queries, reach us at legal@anotherbox.in.' },
          ].map((s) => (
            <div key={s.title}>
              <h2 className="font-syne font-700 text-text text-xl mb-2">{s.title}</h2>
              <p>{s.body}</p>
            </div>
          ))}
        </div>
      </div>
    </PageShell>
  )
}
