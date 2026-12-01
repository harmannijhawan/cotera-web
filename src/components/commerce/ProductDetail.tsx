import { AnimatePresence, motion } from 'motion/react'
import { Minus, Plus, X } from 'lucide-react'
import { useEffect, useState } from 'react'
import { formatPrice, type Product } from '@/data/products'
import { lockScroll } from '@/lib/scroll'
import { useStore } from '@/lib/store'
import { Button } from '../ui/Magnetic'

const INFO = [
  { h: 'Overview', b: (p: Product) => p.summary },
  { h: 'Materials & care', b: () => 'Material specifications and care guidance will be provided with the final product information. Placeholder content.' },
  { h: 'Dimensions', b: () => 'Cot measurements will be confirmed before launch. Placeholder content.' },
  { h: 'Safety information', b: () => 'Safety documentation and any certifications will be published here once verified. No certifications are claimed in this prototype.' },
  { h: 'Delivery & returns', b: () => 'Shipping, delivery and return policies to be confirmed. Eligible cots may qualify for the Cotera Circle buy-back.' },
]

export function ProductDetail() {
  const { activeProduct: p, openProduct } = useStore()
  useEffect(() => lockScroll(!!p), [p])
  return <AnimatePresence>{p && <Sheet key={p.id} p={p} onClose={() => openProduct(null)} />}</AnimatePresence>
}

function Sheet({ p, onClose }: { p: Product; onClose: () => void }) {
  const { add } = useStore()
  const [img, setImg] = useState(0)
  const [finish, setFinish] = useState(p.finishes[0].id)
  const [qty, setQty] = useState(1)
  const [open, setOpen] = useState(0)
  useEffect(() => {
    const fn = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', fn)
    return () => window.removeEventListener('keydown', fn)
  }, [onClose])

  return (
    <motion.div className="fixed inset-0 z-[65]" initial="h" animate="s" exit="h">
      <motion.div className="absolute inset-0 bg-charcoal/35 backdrop-blur-[3px]" variants={{ h: { opacity: 0 }, s: { opacity: 1 } }} onClick={onClose} />
      <motion.div
        role="dialog"
        aria-label={p.name}
        data-lenis-prevent
        className="absolute inset-x-0 bottom-0 grid h-[94svh] overflow-y-auto bg-ivory md:inset-6 md:h-auto md:grid-cols-[1.25fr_1fr] md:overflow-hidden"
        variants={{ h: { y: '100%' }, s: { y: 0 } }}
        transition={{ duration: 0.85, ease: [0.76, 0, 0.24, 1] }}
      >
        <div className="relative min-h-[52svh] overflow-hidden md:min-h-0" style={{ background: p.tone }}>
          <AnimatePresence initial={false}>
            <motion.img
              key={img}
              src={p.images[img]}
              alt={`${p.name}, image ${img + 1}`}
              className="absolute inset-0 h-full w-full object-cover"
              initial={{ clipPath: 'inset(0% 0% 0% 100%)', scale: 1.1 }}
              animate={{ clipPath: 'inset(0% 0% 0% 0%)', scale: 1 }}
              transition={{ duration: 1, ease: [0.76, 0, 0.24, 1] }}
            />
          </AnimatePresence>
          <div className="absolute bottom-5 left-5 flex gap-2">
            {p.images.map((src, i) => (
              <button key={i} aria-label={`Show image ${i + 1}`} onClick={() => setImg(i)} className={`h-16 w-14 overflow-hidden ring-1 transition-all duration-500 md:h-20 md:w-16 ${img === i ? 'ring-ivory ring-offset-2 ring-offset-transparent' : 'opacity-70 ring-transparent hover:opacity-100'}`}>
                <img src={src} alt="" className="h-full w-full object-cover" />
              </button>
            ))}
          </div>
          <p className="absolute top-5 left-5 font-display text-sm text-charcoal/60">
            0{img + 1} / 0{p.images.length}
          </p>
        </div>

        <div className="relative flex flex-col px-6 py-10 md:overflow-y-auto md:px-12 md:py-14">
          <button aria-label="Close" onClick={onClose} className="absolute top-4 right-4 flex h-11 w-11 items-center justify-center rounded-full bg-ivory transition-colors hover:bg-charcoal/5 max-md:fixed max-md:top-[8svh] max-md:shadow">
            <X className="h-5 w-5" strokeWidth={1.3} />
          </button>
          <motion.div variants={{ h: { opacity: 0, y: 30 }, s: { opacity: 1, y: 0, transition: { delay: 0.45, duration: 0.8 } } }}>
            <p className="eyebrow text-olive">{p.line}</p>
            <h2 className="mt-4 font-display text-[clamp(2.25rem,4vw,3.5rem)] leading-none font-light tracking-tight">{p.name}</h2>
            <p className="mt-4 font-display text-xl">
              {formatPrice(p.price)} <span className="ml-2 align-middle text-[10px] tracking-wide text-charcoal/45 uppercase">Demo price</span>
            </p>
            <p className="mt-6 max-w-md text-[15px] leading-relaxed text-charcoal/70">{p.summary}</p>

            <div className="mt-9">
              <p className="eyebrow mb-4 text-charcoal/60">
                Finish: <span className="text-charcoal">{p.finishes.find((f) => f.id === finish)?.name}</span>
              </p>
              <div className="flex gap-3">
                {p.finishes.map((f) => (
                  <button key={f.id} aria-label={f.name} onClick={() => setFinish(f.id)} className={`h-9 w-9 rounded-full ring-1 ring-offset-4 ring-offset-ivory transition ${finish === f.id ? 'ring-charcoal' : 'ring-charcoal/10 hover:ring-charcoal/30'}`} style={{ background: f.swatch }} />
                ))}
              </div>
            </div>

            <div className="mt-9 flex flex-wrap items-center gap-4">
              <div className="flex items-center rounded-full ring-1 ring-charcoal/20">
                <button aria-label="Decrease quantity" onClick={() => setQty((q) => Math.max(1, q - 1))} className="flex h-12 w-12 items-center justify-center">
                  <Minus className="h-4 w-4" strokeWidth={1.4} />
                </button>
                <span className="w-6 text-center">{qty}</span>
                <button aria-label="Increase quantity" onClick={() => setQty((q) => Math.min(9, q + 1))} className="flex h-12 w-12 items-center justify-center">
                  <Plus className="h-4 w-4" strokeWidth={1.4} />
                </button>
              </div>
              <Button
                onClick={() => {
                  add(p, finish, qty)
                  onClose()
                }}
              >
                Add to bag · {formatPrice(p.price * qty)}
              </Button>
            </div>

            <div className="mt-12 border-t border-charcoal/10">
              {INFO.map((s, i) => (
                <div key={s.h} className="border-b border-charcoal/10">
                  <button onClick={() => setOpen(open === i ? -1 : i)} className="flex w-full items-center justify-between py-5 text-left" aria-expanded={open === i}>
                    <span className="text-[14px] tracking-wide">{s.h}</span>
                    <span className="relative h-3 w-3">
                      <span className="absolute top-1/2 left-0 h-px w-3 bg-charcoal" />
                      <span className={`absolute top-0 left-1/2 h-3 w-px bg-charcoal transition-transform duration-500 ${open === i ? 'scale-y-0' : ''}`} />
                    </span>
                  </button>
                  <AnimatePresence initial={false}>
                    {open === i && (
                      <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }} className="overflow-hidden">
                        <p className="pb-6 text-[14px] leading-relaxed text-charcoal/65">{s.b(p)}</p>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              ))}
            </div>
          </motion.div>
        </div>
      </motion.div>
    </motion.div>
  )
}
