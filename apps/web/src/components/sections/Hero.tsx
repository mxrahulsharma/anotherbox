'use client'

import Link from 'next/link'
import { useEffect, useRef } from 'react'

/* ── Floating card: live order ────────────────────────────────────────────── */
function LiveOrderCard() {
  return (
    <div
      className="card-surface p-4 w-64 shadow-2xl shadow-black/40"
      style={{ animation: 'floatUp 4.5s ease-in-out infinite' }}
    >
      <div className="flex items-center justify-between mb-3">
        <div>
          <p className="font-syne font-700 text-text text-[13px]">Order #1049</p>
          <p className="text-muted text-[11px] font-sans">Arjun Sharma · 3 items</p>
        </div>
        <span className="text-[10px] font-sans font-500 bg-accent/15 text-accent px-2 py-0.5 rounded-full border border-accent/20">
          ● Arriving soon
        </span>
      </div>

      {/* Progress bar */}
      <div className="mb-2.5">
        <div className="flex justify-between text-[10px] text-muted font-sans mb-1">
          <span>Confirmed</span>
          <span>Packed</span>
          <span>On the way</span>
        </div>
        <div className="h-1 bg-dim rounded-full overflow-hidden">
          <div
            className="h-full bg-accent rounded-full"
            style={{ width: '65%', boxShadow: '0 0 8px rgba(200,240,71,0.5)' }}
          />
        </div>
      </div>

      <div className="flex items-center gap-2 mt-3 pt-3 border-t border-border">
        <div className="w-6 h-6 rounded-full bg-accent/20 flex items-center justify-center text-[10px]">🛵</div>
        <div>
          <p className="text-text text-[11px] font-sans font-500">Vikas Kumar</p>
          <p className="text-muted text-[10px] font-sans">★ 4.9 · 0.4km away</p>
        </div>
        <span className="ml-auto font-syne font-700 text-accent text-xs">3 min</span>
      </div>
    </div>
  )
}

/* ── Floating card: today's picks ─────────────────────────────────────────── */
function TodayPicksCard() {
  const picks = [
    { emoji: '🥦', name: 'Broccoli', price: '₹45' },
    { emoji: '🥕', name: 'Carrots', price: '₹30' },
    { emoji: '🍅', name: 'Tomatoes', price: '₹28' },
    { emoji: '🧄', name: 'Garlic', price: '₹24' },
  ]
  return (
    <div
      className="card-surface p-4 w-56 shadow-2xl shadow-black/40"
      style={{ animation: 'floatDown 5.2s ease-in-out infinite' }}
    >
      <p className="font-syne font-700 text-text text-[13px] mb-3">Today&apos;s picks 🌿</p>
      <div className="flex flex-col gap-2">
        {picks.map((p) => (
          <div key={p.name} className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="text-base leading-none">{p.emoji}</span>
              <span className="text-[12px] text-text font-sans">{p.name}</span>
            </div>
            <span className="text-[12px] text-accent font-syne font-700">{p.price}</span>
          </div>
        ))}
      </div>
      <button className="mt-3 w-full text-[11px] font-sans font-500 text-bg bg-accent py-1.5 rounded-full">
        View all fresh picks →
      </button>
    </div>
  )
}

/* ── Floating card: order stats ───────────────────────────────────────────── */
function StatsCard() {
  return (
    <div
      className="card-surface px-4 py-3 w-48 shadow-2xl shadow-black/40"
      style={{ animation: 'floatMid 3.8s ease-in-out infinite' }}
    >
      <p className="text-[10px] text-muted font-sans uppercase tracking-widest mb-1">Orders today</p>
      <p className="font-syne font-800 text-accent text-2xl leading-none">142</p>
      <div className="flex items-center gap-1 mt-1">
        <span className="text-[10px] text-accent font-sans">↑ 12%</span>
        <span className="text-[10px] text-muted font-sans">vs yesterday</span>
      </div>
      <div className="mt-2 pt-2 border-t border-border grid grid-cols-2 gap-2">
        <div>
          <p className="text-[10px] text-muted font-sans">Avg time</p>
          <p className="text-[13px] font-syne font-700 text-text">8.4 min</p>
        </div>
        <div>
          <p className="text-[10px] text-muted font-sans">Rating</p>
          <p className="text-[13px] font-syne font-700 text-text">4.8 ★</p>
        </div>
      </div>
    </div>
  )
}

/* ── Hero ─────────────────────────────────────────────────────────────────── */
export function Hero() {
  const leftRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const el = leftRef.current
    if (!el) return
    // Slight delay so font is loaded
    const t = setTimeout(() => {
      el.style.opacity = '1'
      el.style.transform = 'translateY(0)'
    }, 100)
    return () => clearTimeout(t)
  }, [])

  return (
    <section className="relative min-h-[100dvh] flex items-center overflow-hidden bg-bg pt-24 pb-16">
      {/* Ambient radial glow */}
      <div
        className="absolute top-1/4 right-1/4 w-[600px] h-[600px] pointer-events-none"
        style={{
          background: 'radial-gradient(circle, rgba(200,240,71,0.06) 0%, transparent 70%)',
          filter: 'blur(60px)',
        }}
      />
      <div
        className="absolute bottom-0 left-1/3 w-[400px] h-[400px] pointer-events-none"
        style={{
          background: 'radial-gradient(circle, rgba(200,240,71,0.03) 0%, transparent 70%)',
          filter: 'blur(80px)',
        }}
      />

      <div className="relative z-10 max-w-7xl mx-auto px-5 md:px-10 w-full">
        <div className="grid lg:grid-cols-2 gap-16 items-center">

          {/* ── Left: copy ────────────────────────────────────────────────── */}
          <div
            ref={leftRef}
            style={{ opacity: 0, transform: 'translateY(24px)', transition: 'all 0.8s ease' }}
          >
            {/* Live badge */}
            <div className="inline-flex items-center gap-2 bg-accent/10 border border-accent/20 rounded-full px-4 py-1.5 mb-8">
              <span
                className="w-2 h-2 rounded-full bg-accent"
                style={{ animation: 'pulseDot 2s ease-in-out infinite' }}
              />
              <span className="font-sans text-[13px] text-accent font-500">
                Now live in Udhampur, J&K
              </span>
            </div>

            {/* H1 */}
            <h1 className="font-syne font-800 text-5xl sm:text-6xl xl:text-7xl leading-[1.0] tracking-tight mb-6">
              <span className="text-text block">Groceries</span>
              <span className="text-text block">in another</span>
              <span className="text-accent block">10 minutes.</span>
            </h1>

            {/* Subtext */}
            <p className="font-sans text-muted text-lg leading-relaxed mb-8 max-w-md">
              Two dark stores. 70% of Udhampur covered. 500+ fresh products
              sourced daily from local farms — delivered to your door while
              they&apos;re still fresh.
            </p>

            {/* CTAs */}
            <div className="flex flex-wrap items-center gap-4 mb-10">
              <Link
                href="/products"
                className="inline-flex items-center gap-2 bg-accent text-bg font-sans font-500 text-[15px] px-6 py-3 rounded-full transition-all duration-200 hover:bg-accent/90 hover:shadow-[0_0_28px_rgba(200,240,71,0.35)] active:scale-95"
              >
                Order now →
              </Link>
              <Link
                href="#app"
                className="inline-flex items-center gap-2 border border-border text-text font-sans text-[15px] px-6 py-3 rounded-full hover:border-dim transition-colors duration-200"
              >
                <span>📱</span> Download app
              </Link>
            </div>

            {/* Trust row */}
            <div className="flex flex-wrap items-center gap-6">
              {[
                { value: '10 min', label: 'avg delivery' },
                { value: '70%', label: 'city coverage' },
                { value: '500+', label: 'products' },
              ].map((stat) => (
                <div key={stat.label} className="flex items-center gap-2">
                  <span className="font-syne font-800 text-accent text-[15px]">{stat.value}</span>
                  <span className="font-sans text-muted text-[13px]">{stat.label}</span>
                </div>
              ))}
            </div>
          </div>

          {/* ── Right: floating cards ─────────────────────────────────────── */}
          <div className="hidden lg:flex relative h-[520px] items-center justify-center">
            {/* Card 1 — Live order (top-left) */}
            <div className="absolute top-4 left-0">
              <LiveOrderCard />
            </div>
            {/* Card 2 — Today's picks (bottom-right) */}
            <div className="absolute bottom-8 right-0">
              <TodayPicksCard />
            </div>
            {/* Card 3 — Stats (center, slightly right) */}
            <div className="absolute top-1/2 left-1/2 -translate-x-1/4 -translate-y-1/2">
              <StatsCard />
            </div>

            {/* Decorative grid lines */}
            <div
              className="absolute inset-0 pointer-events-none opacity-[0.03]"
              style={{
                backgroundImage:
                  'linear-gradient(rgba(200,240,71,1) 1px, transparent 1px), linear-gradient(90deg, rgba(200,240,71,1) 1px, transparent 1px)',
                backgroundSize: '48px 48px',
              }}
            />
          </div>
        </div>
      </div>

      {/* Scroll indicator */}
      <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 opacity-40">
        <span className="text-[11px] font-sans text-muted tracking-widest uppercase">Scroll</span>
        <div className="w-px h-8 bg-gradient-to-b from-muted to-transparent" />
      </div>
    </section>
  )
}
