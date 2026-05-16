import { PageShell } from '@/components/ui/PageShell'
import type { Metadata } from 'next'

export const metadata: Metadata = { title: 'Careers — AnotherBox' }

const roles = [
  { title: 'Delivery Rider', type: 'Part-time / Full-time', location: 'Udhampur', dept: 'Operations' },
  { title: 'Store Operations Manager', type: 'Full-time', location: 'Udhampur', dept: 'Operations' },
  { title: 'React Native Developer', type: 'Remote', location: 'India', dept: 'Engineering' },
  { title: 'Growth & Marketing', type: 'Full-time', location: 'Udhampur / Remote', dept: 'Marketing' },
]

export default function CareersPage() {
  return (
    <PageShell>
      <div className="max-w-4xl mx-auto px-5 md:px-10 py-24">
        <span className="font-sans text-[13px] text-accent tracking-widest uppercase">Work with us</span>
        <h1 className="font-syne font-800 text-5xl text-text mt-3 mb-6 leading-tight">
          Build the future of<br /><span className="text-accent">grocery delivery.</span>
        </h1>
        <p className="font-sans text-muted text-lg leading-relaxed max-w-xl mb-12">
          We&apos;re a small, fast-moving team building Udhampur&apos;s first hyperlocal grocery
          platform. If you want to work on real problems with real impact, come join us.
        </p>

        <div className="space-y-3">
          {roles.map((role) => (
            <div
              key={role.title}
              className="card-surface p-5 flex items-center justify-between gap-4 flex-wrap hover:border-accent/20 transition-colors duration-300 cursor-pointer group"
            >
              <div>
                <p className="font-syne font-700 text-text text-lg group-hover:text-accent transition-colors">{role.title}</p>
                <p className="font-sans text-muted text-[13px] mt-1">
                  {role.dept} · {role.location} · {role.type}
                </p>
              </div>
              <span className="text-accent font-sans text-sm opacity-0 group-hover:opacity-100 transition-opacity">Apply →</span>
            </div>
          ))}
        </div>

        <p className="font-sans text-muted text-[13px] mt-8">
          Don&apos;t see a fit?{' '}
          <a href="mailto:careers@anotherbox.in" className="text-accent hover:underline">
            Drop us a line
          </a>
          .
        </p>
      </div>
    </PageShell>
  )
}
