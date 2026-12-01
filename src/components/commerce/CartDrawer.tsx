import { AnimatePresence, motion } from 'motion/react'
import { Minus, Plus, X } from 'lucide-react'
import { useEffect } from 'react'
import { FINISHES, formatPrice } from '@/data/products'
import { lockScroll, scrollToId } from '@/lib/scroll'
import { useStore } from '@/lib/store'
import { Mark } from '../ui/Logo'
import { Button } from '../ui/Magnetic'

export function CartDrawer() {
  const { cartOpen, setCartOpen, lines, setQty, remove, subtotal, count } = useStore()
  useEffect(() => lockScroll(cartOpen), [cartOpen])
  useEffect(() => {
    const fn = (e: KeyboardEvent) => e.key === 'Escape' && setCartOpen(false)
    window.addEventListener('keydown', fn)
    return () => window.removeEventListener('keydown', fn)
  }, [setCartOpen])

  return (
    <AnimatePresence>
      {cartOpen && (
        <div className="fixed inset-0 z-[70]">
          <motion.div className="absolute inset-0 bg-charcoal/30 backdrop-blur-[3px]" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setCartOpen(false)} />
          <motion.aside
            role="dialog"
            aria-label="Shopping bag"
            className="absolute top-0 right-0 flex h-full w-full max-w-[460px] flex-col bg-ivory"
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ duration: 0.75, ease: [0.76, 0, 0.24, 1] }}
            data-lenis-prevent
          >
            <div className="flex items-center justify-between border-b border-charcoal/10 px-6 py-6 md:px-8">
              <p className="font-display text-xl font-light">
                Your bag <span className="text-charcoal/40">({count})</span>
              </p>
              <button aria-label="Close bag" onClick={() => setCartOpen(false)} className="flex h-10 w-10 items-center justify-center rounded-full transition-colors hover:bg-charcoal/5">
                <X className="h-5 w-5" strokeWidth={1.3} />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto px-6 md:px-8">
              {lines.length === 0 ? (
                <motion.div className="flex h-full flex-col items-center justify-center text-center" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
                  <Mark className="w-16 opacity-80" />
                  <p className="mt-6 font-display text-2xl font-light">Your nest is empty.</p>
                  <p className="mt-3 max-w-[26ch] text-[14px] text-charcoal/60">Find the first home your little one will grow into.</p>
                  <div className="mt-8">
                    <Button
                      onClick={() => {
                        setCartOpen(false)
                        window.setTimeout(() => scrollToId('collection'), 400)
                      }}
                    >
                      Shop cots
                    </Button>
                  </div>
                </motion.div>
              ) : (
                <ul>
                  <AnimatePresence initial={false}>
                    {lines.map((l, i) => (
                      <motion.li
                        key={l.key}
                        layout
                        initial={{ opacity: 0, x: 40 }}
                        animate={{ opacity: 1, x: 0, transition: { delay: 0.25 + i * 0.06, duration: 0.6, ease: [0.22, 1, 0.36, 1] } }}
                        exit={{ opacity: 0, height: 0, transition: { duration: 0.4 } }}
                        className="flex gap-5 border-b border-charcoal/10 py-6"
                      >
                        <div className="h-28 w-24 shrink-0 overflow-hidden" style={{ background: l.product.tone }}>
                          <img src={l.product.images[0]} alt="" className="h-full w-full object-cover" />
                        </div>
                        <div className="flex flex-1 flex-col">
                          <div className="flex justify-between gap-4">
                            <div>
                              <p className="font-display text-lg leading-tight font-light">{l.product.name}</p>
                              <p className="mt-1 text-[12px] text-charcoal/55">{FINISHES[l.finishId]?.name}</p>
                            </div>
                            <p className="font-display">{formatPrice(l.product.price * l.qty)}</p>
                          </div>
                          <div className="mt-auto flex items-center justify-between">
                            <div className="flex items-center rounded-full ring-1 ring-charcoal/15">
                              <button aria-label="Decrease quantity" onClick={() => setQty(l.key, l.qty - 1)} className="flex h-9 w-9 items-center justify-center">
                                <Minus className="h-3.5 w-3.5" strokeWidth={1.5} />
                              </button>
                              <AnimatePresence mode="popLayout" initial={false}>
                                <motion.span key={l.qty} initial={{ y: -12, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 12, opacity: 0 }} className="w-6 text-center text-[13px]">
                                  {l.qty}
                                </motion.span>
                              </AnimatePresence>
                              <button aria-label="Increase quantity" onClick={() => setQty(l.key, l.qty + 1)} className="flex h-9 w-9 items-center justify-center">
                                <Plus className="h-3.5 w-3.5" strokeWidth={1.5} />
                              </button>
                            </div>
                            <button onClick={() => remove(l.key)} className="text-[12px] text-charcoal/55 underline-offset-4 hover:text-charcoal hover:underline">
                              Remove
                            </button>
                          </div>
                        </div>
                      </motion.li>
                    ))}
                  </AnimatePresence>
                </ul>
              )}
            </div>
            {lines.length > 0 && (
              <div className="border-t border-charcoal/10 bg-sand/30 px-6 py-6 md:px-8">
                <div className="flex items-baseline justify-between">
                  <p className="text-[13px] text-charcoal/70">Subtotal</p>
                  <p className="font-display text-2xl font-light">{formatPrice(subtotal)}</p>
                </div>
                <p className="mt-1 text-[12px] text-charcoal/50">Delivery calculated at checkout. Demonstration prices.</p>
                <button disabled className="mt-5 w-full cursor-not-allowed rounded-full bg-charcoal/85 py-4 text-[11px] font-medium tracking-[0.24em] text-ivory uppercase">
                  Checkout unavailable in prototype
                </button>
                <p className="mt-3 text-center text-[11px] text-charcoal/45">No payment system is connected to this demo.</p>
              </div>
            )}
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  )
}
