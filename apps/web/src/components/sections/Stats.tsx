'use client'

import { useEffect, useRef, useState } from 'react'

function useCountUp(target: number, duration = 1500, active = false) {
  const [value, setValue] = useState(0)

  useEffect(() => {
    if (!active) return
    let start = 0
    const step = 16 // ~60fps
    const increment = target / (duration / step)
    const timer = setInterval(() => {
      start += increment
      if (start >= target) {
        setValue(target)
        clearInterval(timer)
      } else {
        setValue(Math.floor(start))
      }
    }, step)
    return () => clearInterval(timer)
  }, [active, target, duration])

  return value
}

interface StatItemProps {
  value: number
  suffix: string
  label: string
  sublabel: string
  active: boolean
}

function StatItem({ value, suffix, label, sublabel, active }: StatItemProps) {
  const count = useCountUp(value, 1500, active)
  return (
    <div className="flex flex-col items-center text-center px-6 py-8 border-r border-border last:border-r-0 max-md:border-r-0 max-md:border-b max-md:last:border-b-0">
      <span className="font-syne font-800 text-5xl md:text-6xl text-accent tabular-nums leading-none">
        {count}
        {suffix}
      </span>
      <span className="font-syne font-700 text-text text-base mt-3 mb-1">{label}</span>
      <span className="font-sans text-muted text-[13px] max-w-[120px]">{sublabel}</span>
    </div>
  )
}

export function Stats() {
  const ref = useRef<HTMLDivElement>(null)
  const [active, setActive] = useState(false)

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting) { setActive(true); observer.disconnect() } },
      { threshold: 0.3 }
    )
    if (ref.current) observer.observe(ref.current)
    return () => observer.disconnect()
  }, [])

  const stats = [
    { value: 10, suffix: ' min', label: 'Avg delivery', sublabel: 'From tap to doorstep' },
    { value: 70, suffix: '%', label: 'City coverage', sublabel: 'And expanding fast' },
    { value: 500, suffix: '+', label: 'Products', sublabel: 'Fresh and local' },
    { value: 2, suffix: '', label: 'Dark stores', sublabel: 'North & South Udhampur' },
  ]

  return (
    <section ref={ref} className="bg-surface border-y border-border">
      <div className="max-w-7xl mx-auto">
        <div className="grid grid-cols-2 md:grid-cols-4">
          {stats.map((s) => (
            <StatItem key={s.label} {...s} active={active} />
          ))}
        </div>
      </div>
    </section>
  )
}
