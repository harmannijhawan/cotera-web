import { useState } from 'react'
import { scrollToId } from '@/lib/scroll'
import { Logo, Mark } from './ui/Logo'
import { Button } from './ui/Magnetic'

const COLS = [
  { h: 'Shop', l: [['The Collection', 'collection'], ['The Nest Cot', 'showcase'], ['Textiles', 'collection']] },
  { h: 'Cotera', l: [['Our Story', 'story'], ['Design Philosophy', 'philosophy'], ['Cotera Circle', 'circle']] },
  { h: 'Help', l: [['FAQs', ''], ['Shipping & delivery', ''], ['Returns', ''], ['Contact', '']] },
]

export function Footer() {
  const [sent, setSent] = useState(false)
  return (
    <footer className="relative overflow-hidden bg-sand/60 px-6 pt-24 pb-10 md:px-[7vw] md:pt-32">
      <div className="grid gap-16 md:grid-cols-12">
        <div className="md:col-span-5">
          <Logo className="w-48" />
          <p className="mt-8 max-w-sm text-[15px] leading-relaxed text-charcoal/70">Letters from the nest: new pieces, quiet stories and the occasional guide to the first year.</p>
          <form
            className="mt-8 flex max-w-md items-center gap-3 border-b border-charcoal/25 pb-2"
            onSubmit={(e) => {
              e.preventDefault()
              setSent(true)
            }}
          >
            <input required type="email" placeholder="Your email address" aria-label="Email address" className="flex-1 bg-transparent py-3 text-[15px] outline-none placeholder:text-charcoal/40" />
            <Button type="submit" variant="line" arrow>
              Join
            </Button>
          </form>
          <p className="mt-3 h-4 text-[12px] text-olive">{sent ? 'Thank you. This is a prototype, so no email has been stored.' : ''}</p>
        </div>
        <div className="grid grid-cols-2 gap-10 sm:grid-cols-3 md:col-span-6 md:col-start-7">
          {COLS.map((c) => (
            <div key={c.h}>
              <p className="eyebrow mb-6 text-olive">{c.h}</p>
              <ul className="space-y-3">
                {c.l.map(([label, id]) => (
                  <li key={label}>
                    <button onClick={() => id && scrollToId(id)} className="text-[14px] text-charcoal/75 transition-colors hover:text-charcoal">
                      {label}
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
      <div className="relative mt-24 flex items-end justify-between md:mt-32">
        <p className="font-display text-[22vw] leading-[0.75] font-extralight tracking-[0.08em] text-charcoal/[0.06] select-none md:text-[16vw]">COTERA</p>
        <Mark className="absolute right-0 bottom-[14%] w-14 opacity-80 md:w-20" />
      </div>
      <div className="mt-8 flex flex-col gap-4 border-t border-charcoal/10 pt-6 text-[11px] tracking-wide text-charcoal/50 md:flex-row md:justify-between">
        <p>© {new Date().getFullYear()} COTERA. A safer tomorrow, from day one.</p>
        <p>Prototype experience. Products, prices and checkout are for demonstration only.</p>
      </div>
    </footer>
  )
}
