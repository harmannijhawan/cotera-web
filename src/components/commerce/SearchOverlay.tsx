import { AnimatePresence, motion } from 'motion/react'
import { Search, X } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { PRODUCTS, formatPrice } from '@/data/products'
import { lockScroll } from '@/lib/scroll'
import { useStore } from '@/lib/store'

const SUGGEST = ['Oak', 'Convertible', 'Walnut', 'Knit']

export function SearchOverlay() {
  const { searchOpen, setSearchOpen, openProduct } = useStore()
  const [q, setQ] = useState('')
  const input = useRef<HTMLInputElement>(null)
  useEffect(() => {
    lockScroll(searchOpen)
    if (searchOpen) window.setTimeout(() => input.current?.focus(), 500)
    else setQ('')
  }, [searchOpen])
  useEffect(() => {
    const fn = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSearchOpen(false)
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault()
        setSearchOpen(true)
      }
    }
    window.addEventListener('keydown', fn)
    return () => window.removeEventListener('keydown', fn)
  }, [setSearchOpen])

  const term = q.trim().toLowerCase()
  const results = PRODUCTS.filter((p) => !term || [p.name, p.line, p.category, p.summary, ...p.finishes.map((f) => f.name)].join(' ').toLowerCase().includes(term))

  return (
    <AnimatePresence>
      {searchOpen && (
        <motion.div
          className="fixed inset-0 z-[75] overflow-y-auto bg-ivory"
          data-lenis-prevent
          initial={{ clipPath: 'inset(0 0 100% 0)' }}
          animate={{ clipPath: 'inset(0 0 0% 0)' }}
          exit={{ clipPath: 'inset(0 0 100% 0)' }}
          transition={{ duration: 0.8, ease: [0.76, 0, 0.24, 1] }}
        >
          <div className="mx-auto max-w-6xl px-6 pt-8 pb-20 md:px-10 md:pt-12">
            <div className="flex justify-end">
              <button aria-label="Close search" onClick={() => setSearchOpen(false)} className="flex h-11 w-11 items-center justify-center rounded-full hover:bg-charcoal/5">
                <X className="h-5 w-5" strokeWidth={1.3} />
              </button>
            </div>
            <motion.label initial={{ y: 30, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.35, duration: 0.8, ease: [0.22, 1, 0.36, 1] }} className="mt-10 flex items-center gap-4 border-b border-charcoal/20 pb-4 md:mt-16">
              <Search className="h-6 w-6 shrink-0 text-olive md:h-8 md:w-8" strokeWidth={1.2} />
              <input ref={input} value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search cots, finishes, textiles" className="w-full bg-transparent font-display text-3xl font-light tracking-tight outline-none placeholder:text-charcoal/30 md:text-6xl" />
            </motion.label>
            <div className="mt-6 flex flex-wrap gap-2">
              {SUGGEST.map((s) => (
                <button key={s} onClick={() => setQ(s)} className="rounded-full px-4 py-2 text-[12px] ring-1 ring-charcoal/15 transition hover:bg-charcoal hover:text-ivory">
                  {s}
                </button>
              ))}
            </div>
            <p className="eyebrow mt-14 mb-6 text-charcoal/50">{results.length ? `${results.length} result${results.length > 1 ? 's' : ''}` : 'Nothing found, try “oak” or “walnut”'}</p>
            <div className="grid grid-cols-2 gap-5 md:grid-cols-4">
              <AnimatePresence mode="popLayout">
                {results.map((p, i) => (
                  <motion.button
                    layout
                    key={p.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0, transition: { delay: 0.4 + i * 0.05 } }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    onClick={() => {
                      setSearchOpen(false)
                      window.setTimeout(() => openProduct(p.id), 350)
                    }}
                    className="group text-left"
                  >
                    <div className="aspect-[4/5] overflow-hidden" style={{ background: p.tone }}>
                      <img src={p.images[0]} alt="" className="h-full w-full object-cover transition-transform duration-1000 group-hover:scale-105" />
                    </div>
                    <p className="mt-3 font-display text-lg font-light">{p.name}</p>
                    <p className="text-[12px] text-charcoal/55">{formatPrice(p.price)} · demo</p>
                  </motion.button>
                ))}
              </AnimatePresence>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
