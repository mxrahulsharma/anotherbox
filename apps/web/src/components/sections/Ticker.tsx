'use client'

const items = [
  'Fresh in 10 minutes',
  '500+ products',
  "Udhampur's own",
  'Free delivery on first 3 orders',
  '2 dark stores',
  '70% city coverage',
  'Order now on anotherbox.in',
  'Farm to door',
  'Fresh every morning',
  'Live in Udhampur, J&K',
]

export function Ticker() {
  // Duplicate for seamless loop
  const allItems = [...items, ...items]

  return (
    <div className="w-full overflow-hidden bg-accent py-2.5 select-none">
      <div
        className="flex whitespace-nowrap"
        style={{ animation: 'ticker 32s linear infinite' }}
      >
        {allItems.map((item, i) => (
          <span key={i} className="flex items-center font-syne font-700 text-bg text-[13px] tracking-wide">
            <span className="px-6">{item}</span>
            <span className="opacity-50 text-bg">·</span>
          </span>
        ))}
      </div>
    </div>
  )
}
