import Link from 'next/link'

const columns = [
  {
    heading: 'Company',
    links: [
      { label: 'How it works', href: '/how-it-works' },
      { label: 'Our stores', href: '/stores' },
      { label: 'Blog', href: '/blog' },
      { label: 'Careers', href: '/careers' },
    ],
  },
  {
    heading: 'Customers',
    links: [
      { label: 'Shop now', href: '/products' },
      { label: 'Track order', href: '/orders' },
      { label: 'Help & Support', href: '/contact' },
      { label: 'Terms of service', href: '/terms' },
    ],
  },
  {
    heading: 'Partners',
    links: [
      { label: 'Become a rider', href: '/rider' },
      { label: 'Supplier portal', href: '/supplier' },
      { label: 'Partner with us', href: '/contact' },
      { label: 'Privacy policy', href: '/privacy' },
    ],
  },
]

const socials = [
  { label: 'Instagram', icon: '📸', href: '#' },
  { label: 'Twitter / X', icon: '𝕏', href: '#' },
  { label: 'WhatsApp', icon: '💬', href: '#' },
]

export function Footer() {
  return (
    <footer className="bg-surface border-t border-border">
      <div className="max-w-7xl mx-auto px-5 md:px-10 py-16">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-10 mb-12">
          {/* Brand column */}
          <div className="col-span-2 md:col-span-1">
            <Link href="/" className="flex items-center gap-2 mb-4 select-none">
              <span className="w-8 h-8 rounded-lg bg-accent flex items-center justify-center text-bg text-sm font-syne font-800">
                ▣
              </span>
              <span className="font-syne font-800 text-lg">
                <span className="text-text">another</span>
                <span className="text-accent">box</span>
              </span>
            </Link>
            <p className="font-sans text-muted text-[13px] leading-relaxed mb-5 max-w-[200px]">
              Fresh groceries in 10 minutes. Serving Udhampur, J&K with love and speed.
            </p>
            <div className="flex items-center gap-3">
              {socials.map((s) => (
                <a
                  key={s.label}
                  href={s.href}
                  aria-label={s.label}
                  className="w-8 h-8 rounded-full bg-bg border border-border flex items-center justify-center text-sm hover:border-dim transition-colors duration-200"
                >
                  {s.icon}
                </a>
              ))}
            </div>
          </div>

          {/* Link columns */}
          {columns.map((col) => (
            <div key={col.heading}>
              <h4 className="font-syne font-700 text-text text-[13px] mb-4 uppercase tracking-widest">
                {col.heading}
              </h4>
              <ul className="space-y-3">
                {col.links.map((l) => (
                  <li key={l.href}>
                    <Link
                      href={l.href}
                      className="font-sans text-muted text-[13px] hover:text-text transition-colors duration-200"
                    >
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* Bottom row */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-8 border-t border-border">
          <p className="font-sans text-muted text-[12px]">
            © {new Date().getFullYear()} AnotherBox. All rights reserved.
          </p>

          <div className="flex items-center gap-5">
            <Link href="/privacy" className="font-sans text-muted text-[12px] hover:text-text transition-colors">
              Privacy
            </Link>
            <Link href="/terms" className="font-sans text-muted text-[12px] hover:text-text transition-colors">
              Terms
            </Link>
          </div>

          <div className="flex items-center gap-2 bg-accent/10 border border-accent/15 rounded-full px-3 py-1.5">
            <span className="text-sm">🌱</span>
            <span className="font-sans text-accent text-[11px] font-500">Locally sourced daily</span>
          </div>
        </div>
      </div>
    </footer>
  )
}
