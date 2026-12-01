import { AnimatePresence, motion } from 'motion/react'
import { Plus } from 'lucide-react'
import { useLayoutEffect, useRef, useState } from 'react'
import { PRODUCTS, formatPrice, type Product } from '@/data/products'
import { gsap, ScrollTrigger } from '@/lib/scroll'
import { useStore } from '@/lib/store'
import { RevealLines } from '../ui/Reveal'

const FILTERS = [
  { id: 'all', label: 'All' },
  { id: 'cots', label: 'Cots' },
  { id: 'convertible', label: 'Convertible' },
  { id: 'textiles', label: 'Textiles' },
] as const

const LAYOUT = ['md:col-span-7 aspect-[4/5]', 'md:col-span-5 md:mt-40 aspect-[4/5]', 'md:col-span-5 aspect-[4/5]', 'md:col-span-6 md:col-start-7 md:-mt-24 aspect-[4/5]']

export function Collection() {
  const root = useRef<HTMLElement>(null)
  const [filter, setFilter] = useState<(typeof FILTERS)[number]['id']>('all')
  const list = PRODUCTS.filter((p) => filter === 'all' || p.category === filter)

  useLayoutEffect(() => {
    const id = window.setTimeout(() => ScrollTrigger.refresh(), 700)
    return () => window.clearTimeout(id)
  }, [filter])

  return (
    <section ref={root} id="collection" className="relative bg-ivory px-6 pt-20 pb-32 md:px-[7vw] md:pt-28 md:pb-48">
      <div className="mb-14 flex flex-col gap-10 md:mb-24 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="eyebrow mb-6 text-olive">05 — The Collection</p>
          <div className="relative inline-block">
            <RevealLines className="display text-[clamp(2.75rem,7vw,7rem)]" lines={['First homes,', 'made to last.']} />
            <span className="absolute -top-1 right-[8%] h-px w-px" data-bird="perch" data-face="left" />
          </div>
        </div>
        <div className="flex flex-wrap gap-2" role="tablist" aria-label="Filter collection">
          {FILTERS.map((f) => (
            <button
              key={f.id}
              role="tab"
              aria-selected={filter === f.id}
              onClick={() => setFilter(f.id)}
              className={`relative rounded-full px-5 py-2.5 text-[12px] tracking-wide transition-colors duration-500 ${filter === f.id ? 'text-ivory' : 'text-charcoal/70 hover:text-charcoal'}`}
            >
              {filter === f.id && <motion.span layoutId="filter-pill" className="absolute inset-0 -z-0 rounded-full bg-charcoal" transition={{ type: 'spring', stiffness: 300, damping: 30 }} />}
              <span className="relative">{f.label}</span>
            </button>
          ))}
        </div>
      </div>

      <motion.div layout className="grid gap-x-10 gap-y-16 md:grid-cols-12 md:gap-y-28">
        <AnimatePresence mode="popLayout">
          {list.map((p, i) => (
            <ProductCard key={p.id} product={p} className={filter === 'all' ? LAYOUT[i] : i % 2 ? 'md:col-span-6 aspect-[4/5]' : 'md:col-span-6 aspect-[4/5]'} index={i} />
          ))}
        </AnimatePresence>
      </motion.div>
      <p className="mt-20 text-center text-[11px] tracking-wide text-charcoal/45">Product names, imagery and prices shown are demonstration content.</p>
    </section>
  )
}

function ProductCard({ product, className, index }: { product: Product; className: string; index: number }) {
  const { add, openProduct } = useStore()
  const ref = useRef<HTMLDivElement>(null)
  const img = useRef<HTMLDivElement>(null)
  const [finish, setFinish] = useState(product.finishes[0].id)
  const [aspect, ...grid] = className.split(' ').reverse()

  useLayoutEffect(() => {
    const ctx = gsap.context(() => {
      gsap.fromTo(img.current, { clipPath: 'inset(100% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.6, ease: 'expo.inOut', scrollTrigger: { trigger: ref.current, start: 'top 85%' } })
      gsap.fromTo(img.current!.querySelector('[data-par]'), { yPercent: -8 }, { yPercent: 8, ease: 'none', scrollTrigger: { trigger: ref.current, start: 'top bottom', end: 'bottom top', scrub: true } })
    }, ref)
    return () => ctx.revert()
  }, [])

  return (
    <motion.article
      ref={ref}
      layout
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, scale: 0.96 }}
      transition={{ duration: 0.6 }}
      className={`group ${grid.join(' ')}`}
    >
      <div ref={img} className={`relative cursor-pointer overflow-hidden ${aspect}`} style={{ background: product.tone }} onClick={() => openProduct(product.id)}>
        <div data-par className="absolute -inset-y-[10%] inset-x-0">
          <img src={product.images[0]} alt={product.name} loading="lazy" className="absolute inset-0 h-full w-full object-cover transition-all duration-[1400ms] ease-[cubic-bezier(.22,1,.36,1)] group-hover:scale-[1.06] group-hover:opacity-0" />
          <img src={product.images[1]} alt="" loading="lazy" className="absolute inset-0 h-full w-full scale-110 object-cover opacity-0 transition-all duration-[1400ms] ease-[cubic-bezier(.22,1,.36,1)] group-hover:scale-100 group-hover:opacity-100" />
        </div>
        <span className="absolute top-5 left-5 font-display text-sm text-charcoal/60 transition-colors duration-700 group-hover:text-ivory">0{index + 1}</span>
        <div className="absolute inset-x-4 bottom-4 flex translate-y-0 gap-2 transition-all duration-700 ease-[cubic-bezier(.22,1,.36,1)] md:translate-y-[130%] md:opacity-0 md:group-hover:translate-y-0 md:group-hover:opacity-100">
          <button
            onClick={(e) => {
              e.stopPropagation()
              openProduct(product.id)
            }}
            className="flex-1 rounded-full bg-ivory/90 py-3.5 text-[11px] font-medium tracking-[0.2em] uppercase backdrop-blur transition-colors hover:bg-ivory"
          >
            View product
          </button>
          <button
            onClick={(e) => {
              e.stopPropagation()
              add(product, finish)
            }}
            className="flex items-center gap-2 rounded-full bg-charcoal px-5 py-3.5 text-[11px] font-medium tracking-[0.2em] text-ivory uppercase transition-colors hover:bg-olive"
          >
            <Plus className="h-3.5 w-3.5" strokeWidth={1.6} /> Add to bag
          </button>
        </div>
      </div>
      <div className="mt-6 flex items-start justify-between gap-6">
        <div>
          <p className="eyebrow mb-2 text-olive">{product.line}</p>
          <h3 className="cursor-pointer font-display text-2xl font-light tracking-tight md:text-[1.75rem]" onClick={() => openProduct(product.id)}>
            {product.name}
          </h3>
          <div className="mt-4 flex gap-2">
            {product.finishes.map((f) => (
              <button
                key={f.id}
                aria-label={f.name}
                title={f.name}
                onClick={() => setFinish(f.id)}
                className={`h-4 w-4 rounded-full ring-1 ring-offset-2 ring-offset-ivory transition ${finish === f.id ? 'ring-charcoal' : 'ring-charcoal/10'}`}
                style={{ background: f.swatch }}
              />
            ))}
          </div>
        </div>
        <div className="text-right">
          <p className="font-display text-lg">{formatPrice(product.price)}</p>
          <p className="text-[10px] tracking-wide text-charcoal/45 uppercase">Demo price</p>
        </div>
      </div>
    </motion.article>
  )
}
