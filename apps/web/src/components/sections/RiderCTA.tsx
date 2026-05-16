'use client'

import Link from 'next/link'
import { useRef, useEffect } from 'react'

const perks = [
  { icon: '💰', title: '₹35 base + bonuses', desc: 'Earn per delivery. Surge pay on weekends and festivals.' },
  { icon: '⛽', title: 'Fuel allowance', desc: '₹1 per km covered — on top of your base earnings.' },
  { icon: '🕐', title: 'Flexible shifts', desc: 'Morning, afternoon, or evening. You choose when you ride.' },
  { icon: '📅', title: 'Weekly payout', desc: 'Earnings hit your account every week, no delays.' },
]

export function RiderCTA() {
  const sectionRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.querySelectorAll('.reveal').forEach((el) => el.classList.add('visible'))
          }
        })
      },
      { threshold: 0.2 }
    )
    if (sectionRef.current) observer.observe(sectionRef.current)
    return () => observer.disconnect()
  }, [])

  return (
    <section ref={sectionRef} className="bg-bg py-24 px-5 md:px-10">
      <div className="max-w-7xl mx-auto">
        <div className="grid lg:grid-cols-2 gap-12 items-start">
          {/* Left: perks */}
          <div>
            <div className="reveal mb-10">
              <p className="font-sans text-[13px] text-accent tracking-widest uppercase mb-3">Join the team</p>
              <h2 className="font-syne font-800 text-4xl md:text-5xl text-text leading-tight">
                Ride with<br />
                <span className="text-accent">AnotherBox.</span>
              </h2>
              <p className="font-sans text-muted text-[15px] mt-4 leading-relaxed max-w-md">
                Be a part of Udhampur&apos;s fastest growing delivery team.
                Good pay, flexible hours, and a growing city behind you.
              </p>
            </div>

            <div className="reveal-group space-y-4">
              {perks.map((p) => (
                <div key={p.title} className="reveal flex gap-4 items-start">
                  <div className="w-10 h-10 shrink-0 rounded-xl bg-accent/10 border border-accent/15 flex items-center justify-center text-lg">
                    {p.icon}
                  </div>
                  <div>
                    <p className="font-syne font-700 text-text text-[15px]">{p.title}</p>
                    <p className="font-sans text-muted text-[13px] mt-0.5">{p.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Right: apply box */}
          <div className="reveal">
            <div className="card-surface p-8 relative overflow-hidden">
              {/* Glow */}
              <div
                className="absolute top-0 right-0 w-48 h-48 pointer-events-none"
                style={{
                  background: 'radial-gradient(circle, rgba(200,240,71,0.08) 0%, transparent 70%)',
                  filter: 'blur(30px)',
                }}
              />

              <div className="relative z-10">
                <div className="flex items-center gap-2 mb-2">
                  <span className="text-2xl">🛵</span>
                  <span className="font-sans text-[12px] text-accent font-500 bg-accent/10 border border-accent/20 px-2 py-0.5 rounded-full">
                    11 riders needed
                  </span>
                </div>
                <h3 className="font-syne font-800 text-text text-2xl mb-2">
                  Earn ₹600–900/day
                </h3>
                <p className="font-sans text-muted text-[14px] leading-relaxed mb-6">
                  10–12 deliveries a shift. Each one brings you closer to
                  your weekly target. Your motorcycle, your schedule, your earnings.
                </p>

                {/* Mini stats */}
                <div className="grid grid-cols-3 gap-4 mb-8 pb-6 border-b border-border">
                  {[
                    { v: '₹35+', l: 'Per delivery' },
                    { v: '6h', l: 'Per shift' },
                    { v: '7 days', l: 'Payout cycle' },
                  ].map((s) => (
                    <div key={s.l} className="text-center">
                      <p className="font-syne font-800 text-accent text-lg">{s.v}</p>
                      <p className="font-sans text-muted text-[11px]">{s.l}</p>
                    </div>
                  ))}
                </div>

                <Link
                  href="/rider"
                  className="block w-full text-center bg-accent text-bg font-syne font-700 text-[15px] py-3.5 rounded-xl hover:bg-accent/90 transition-all duration-200 hover:shadow-[0_0_24px_rgba(200,240,71,0.3)]"
                >
                  Apply now →
                </Link>

                <p className="font-sans text-muted text-[12px] text-center mt-3">
                  Two-wheeler + valid licence required
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
