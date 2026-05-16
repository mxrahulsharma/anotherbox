'use client'

import Link from 'next/link'
import { useRef, useEffect } from 'react'

const categories = [
  { emoji: '🥦', name: 'Vegetables', slug: 'vegetables', count: '120+ items' },
  { emoji: '🍎', name: 'Fruits',     slug: 'fruits',     count: '60+ items' },
  { emoji: '🥛', name: 'Dairy & Eggs', slug: 'dairy-eggs', count: '40+ items' },
  { emoji: '🌾', name: 'Grains & Pulses', slug: 'grains-pulses', count: '80+ items' },
  { emoji: '🧄', name: 'Herbs & Spices', slug: 'herbs-spices', count: '50+ items' },
  { emoji: '🥤', name: 'Drinks',    slug: 'drinks',     count: '30+ items' },
  { emoji: '🍯', name: 'Condiments', slug: 'condiments', count: '45+ items' },
  { emoji: '🏠', name: 'Household', slug: 'household',  count: '70+ items' },
]

export function Categories() {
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
    <section ref={sectionRef} className="bg-surface py-24 px-5 md:px-10">
      <div className="max-w-7xl mx-auto">
        <div className="reveal flex items-end justify-between mb-12 flex-wrap gap-4">
          <div>
            <p className="font-sans text-[13px] text-accent tracking-widest uppercase mb-3">Browse by category</p>
            <h2 className="font-syne font-800 text-4xl md:text-5xl text-text leading-tight">
              Everything fresh.<br />
              <span className="text-muted">All in one place.</span>
            </h2>
          </div>
          <Link
            href="/products"
            className="font-sans text-[14px] text-muted hover:text-text transition-colors border border-border hover:border-dim px-4 py-2 rounded-full"
          >
            View all →
          </Link>
        </div>

        <div className="reveal-group grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
          {categories.map((cat) => (
            <Link
              key={cat.slug}
              href={`/products?category=${cat.slug}`}
              className="reveal group relative card-surface p-6 flex flex-col gap-3 hover:border-accent/25 hover:-translate-y-1 transition-all duration-300 overflow-hidden"
            >
              {/* Arrow appears on hover */}
              <span className="absolute top-4 right-4 text-accent opacity-0 group-hover:opacity-100 transition-opacity duration-200 font-sans text-sm">
                ↗
              </span>

              <span className="text-4xl leading-none">{cat.emoji}</span>
              <div>
                <p className="font-syne font-700 text-text text-base">{cat.name}</p>
                <p className="font-sans text-muted text-[12px] mt-0.5">{cat.count}</p>
              </div>

              {/* Lime accent line — scales on hover */}
              <div className="absolute bottom-0 left-0 h-[2px] bg-accent w-0 group-hover:w-full transition-all duration-300" />
            </Link>
          ))}
        </div>
      </div>
    </section>
  )
}
