'use client'

import { useRef, useEffect } from 'react'

const steps = [
  { num: '01', emoji: '📱', title: 'Open the app', desc: 'Browse 500+ fresh products. Vegetables, fruits, dairy and more — all in one place.' },
  { num: '02', emoji: '🛒', title: 'Add to cart', desc: 'Pick what you need. Real-time stock, live prices. Checkout in under 30 seconds.' },
  { num: '03', emoji: '⚡', title: 'Instant checkout', desc: 'Pay via UPI, card, or cash on delivery. Your order goes live the moment you confirm.' },
  { num: '04', emoji: '🚀', title: 'Delivered fast', desc: "Our rider picks, packs, and races to your door. You'll hear a knock in minutes." },
]

export function HowItWorks() {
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
    <section ref={sectionRef} className="bg-surface py-24 px-5 md:px-10">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="reveal mb-16">
          <p className="font-sans text-[13px] text-accent tracking-widest uppercase mb-3">The process</p>
          <h2 className="font-syne font-800 text-4xl md:text-5xl text-text leading-tight max-w-lg">
            From tap to doorstep<br />
            <span className="text-muted">in four steps.</span>
          </h2>
        </div>

        {/* Steps grid */}
        <div className="reveal-group grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-px bg-border">
          {steps.map((step) => (
            <div
              key={step.num}
              className="reveal group relative bg-surface p-8 overflow-hidden transition-all duration-300 hover:bg-surface2 cursor-default"
            >
              {/* Accent top border on hover */}
              <div className="absolute top-0 left-0 right-0 h-[2px] bg-accent scale-x-0 group-hover:scale-x-100 transition-transform duration-300 origin-left" />

              <span className="font-syne font-800 text-[13px] text-accent/50 mb-4 block">{step.num}</span>
              <div className="text-4xl mb-4 leading-none">{step.emoji}</div>
              <h3 className="font-syne font-700 text-text text-xl mb-3">{step.title}</h3>
              <p className="font-sans text-muted text-[14px] leading-relaxed">{step.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
