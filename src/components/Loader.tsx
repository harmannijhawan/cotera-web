import { AnimatePresence, motion } from 'motion/react'
import { useEffect, useState } from 'react'
import { Mark } from './ui/Logo'

export function Loader({ onDone }: { onDone: () => void }) {
  const [show, setShow] = useState(true)
  useEffect(() => {
    const t = window.setTimeout(() => setShow(false), 1900)
    return () => window.clearTimeout(t)
  }, [])
  return (
    <AnimatePresence onExitComplete={onDone}>
      {show && (
        <motion.div
          className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-ivory"
          exit={{ clipPath: 'inset(0 0 100% 0)' }}
          initial={{ clipPath: 'inset(0 0 0% 0)' }}
          transition={{ duration: 1.1, ease: [0.76, 0, 0.24, 1] }}
        >
          <motion.div initial={{ opacity: 0, y: 16, scale: 0.92 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ duration: 1.1, ease: [0.22, 1, 0.36, 1] }}>
            <Mark className="w-24 md:w-28" />
          </motion.div>
          <div className="mt-8 h-px w-40 overflow-hidden bg-stone/40">
            <motion.div className="h-full bg-olive" initial={{ x: '-100%' }} animate={{ x: '0%' }} transition={{ duration: 1.6, ease: [0.65, 0, 0.35, 1] }} />
          </div>
          <motion.p className="eyebrow mt-6 text-olive" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.4, duration: 0.8 }}>
            Grow with them
          </motion.p>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
