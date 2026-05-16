import type { Metadata } from 'next'
import { Syne, DM_Sans } from 'next/font/google'
import '@/styles/globals.css'

const syne = Syne({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700', '800'],
  variable: '--font-syne',
  display: 'swap',
})

const dmSans = DM_Sans({
  subsets: ['latin'],
  weight: ['300', '400', '500'],
  variable: '--font-dm-sans',
  display: 'swap',
})

export const metadata: Metadata = {
  title: 'AnotherBox — Fresh groceries in 10 minutes',
  description:
    'Hyperlocal grocery delivery in Udhampur, J&K. 500+ fresh products, 2 dark stores, 70% city coverage. Download the app and get groceries in under 10 minutes.',
  keywords: ['grocery delivery', 'Udhampur', 'fresh vegetables', '10 minute delivery', 'J&K'],
  openGraph: {
    title: 'AnotherBox — Fresh groceries in 10 minutes',
    description: 'Hyperlocal grocery delivery in Udhampur, J&K.',
    url: 'https://anotherbox.in',
    siteName: 'AnotherBox',
    locale: 'en_IN',
    type: 'website',
  },
  metadataBase: new URL('https://anotherbox.in'),
  robots: { index: true, follow: true },
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${syne.variable} ${dmSans.variable}`}>
      <head>
        {/* Prevent white flash before CSS loads */}
        <style>{`html,body{background:#07090a;color:#eae6da}`}</style>
      </head>
      <body className="font-sans bg-bg text-text antialiased">
        {children}
      </body>
    </html>
  )
}
