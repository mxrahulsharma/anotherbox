import { Ticker } from '@/components/sections/Ticker'
import { Navbar } from '@/components/sections/Navbar'
import { Footer } from '@/components/sections/Footer'

interface PageShellProps {
  children: React.ReactNode
}

export function PageShell({ children }: PageShellProps) {
  return (
    <>
      <Ticker />
      <Navbar />
      <main className="pt-20 min-h-[80vh]">{children}</main>
      <Footer />
    </>
  )
}
