import { AnimatePresence, motion } from 'motion/react'
import { lazy, Suspense, useEffect, useState } from 'react'
import { Loader } from './components/Loader'
import { Nav } from './components/Nav'
import { Hero } from './components/Hero'
import { SceneBeginning } from './components/sections/SceneBeginning'
import { SceneNest } from './components/sections/SceneNest'
import { CotShowcase } from './components/sections/CotShowcase'
import { Philosophy } from './components/sections/Philosophy'
import { Collection } from './components/sections/Collection'
import { BrandStory } from './components/sections/BrandStory'
import { Finale } from './components/sections/Finale'
import { Footer } from './components/Footer'
import { CartDrawer } from './components/commerce/CartDrawer'
import { ProductDetail } from './components/commerce/ProductDetail'
import { SearchOverlay } from './components/commerce/SearchOverlay'
import { StoreProvider, useStore } from './lib/store'
import { hasWebGL, useIsMobile, usePrefersReducedMotion } from './lib/env'
import { initSmoothScroll, ScrollTrigger } from './lib/scroll'

const BirdStage = lazy(() => import('./components/bird/BirdStage'))

function Toast() {
  const { toast, cartOpen } = useStore()
  return (
    <AnimatePresence>
      {toast && !cartOpen && (
        <motion.div className="fixed bottom-6 left-1/2 z-[80] -translate-x-1/2 rounded-full bg-charcoal px-6 py-3 text-[13px] text-ivory" initial={{ y: 40, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 40, opacity: 0 }}>
          {toast}
        </motion.div>
      )}
    </AnimatePresence>
  )
}

export default function App() {
  const reduced = usePrefersReducedMotion()
  const mobile = useIsMobile()
  const [ready, setReady] = useState(false)
  const [webgl] = useState(() => hasWebGL())

  useEffect(() => initSmoothScroll(reduced), [reduced])
  useEffect(() => {
    if (!ready) return
    ;(window as unknown as { __coteraIntro?: boolean }).__coteraIntro = true
    window.dispatchEvent(new Event('cotera:intro'))
    const t = window.setTimeout(() => ScrollTrigger.refresh(), 300)
    window.addEventListener('load', () => ScrollTrigger.refresh())
    return () => window.clearTimeout(t)
  }, [ready])

  return (
    <StoreProvider>
      <Loader onDone={() => setReady(true)} />
      <Nav />
      <main>
        <Hero ready={ready} />
        <SceneBeginning />
        <SceneNest />
        <CotShowcase />
        <Philosophy />
        <Collection />
        <BrandStory />
        <Finale />
      </main>
      <Footer />
      {webgl && !reduced && (
        <Suspense fallback={null}>
          <BirdStage mobile={mobile} />
        </Suspense>
      )}
      <CartDrawer />
      <ProductDetail />
      <SearchOverlay />
      <Toast />
    </StoreProvider>
  )
}
