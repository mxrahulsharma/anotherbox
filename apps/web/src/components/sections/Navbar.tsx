'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'

const navLinks = [
  { href: '/how-it-works', label: 'How it works' },
  { href: '/stores', label: 'Our stores' },
  { href: '/products', label: 'Shop' },
  { href: '/rider', label: 'Become a rider' },
  { href: '/supplier', label: 'Business' },
]

export function Navbar() {
  const [scrolled, setScrolled] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20)
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <>
      <header
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
          scrolled
            ? 'bg-bg/80 backdrop-blur-2xl border-b border-border shadow-lg shadow-black/20'
            : 'bg-transparent'
        }`}
      >
        <div className="max-w-7xl mx-auto px-5 md:px-10 flex items-center justify-between h-16">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2 select-none">
            <span className="w-7 h-7 rounded-lg bg-accent flex items-center justify-center text-bg text-sm font-syne font-800">
              ▣
            </span>
            <span className="font-syne font-800 text-lg leading-none">
              <span className="text-text">another</span>
              <span className="text-accent">box</span>
            </span>
          </Link>

          {/* Desktop nav links */}
          <nav className="hidden md:flex items-center gap-8">
            {navLinks.map((l) => (
              <Link
                key={l.href}
                href={l.href}
                className="font-sans text-[14px] text-muted hover:text-text transition-colors duration-200"
              >
                {l.label}
              </Link>
            ))}
          </nav>

          {/* Desktop CTAs */}
          <div className="hidden md:flex items-center gap-3">
            <Link
              href="/login"
              className="font-sans text-[14px] text-muted hover:text-text transition-colors px-4 py-1.5 rounded-full border border-border hover:border-dim"
            >
              Sign in
            </Link>
            <Link
              href="/products"
              className="font-sans text-[13px] font-500 bg-accent text-bg px-4 py-2 rounded-full hover:bg-accent/90 transition-all duration-200 hover:shadow-[0_0_20px_rgba(200,240,71,0.3)]"
            >
              Order now →
            </Link>
          </div>

          {/* Mobile hamburger */}
          <button
            className="md:hidden flex flex-col gap-[5px] p-2 cursor-pointer"
            onClick={() => setMenuOpen(!menuOpen)}
            aria-label="Toggle menu"
          >
            <span className={`block w-5 h-0.5 bg-text transition-all duration-300 ${menuOpen ? 'rotate-45 translate-y-[7px]' : ''}`} />
            <span className={`block w-5 h-0.5 bg-text transition-all duration-300 ${menuOpen ? 'opacity-0' : ''}`} />
            <span className={`block w-5 h-0.5 bg-text transition-all duration-300 ${menuOpen ? '-rotate-45 -translate-y-[7px]' : ''}`} />
          </button>
        </div>
      </header>

      {/* Mobile full-screen overlay menu */}
      <div
        className={`fixed inset-0 z-40 bg-bg/98 backdrop-blur-2xl flex flex-col items-center justify-center transition-all duration-400 md:hidden ${
          menuOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
        }`}
      >
        <nav className="flex flex-col items-center gap-8">
          {navLinks.map((l, i) => (
            <Link
              key={l.href}
              href={l.href}
              onClick={() => setMenuOpen(false)}
              className="font-syne font-700 text-3xl text-text hover:text-accent transition-colors duration-200"
              style={{ transitionDelay: menuOpen ? `${i * 60}ms` : '0ms' }}
            >
              {l.label}
            </Link>
          ))}
          <div className="flex gap-4 mt-4">
            <Link
              href="/login"
              onClick={() => setMenuOpen(false)}
              className="font-sans text-sm text-muted border border-border px-5 py-2.5 rounded-full"
            >
              Sign in
            </Link>
            <Link
              href="/products"
              onClick={() => setMenuOpen(false)}
              className="font-sans text-sm font-500 bg-accent text-bg px-5 py-2.5 rounded-full"
            >
              Order now →
            </Link>
          </div>
        </nav>
      </div>
    </>
  )
}
