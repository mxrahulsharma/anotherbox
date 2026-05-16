import type { Metadata } from 'next'
import { Syne, DM_Sans } from 'next/font/google'
import '../styles/globals.css'

const syne   = Syne({ subsets: ['latin'], weight: ['400','600','700','800'], variable: '--font-syne' })
const dmSans = DM_Sans({ subsets: ['latin'], weight: ['300','400','500'], variable: '--font-dm-sans' })

export const metadata: Metadata = {
  title: 'AnotherBox Supplier Portal',
  description: 'Supplier dashboard for AnotherBox',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${syne.variable} ${dmSans.variable}`}>
      <head>
        <style>{`html{background:#07090a}`}</style>
      </head>
      <body>{children}</body>
    </html>
  )
}
