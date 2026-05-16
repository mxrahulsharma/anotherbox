import { PageShell } from '@/components/ui/PageShell'
import type { Metadata } from 'next'

export const metadata: Metadata = { title: 'Privacy Policy — AnotherBox' }

export default function PrivacyPage() {
  return (
    <PageShell>
      <div className="max-w-3xl mx-auto px-5 md:px-10 py-24">
        <h1 className="font-syne font-800 text-5xl text-text mb-3">Privacy Policy</h1>
        <p className="font-sans text-muted text-[13px] mb-12">Last updated: 1 May 2025</p>
        <div className="space-y-8 font-sans text-muted text-[15px] leading-relaxed">
          {[
            { title: 'Data we collect', body: 'We collect your phone number, name, delivery address, and order history to provide our service. We also collect location data to find nearby stores and track deliveries.' },
            { title: 'How we use it', body: 'Your data is used only to fulfil orders, improve service quality, and send you updates about your delivery. We never sell your data.' },
            { title: 'Payment data', body: 'All payments are processed by Razorpay. AnotherBox does not store any card or UPI credentials.' },
            { title: 'Push notifications', body: 'We use Firebase to send order updates. You can disable notifications in your device settings at any time.' },
            { title: 'Data retention', body: 'We retain account data for as long as your account is active. You can request deletion by contacting privacy@anotherbox.in.' },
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
