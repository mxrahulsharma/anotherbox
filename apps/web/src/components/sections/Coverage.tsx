'use client'

import { useRef, useEffect } from 'react'

const stores = [
  {
    name: 'North Udhampur',
    zone: 'North Zone',
    address: 'Railway Colony, Near Bus Stand',
    skus: '500+',
    riders: '6',
    radius: '2.5km',
    color: '#c8f047',
  },
  {
    name: 'South Udhampur',
    zone: 'South Zone',
    address: 'Gandhi Nagar, Near DC Office',
    skus: '480+',
    riders: '5',
    radius: '2.5km',
    color: '#a8e000',
  },
]

/* ── Concentric rings map (CSS-only) ─────────────────────────────────────── */
function StoreMap() {
  return (
    <div className="relative w-full max-w-sm mx-auto aspect-square flex items-center justify-center">
      {/* Outer ring */}
      <div
        className="absolute rounded-full border border-accent/10"
        style={{ width: '90%', height: '90%' }}
      />
      {/* Mid ring */}
      <div
        className="absolute rounded-full border border-accent/15"
        style={{ width: '66%', height: '66%' }}
      />
      {/* Inner ring */}
      <div
        className="absolute rounded-full border border-accent/25 bg-accent/[0.03]"
        style={{ width: '42%', height: '42%' }}
      />

      {/* Pulsing rings */}
      {[1, 2].map((i) => (
        <div
          key={i}
          className="absolute rounded-full border border-accent/20"
          style={{
            width: '42%',
            height: '42%',
            animation: `pulseRing ${2 + i * 0.8}s ease-out ${i * 0.6}s infinite`,
          }}
        />
      ))}

      {/* Coverage % center */}
      <div className="relative z-10 flex flex-col items-center">
        <span className="font-syne font-800 text-accent text-6xl leading-none">70</span>
        <span className="font-sans text-muted text-sm">% coverage</span>
      </div>

      {/* Store pin 1 — top-left quadrant */}
      <div
        className="absolute flex flex-col items-center gap-1"
        style={{ top: '18%', left: '14%' }}
      >
        <div className="w-3 h-3 rounded-full bg-accent shadow-[0_0_8px_rgba(200,240,71,0.7)]" />
        <span className="text-[9px] font-sans text-accent/80 whitespace-nowrap">North Store</span>
      </div>

      {/* Store pin 2 — bottom-right quadrant */}
      <div
        className="absolute flex flex-col items-center gap-1"
        style={{ bottom: '18%', right: '14%' }}
      >
        <div className="w-3 h-3 rounded-full bg-accent/70 shadow-[0_0_8px_rgba(200,240,71,0.4)]" />
        <span className="text-[9px] font-sans text-accent/60 whitespace-nowrap">South Store</span>
      </div>

      {/* Grid overlay */}
      <div
        className="absolute inset-0 pointer-events-none opacity-[0.04] rounded-full overflow-hidden"
        style={{
          backgroundImage:
            'linear-gradient(rgba(200,240,71,1) 1px, transparent 1px), linear-gradient(90deg, rgba(200,240,71,1) 1px, transparent 1px)',
          backgroundSize: '24px 24px',
        }}
      />
    </div>
  )
}

export function Coverage() {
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
      { threshold: 0.15 }
    )
    if (sectionRef.current) observer.observe(sectionRef.current)
    return () => observer.disconnect()
  }, [])

  return (
    <section ref={sectionRef} className="bg-bg py-24 px-5 md:px-10">
      <div className="max-w-7xl mx-auto">
        <div className="reveal mb-12">
          <p className="font-sans text-[13px] text-accent tracking-widest uppercase mb-3">Where we deliver</p>
          <h2 className="font-syne font-800 text-4xl md:text-5xl text-text leading-tight">
            Two stores.<br />
            <span className="text-muted">All of Udhampur.</span>
          </h2>
        </div>

        <div className="grid lg:grid-cols-2 gap-16 items-center">
          {/* Left: store cards */}
          <div className="reveal-group space-y-4">
            {stores.map((store) => (
              <div key={store.name} className="reveal card-surface p-6 hover:border-accent/20 transition-colors duration-300">
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <div className="w-2 h-2 rounded-full bg-accent" />
                      <span className="font-sans text-[11px] text-accent uppercase tracking-widest">{store.zone}</span>
                    </div>
                    <h3 className="font-syne font-700 text-text text-xl">{store.name}</h3>
                    <p className="font-sans text-muted text-[13px] mt-1">{store.address}, Udhampur</p>
                  </div>
                  <span className="text-2xl">🏪</span>
                </div>

                <div className="grid grid-cols-3 gap-4 pt-4 border-t border-border">
                  {[
                    { label: 'SKUs', value: store.skus },
                    { label: 'Riders', value: store.riders },
                    { label: 'Radius', value: store.radius },
                  ].map((m) => (
                    <div key={m.label}>
                      <p className="font-syne font-700 text-accent text-base">{m.value}</p>
                      <p className="font-sans text-muted text-[11px]">{m.label}</p>
                    </div>
                  ))}
                </div>
              </div>
            ))}

            {/* Expansion note */}
            <div className="reveal card-surface2 px-5 py-4 flex items-center gap-3">
              <span className="text-accent text-lg">📍</span>
              <p className="font-sans text-[13px] text-muted">
                Expanding to{' '}
                <span className="text-text font-500">90% coverage</span>{' '}
                by Q3 2025 with Store 3 in Tikri.
              </p>
            </div>
          </div>

          {/* Right: map */}
          <div className="reveal">
            <StoreMap />
          </div>
        </div>
      </div>
    </section>
  )
}
