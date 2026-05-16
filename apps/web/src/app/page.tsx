import { Ticker } from '@/components/sections/Ticker'
import { Navbar } from '@/components/sections/Navbar'
import { Hero } from '@/components/sections/Hero'
import { Stats } from '@/components/sections/Stats'
import { HowItWorks } from '@/components/sections/HowItWorks'
import { Coverage } from '@/components/sections/Coverage'
import { Categories } from '@/components/sections/Categories'
import { AppPreview } from '@/components/sections/AppPreview'
import { DownloadCTA } from '@/components/sections/DownloadCTA'
import { RiderCTA } from '@/components/sections/RiderCTA'
import { Footer } from '@/components/sections/Footer'

export default function HomePage() {
  return (
    <main>
      <Ticker />
      <Navbar />
      <Hero />
      <Stats />
      <HowItWorks />
      <Coverage />
      <Categories />
      <AppPreview />
      <DownloadCTA />
      <RiderCTA />
      <Footer />
    </main>
  )
}
