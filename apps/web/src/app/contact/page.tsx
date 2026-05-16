import { PageShell } from '@/components/ui/PageShell'
import type { Metadata } from 'next'

export const metadata: Metadata = { title: 'Contact — AnotherBox' }

export default function ContactPage() {
  return (
    <PageShell>
      <div className="max-w-2xl mx-auto px-5 md:px-10 py-24">
        <span className="font-sans text-[13px] text-accent tracking-widest uppercase">Get in touch</span>
        <h1 className="font-syne font-800 text-5xl text-text mt-3 mb-6">Contact us</h1>

        <div className="space-y-4 mb-12">
          {[
            { icon: '📞', label: 'Customer support', value: '+91-9419-191-001', href: 'tel:+919419191001' },
            { icon: '💬', label: 'WhatsApp', value: 'Chat with us', href: 'https://wa.me/919419191001' },
            { icon: '📧', label: 'Email', value: 'hello@anotherbox.in', href: 'mailto:hello@anotherbox.in' },
          ].map((c) => (
            <a
              key={c.label}
              href={c.href}
              className="flex items-center gap-4 card-surface p-5 hover:border-accent/20 transition-colors duration-300 group"
            >
              <span className="text-2xl">{c.icon}</span>
              <div>
                <p className="font-sans text-muted text-[12px]">{c.label}</p>
                <p className="font-syne font-700 text-text group-hover:text-accent transition-colors">{c.value}</p>
              </div>
            </a>
          ))}
        </div>

        <div className="card-surface p-5">
          <p className="font-sans text-muted text-[13px]">
            📍 AnotherBox, Railway Colony, Udhampur, Jammu & Kashmir — 182101
          </p>
        </div>
      </div>
    </PageShell>
  )
}
