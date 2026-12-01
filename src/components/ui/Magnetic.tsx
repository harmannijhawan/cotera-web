import { motion, useMotionValue, useSpring } from 'motion/react'
import { useRef, type ReactNode } from 'react'
import { ArrowRight } from 'lucide-react'

export function Magnetic({ children, strength = 0.3, className = '' }: { children: ReactNode; strength?: number; className?: string }) {
  const ref = useRef<HTMLDivElement>(null)
  const x = useSpring(useMotionValue(0), { stiffness: 220, damping: 18, mass: 0.4 })
  const y = useSpring(useMotionValue(0), { stiffness: 220, damping: 18, mass: 0.4 })
  return (
    <motion.div
      ref={ref}
      className={`inline-block ${className}`}
      style={{ x, y }}
      onPointerMove={(e) => {
        if (e.pointerType !== 'mouse') return
        const r = ref.current!.getBoundingClientRect()
        x.set((e.clientX - r.left - r.width / 2) * strength)
        y.set((e.clientY - r.top - r.height / 2) * strength)
      }}
      onPointerLeave={() => {
        x.set(0)
        y.set(0)
      }}
    >
      {children}
    </motion.div>
  )
}

type BtnProps = {
  children: ReactNode
  onClick?: () => void
  variant?: 'solid' | 'ghost' | 'light' | 'line'
  className?: string
  arrow?: boolean
  type?: 'button' | 'submit'
  disabled?: boolean
}

/** Pill CTA with a liquid fill on hover and a sliding arrow. */
export function Button({ children, onClick, variant = 'solid', className = '', arrow = true, type = 'button', disabled }: BtnProps) {
  const styles = {
    solid: 'bg-charcoal text-ivory before:bg-olive',
    ghost: 'border border-charcoal/25 text-charcoal before:bg-charcoal hover:text-ivory',
    light: 'border border-ivory/50 text-ivory before:bg-ivory hover:text-charcoal',
    line: 'text-charcoal before:bg-transparent px-0!',
  }[variant]
  return (
    <Magnetic strength={variant === 'line' ? 0.15 : 0.28}>
      <button
        type={type}
        disabled={disabled}
        onClick={onClick}
        className={`group relative isolate inline-flex items-center gap-3 overflow-hidden rounded-full px-7 py-4 text-[11px] font-medium tracking-[0.24em] uppercase transition-colors duration-500 before:absolute before:inset-0 before:-z-10 before:origin-bottom before:scale-y-0 before:rounded-full before:transition-transform before:duration-500 before:ease-[cubic-bezier(.22,1,.36,1)] hover:before:scale-y-100 disabled:opacity-40 ${styles} ${className}`}
      >
        <span className="relative">{children}</span>
        {arrow && (
          <span className="relative flex h-3.5 w-3.5 overflow-hidden">
            <ArrowRight className="h-3.5 w-3.5 shrink-0 transition-transform duration-500 group-hover:translate-x-full" strokeWidth={1.5} />
            <ArrowRight className="h-3.5 w-3.5 shrink-0 -translate-x-[200%] transition-transform duration-500 group-hover:-translate-x-full" strokeWidth={1.5} />
          </span>
        )}
        {variant === 'line' && (
          <span className="absolute bottom-2 left-0 h-px w-full origin-left bg-current transition-transform duration-700 ease-[cubic-bezier(.22,1,.36,1)] group-hover:scale-x-[0.3]" />
        )}
      </button>
    </Magnetic>
  )
}
