import { useLayoutEffect, useRef, type ElementType, type ReactNode } from 'react'
import { gsap } from '@/lib/scroll'

/** Line-by-line masked reveal, triggered as the element scrolls into view. */
export function RevealLines({
  lines,
  as: Tag = 'h2',
  className = '',
  delay = 0,
  start = 'top 85%',
  immediate = false,
}: {
  lines: ReactNode[]
  as?: ElementType
  className?: string
  delay?: number
  start?: string
  immediate?: boolean
}) {
  const ref = useRef<HTMLElement>(null)
  useLayoutEffect(() => {
    const ctx = gsap.context(() => {
      gsap.from(ref.current!.querySelectorAll('[data-line]'), {
        yPercent: 115,
        rotate: 2.5,
        duration: 1.4,
        ease: 'expo.out',
        stagger: 0.09,
        delay,
        scrollTrigger: immediate ? undefined : { trigger: ref.current, start },
      })
    }, ref)
    return () => ctx.revert()
  }, [delay, start, immediate])
  return (
    <Tag ref={ref} className={className}>
      {lines.map((l, i) => (
        <span key={i} className="line-mask">
          <span data-line className="inline-block origin-left will-change-transform">
            {l}
          </span>
        </span>
      ))}
    </Tag>
  )
}

export function Fade({ children, className = '', delay = 0, y = 30 }: { children: ReactNode; className?: string; delay?: number; y?: number }) {
  const ref = useRef<HTMLDivElement>(null)
  useLayoutEffect(() => {
    const ctx = gsap.context(() => {
      gsap.from(ref.current, { y, opacity: 0, duration: 1.3, delay, ease: 'expo.out', scrollTrigger: { trigger: ref.current, start: 'top 88%' } })
    }, ref)
    return () => ctx.revert()
  }, [delay, y])
  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  )
}
