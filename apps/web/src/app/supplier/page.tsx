import { PageShell } from '@/components/ui/PageShell'
import type { Metadata } from 'next'

export const metadata: Metadata = { title: 'Supplier onboarding — AnotherBox' }

export default function SupplierPage() {
  return (
    <PageShell>
      <div className="max-w-4xl mx-auto px-5 md:px-10 py-24">
        <span className="font-sans text-[13px] text-accent tracking-widest uppercase">For suppliers</span>
        <h1 className="font-syne font-800 text-5xl text-text mt-3 mb-6 leading-tight">
          Supply to<br /><span className="text-accent">AnotherBox.</span>
        </h1>
        <p className="font-sans text-muted text-lg leading-relaxed max-w-xl mb-10">
          We source 500+ products daily from local farmers and wholesalers in Udhampur.
          If you grow or supply vegetables, fruits, dairy, or grains — we want to work with you.
        </p>

        <div className="grid sm:grid-cols-3 gap-4 mb-12">
          {[
            { icon: '📦', title: 'Reliable orders', desc: 'Consistent daily demand. No uncertainty.' },
            { icon: '💸', title: 'Weekly payments', desc: 'Get paid on time, every time.' },
            { icon: '📊', title: 'Supplier portal', desc: 'Track POs, payments, and demand online.' },
          ].map((f) => (
            <div key={f.title} className="card-surface p-5">
              <span className="text-2xl mb-3 block">{f.icon}</span>
              <p className="font-syne font-700 text-text mb-1">{f.title}</p>
              <p className="font-sans text-muted text-[13px]">{f.desc}</p>
            </div>
          ))}
        </div>

        <a
          href="mailto:supply@anotherbox.in"
          className="inline-flex items-center gap-2 bg-accent text-bg font-syne font-700 text-[15px] px-7 py-3.5 rounded-full hover:bg-accent/90 transition-all duration-200"
        >
          Get in touch →
        </a>
      </div>
    </PageShell>
  )
}
