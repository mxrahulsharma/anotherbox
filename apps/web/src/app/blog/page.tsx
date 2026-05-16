import { PageShell } from '@/components/ui/PageShell'
import type { Metadata } from 'next'

export const metadata: Metadata = { title: 'Blog — AnotherBox' }

const posts = [
  {
    slug: 'why-10-minutes',
    date: '12 May 2025',
    title: 'Why 10 minutes? The story behind our delivery promise.',
    excerpt: "We didn't pick 10 minutes arbitrarily. Here's the math, the logistics, and the obsession that made it our north star.",
    tag: 'Story',
  },
  {
    slug: 'udhampur-farms',
    date: '5 May 2025',
    title: 'Meeting the farmers behind your morning vegetables.',
    excerpt: 'A morning ride to the farms that supply AnotherBox. Real faces, real produce, real Udhampur.',
    tag: 'Behind the scenes',
  },
  {
    slug: 'dark-store-explained',
    date: '28 Apr 2025',
    title: 'What is a dark store? How we serve 70% of Udhampur from two locations.',
    excerpt: 'No shoppers. No walk-ins. Just speed. How our dark-store model changes the math on grocery delivery.',
    tag: 'Explainer',
  },
]

export default function BlogPage() {
  return (
    <PageShell>
      <div className="max-w-4xl mx-auto px-5 md:px-10 py-24">
        <span className="font-sans text-[13px] text-accent tracking-widest uppercase">Our blog</span>
        <h1 className="font-syne font-800 text-5xl text-text mt-3 mb-12 leading-tight">
          Stories from<br /><span className="text-accent">Udhampur.</span>
        </h1>

        <div className="space-y-4">
          {posts.map((post) => (
            <article key={post.slug} className="card-surface p-6 hover:border-accent/20 transition-colors duration-300 group cursor-pointer">
              <div className="flex items-center gap-3 mb-3">
                <span className="font-sans text-[11px] text-accent bg-accent/10 border border-accent/15 px-2.5 py-0.5 rounded-full">
                  {post.tag}
                </span>
                <span className="font-sans text-muted text-[12px]">{post.date}</span>
              </div>
              <h2 className="font-syne font-700 text-text text-xl mb-2 group-hover:text-accent transition-colors">
                {post.title}
              </h2>
              <p className="font-sans text-muted text-[14px] leading-relaxed">{post.excerpt}</p>
            </article>
          ))}
        </div>
      </div>
    </PageShell>
  )
}
