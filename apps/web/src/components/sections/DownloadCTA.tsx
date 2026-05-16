'use client'

import { useRef, useEffect } from 'react'

const stats = [
  { value: '₹0', label: 'Delivery on first 3 orders' },
  { value: '₹320', label: 'Avg monthly savings' },
  { value: '500+', label: 'Products across 8 categories' },
  { value: '4.8 ★', label: 'Average app rating' },
]

export function DownloadCTA() {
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
    <section ref={sectionRef} className="bg-surface py-8 px-5 md:px-10">
      <div className="max-w-7xl mx-auto">
        {/* Full-width card */}
        <div className="relative overflow-hidden rounded-3xl border border-border bg-surface2 p-8 md:p-12">
          {/* Ambient glow top-right */}
          <div
            className="absolute top-0 right-0 w-80 h-80 pointer-events-none"
            style={{
              background: 'radial-gradient(circle, rgba(200,240,71,0.1) 0%, transparent 70%)',
              filter: 'blur(40px)',
            }}
          />

          <div className="relative z-10 grid lg:grid-cols-2 gap-12 items-center">
            {/* Left: copy + CTAs */}
            <div className="reveal">
              <h2 className="font-syne font-800 text-3xl md:text-4xl lg:text-5xl text-text leading-tight mb-4">
                Everything fresh.<br />
                <span className="text-accent">One AnotherBox.</span>
              </h2>
              <p className="font-sans text-muted text-[15px] leading-relaxed mb-8">
                Download the app and get your first three orders delivered free.
                Fresh produce, dairy, grains, and household essentials — all in
                under 10 minutes.
              </p>

              <div className="flex flex-wrap gap-3">
                {/* Google Play button */}
                <a
                  href="#"
                  className="flex items-center gap-3 bg-bg border border-border rounded-xl px-5 py-3 hover:border-dim transition-colors duration-200 group"
                >
                  <span className="text-2xl leading-none">▶</span>
                  <div>
                    <p className="font-sans text-muted text-[10px] tracking-wide">GET IT ON</p>
                    <p className="font-syne font-700 text-text text-[14px]">Google Play</p>
                  </div>
                </a>

                {/* App Store button */}
                <a
                  href="#"
                  className="flex items-center gap-3 bg-bg border border-border rounded-xl px-5 py-3 hover:border-dim transition-colors duration-200 group"
                >
                  <span className="text-2xl leading-none">  </span>
                  <div>
                    <p className="font-sans text-muted text-[10px] tracking-wide">DOWNLOAD ON THE</p>
                    <p className="font-syne font-700 text-text text-[14px]">App Store</p>
                  </div>
                </a>
              </div>
            </div>

            {/* Right: stat rows */}
            <div className="reveal-group space-y-4">
              {stats.map((s) => (
                <div key={s.label} className="reveal flex items-center gap-4 py-4 border-b border-border last:border-b-0">
                  <span className="font-syne font-800 text-accent text-2xl w-20 shrink-0">{s.value}</span>
                  <span className="font-sans text-muted text-[14px]">{s.label}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
