'use client'

import { useRef, useEffect } from 'react'

/* ── CSS phone frame with fake app UI inside ─────────────────────────────── */
function PhoneFrame() {
  return (
    <div className="relative mx-auto" style={{ width: 260 }}>
      {/* Phone shell */}
      <div
        className="relative rounded-[40px] overflow-hidden border-[6px] border-surface2 shadow-2xl shadow-black/60"
        style={{
          background: '#0d1210',
          boxShadow: '0 0 0 1px rgba(255,255,255,0.06), 0 40px 80px rgba(0,0,0,0.6)',
        }}
      >
        {/* Notch */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-20 h-5 bg-bg rounded-b-2xl z-10" />

        {/* Screen content */}
        <div className="bg-bg pt-8 pb-4 px-4 min-h-[500px]">
          {/* App header */}
          <div className="flex items-center justify-between mb-3 mt-2">
            <div>
              <p className="font-sans text-[10px] text-muted">Delivering to</p>
              <p className="font-syne font-700 text-text text-[13px]">📍 Railway Colony</p>
            </div>
            <div className="relative">
              <div className="w-7 h-7 rounded-full bg-surface flex items-center justify-center text-sm">🛒</div>
              <div className="absolute -top-1 -right-1 w-3.5 h-3.5 rounded-full bg-accent flex items-center justify-center">
                <span className="text-bg text-[7px] font-bold">3</span>
              </div>
            </div>
          </div>

          {/* ETA pill */}
          <div className="flex items-center gap-1.5 bg-accent/10 border border-accent/20 rounded-full px-3 py-1 w-fit mb-3">
            <span
              className="w-1.5 h-1.5 rounded-full bg-accent"
              style={{ animation: 'pulseDot 2s ease-in-out infinite' }}
            />
            <span className="font-sans text-[10px] text-accent">Delivering in 8 min</span>
          </div>

          {/* Search bar */}
          <div className="bg-surface rounded-xl px-3 py-2 flex items-center gap-2 mb-4">
            <span className="text-muted text-xs">🔍</span>
            <span className="text-muted font-sans text-[11px]">Search vegetables, fruits…</span>
          </div>

          {/* Category pills */}
          <div className="flex gap-2 overflow-hidden mb-4">
            {['🥦 Veggies', '🍎 Fruits', '🥛 Dairy', '🌾 Grains'].map((c, i) => (
              <div
                key={c}
                className={`shrink-0 rounded-full px-2.5 py-1 text-[9px] font-sans whitespace-nowrap ${
                  i === 0 ? 'bg-accent text-bg font-500' : 'bg-surface text-muted'
                }`}
              >
                {c}
              </div>
            ))}
          </div>

          {/* Banner */}
          <div className="bg-surface2 rounded-xl p-3 mb-4 border border-accent/10">
            <p className="font-syne font-700 text-text text-[11px]">Farm fresh, every morning 🌿</p>
            <p className="font-sans text-muted text-[9px] mt-0.5">Delivered in 8 min</p>
            <div className="mt-2 w-12 h-1 bg-accent rounded-full" />
          </div>

          {/* Product grid */}
          <div className="grid grid-cols-2 gap-2">
            {[
              { emoji: '🥦', name: 'Broccoli', price: '₹45', unit: '400g' },
              { emoji: '🥕', name: 'Carrots', price: '₹30', unit: '500g' },
              { emoji: '🍅', name: 'Tomatoes', price: '₹28', unit: '500g' },
              { emoji: '🥔', name: 'Potatoes', price: '₹35', unit: '1kg' },
            ].map((p) => (
              <div key={p.name} className="bg-surface rounded-xl p-2.5">
                <div className="text-2xl mb-1.5 leading-none">{p.emoji}</div>
                <p className="font-sans text-text text-[10px] font-500 leading-tight">{p.name}</p>
                <p className="font-sans text-muted text-[9px]">{p.unit}</p>
                <div className="flex items-center justify-between mt-1.5">
                  <span className="font-syne font-700 text-accent text-[11px]">{p.price}</span>
                  <div className="w-5 h-5 rounded-full bg-accent flex items-center justify-center text-bg text-[10px] font-bold">
                    +
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Bottom tab bar */}
        <div className="bg-surface border-t border-border flex items-center justify-around py-2.5 px-4">
          {['🏠', '🔍', '🛒', '📦', '👤'].map((icon, i) => (
            <span key={i} className={`text-base ${i === 0 ? 'opacity-100' : 'opacity-30'}`}>{icon}</span>
          ))}
        </div>
      </div>

      {/* Floating side stat cards */}
      <div
        className="absolute -right-20 top-12 card-surface px-3 py-2 w-[72px] text-center"
        style={{ animation: 'floatUp 4s ease-in-out infinite', fontSize: '9px' }}
      >
        <p className="font-syne font-800 text-accent text-lg leading-none">8.4</p>
        <p className="font-sans text-muted">min avg</p>
      </div>
      <div
        className="absolute -left-20 bottom-20 card-surface px-3 py-2 w-[72px] text-center"
        style={{ animation: 'floatDown 5s ease-in-out infinite', fontSize: '9px' }}
      >
        <p className="font-syne font-800 text-accent text-lg leading-none">142</p>
        <p className="font-sans text-muted">orders</p>
      </div>
    </div>
  )
}

const features = [
  { icon: '🗺️', title: 'Live order tracking', desc: 'Watch your rider move to your door in real time on an interactive map.' },
  { icon: '🤖', title: 'Smart recommendations', desc: "The more you order, the better we know what you need. Personalized daily." },
  { icon: '💳', title: 'All payment methods', desc: 'UPI, debit/credit card, net banking, or cash on delivery. Your choice.' },
  { icon: '🎁', title: 'Daily deals & loyalty', desc: 'Earn points on every order. Redeem for free delivery and discounts.' },
]

export function AppPreview() {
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
      { threshold: 0.1 }
    )
    if (sectionRef.current) observer.observe(sectionRef.current)
    return () => observer.disconnect()
  }, [])

  return (
    <section id="app" ref={sectionRef} className="bg-bg py-24 px-5 md:px-10 overflow-hidden">
      <div className="max-w-7xl mx-auto">
        <div className="grid lg:grid-cols-2 gap-20 items-center">
          {/* Phone */}
          <div className="reveal order-2 lg:order-1">
            <PhoneFrame />
          </div>

          {/* Features */}
          <div className="reveal-group order-1 lg:order-2">
            <div className="reveal mb-10">
              <p className="font-sans text-[13px] text-accent tracking-widest uppercase mb-3">The app</p>
              <h2 className="font-syne font-800 text-4xl md:text-5xl text-text leading-tight mb-4">
                Built for speed.<br />
                <span className="text-muted">Designed for Udhampur.</span>
              </h2>
              <p className="font-sans text-muted text-[15px] leading-relaxed">
                Every millisecond matters when groceries are on the line.
                The AnotherBox app is fast, focused, and built for how
                people in Udhampur actually shop.
              </p>
            </div>

            <div className="space-y-5">
              {features.map((f) => (
                <div key={f.title} className="reveal flex gap-4">
                  <div className="w-10 h-10 shrink-0 rounded-xl bg-accent/10 border border-accent/15 flex items-center justify-center text-lg">
                    {f.icon}
                  </div>
                  <div>
                    <h4 className="font-syne font-700 text-text text-base mb-1">{f.title}</h4>
                    <p className="font-sans text-muted text-[13px] leading-relaxed">{f.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
