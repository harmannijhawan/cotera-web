import { AnimatePresence, motion } from 'motion/react'
import { Menu, Search, ShoppingBag, X } from 'lucide-react'
import { useEffect, useState } from 'react'
import { useStore } from '@/lib/store'
import { scrollToId, lockScroll } from '@/lib/scroll'
import { Logo } from './ui/Logo'

const LINKS = [
  { label: 'Shop Cots', id: 'collection' },
  { label: 'Our Story', id: 'story' },
  { label: 'Design Philosophy', id: 'philosophy' },
]

export function Nav() {
  const { count, setCartOpen, setSearchOpen } = useStore()
  const [scrolled, setScrolled] = useState(false)
  const [hidden, setHidden] = useState(false)
  const [open, setOpen] = useState(false)

  useEffect(() => {
    let last = 0
    const fn = () => {
      const y = window.scrollY
      setScrolled(y > 40)
      setHidden(y > 400 && y > last + 2)
      if (y < last - 2) setHidden(false)
      last = y
    }
    window.addEventListener('scroll', fn, { passive: true })
    return () => window.removeEventListener('scroll', fn)
  }, [])

  useEffect(() => lockScroll(open), [open])

  const go = (id: string) => {
    setOpen(false)
    window.setTimeout(() => scrollToId(id), open ? 350 : 0)
  }

  return (
    <>
      <motion.header
        className="fixed inset-x-0 top-0 z-50"
        animate={{ y: hidden && !open ? '-110%' : '0%' }}
        transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
      >
        <div
          className={`mx-auto flex items-center justify-between px-5 transition-all duration-700 md:px-10 ${
            scrolled ? 'mt-3 max-w-[1400px] py-2.5 md:mt-4' : 'mt-0 max-w-none py-5 md:py-7'
          }`}
        >
          <div
            className={`flex w-full items-center justify-between rounded-full transition-all duration-700 ${
              scrolled ? 'bg-ivory/80 px-4 py-2 shadow-[0_10px_40px_-20px_rgba(46,46,46,0.35)] ring-1 ring-charcoal/5 backdrop-blur-xl md:px-6' : 'px-0 py-0'
            }`}
          >
            <button onClick={() => scrollToId('top')} aria-label="COTERA home" className="shrink-0">
              <Logo className="w-[128px] md:w-[150px]" />
            </button>
            <nav className="hidden items-center gap-10 lg:flex">
              {LINKS.map((l) => (
                <button key={l.id} onClick={() => go(l.id)} className="group relative py-1 text-[13px] tracking-wide text-charcoal/85 transition-colors hover:text-charcoal">
                  {l.label}
                  <span className="absolute -bottom-0.5 left-0 h-px w-full origin-right scale-x-0 bg-olive transition-transform duration-500 group-hover:origin-left group-hover:scale-x-100" />
                </button>
              ))}
            </nav>
            <div className="flex items-center gap-1 md:gap-2">
              <IconBtn label="Search" onClick={() => setSearchOpen(true)}>
                <Search className="h-[18px] w-[18px]" strokeWidth={1.4} />
              </IconBtn>
              <IconBtn label={`Shopping bag, ${count} items`} onClick={() => setCartOpen(true)}>
                <ShoppingBag className="h-[18px] w-[18px]" strokeWidth={1.4} />
                <AnimatePresence>
                  {count > 0 && (
                    <motion.span
                      key={count}
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      exit={{ scale: 0 }}
                      className="absolute -top-0.5 -right-0.5 flex h-[17px] min-w-[17px] items-center justify-center rounded-full bg-terracotta px-1 text-[10px] font-medium text-ivory"
                    >
                      {count}
                    </motion.span>
                  )}
                </AnimatePresence>
              </IconBtn>
              <IconBtn label="Menu" onClick={() => setOpen((v) => !v)} className="lg:hidden">
                {open ? <X className="h-5 w-5" strokeWidth={1.4} /> : <Menu className="h-5 w-5" strokeWidth={1.4} />}
              </IconBtn>
            </div>
          </div>
        </div>
      </motion.header>

      <AnimatePresence>
        {open && (
          <motion.div
            className="fixed inset-0 z-40 flex flex-col justify-between bg-ivory px-6 pt-28 pb-10 lg:hidden"
            initial={{ clipPath: 'circle(0% at 92% 6%)' }}
            animate={{ clipPath: 'circle(150% at 92% 6%)' }}
            exit={{ clipPath: 'circle(0% at 92% 6%)' }}
            transition={{ duration: 0.8, ease: [0.76, 0, 0.24, 1] }}
          >
            <nav className="flex flex-col gap-2">
              {[...LINKS, { label: 'The Collection', id: 'collection' }, { label: 'Cotera Circle', id: 'circle' }].map((l, i) => (
                <motion.button
                  key={l.label}
                  onClick={() => go(l.id)}
                  initial={{ y: 40, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ delay: 0.2 + i * 0.06, duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
                  className="flex items-baseline justify-between border-b border-charcoal/10 py-4 text-left font-display text-4xl font-light tracking-tight"
                >
                  {l.label}
                  <span className="text-xs text-olive">0{i + 1}</span>
                </motion.button>
              ))}
            </nav>
            <p className="eyebrow text-olive">A safer tomorrow, from day one.</p>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}

function IconBtn({ children, label, onClick, className = '' }: { children: React.ReactNode; label: string; onClick: () => void; className?: string }) {
  return (
    <button
      aria-label={label}
      onClick={onClick}
      className={`relative flex h-10 w-10 items-center justify-center rounded-full text-charcoal transition-colors duration-300 hover:bg-charcoal/5 ${className}`}
    >
      {children}
    </button>
  )
}
