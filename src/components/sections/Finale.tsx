import { useLayoutEffect, useRef } from 'react'
import horizon from '@/assets/horizon.jpg'
import nursery from '@/assets/nursery.jpg'
import { gsap, scrollToId } from '@/lib/scroll'
import { Button } from '../ui/Magnetic'

export function Finale() {
  const root = useRef<HTMLElement>(null)
  useLayoutEffect(() => {
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ scrollTrigger: { trigger: root.current, start: 'top top', end: 'bottom bottom', scrub: 1.2 } })
      tl.fromTo('[data-hz]', { scale: 1.3 }, { scale: 1, ease: 'none' }, 0)
        .from('[data-l1] [data-w]', { yPercent: 120, stagger: 0.04, duration: 0.18, ease: 'power3.out' }, 0.02)
        .from('[data-l2] [data-w]', { yPercent: 120, stagger: 0.04, duration: 0.18, ease: 'power3.out' }, 0.16)
        // the camera pulls back through an arched window into the nursery
        .fromTo(
          '[data-window]',
          { clipPath: 'inset(0% 0% 0% 0% round 0vw 0vw 0vw 0vw)' },
          { clipPath: 'inset(16% 30% 12% 30% round 20vw 20vw 0.5vw 0.5vw)', ease: 'power2.inOut', duration: 0.45 },
          0.42,
        )
        .fromTo('[data-room]', { scale: 1.5 }, { scale: 1.05, ease: 'power2.inOut', duration: 0.45 }, 0.42)
        .to('[data-copy]', { y: '-28vh', ease: 'power2.inOut', duration: 0.45 }, 0.42)
        .from('[data-cta]', { opacity: 0, y: 30, duration: 0.12 }, 0.8)
    }, root)
    return () => ctx.revert()
  }, [])

  const words = (s: string) =>
    s.split(' ').map((w, i) => (
      <span key={i} className="line-mask mr-[0.22em] inline-block!">
        <span data-w className="inline-block">
          {w}
        </span>
      </span>
    ))

  return (
    <section ref={root} id="finale" className="relative h-[320vh] bg-ivory">
      <div className="sticky top-0 h-[100svh] overflow-hidden">
        <img data-room src={nursery} alt="" className="absolute inset-0 h-full w-full object-cover" />
        <div className="absolute inset-0 bg-ivory/55" />
        <div data-window className="absolute inset-0 overflow-hidden">
          <img data-hz src={horizon} alt="A golden horizon over soft hills" className="absolute inset-0 h-full w-full object-cover" style={{ objectPosition: '40% 50%' }} />
          <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(249,246,238,0.25),transparent_40%,rgba(46,46,46,0.25))]" />
        </div>
        <div data-copy className="absolute inset-0 flex flex-col items-center justify-center px-6 text-center">
          <p className="eyebrow mb-8 text-charcoal/70">07 — A Lifetime</p>
          <h2 className="display text-[clamp(2.75rem,8vw,8.5rem)] text-charcoal">
            <span data-l1 className="block">{words('A little beginning.')}</span>
            <span data-l2 className="block text-olive">{words('A lifetime of growing.')}</span>
          </h2>
        </div>
        <div data-cta className="absolute inset-x-0 bottom-[6%] flex flex-col items-center gap-5 px-6 text-center">
          <Button onClick={() => scrollToId('collection')}>Find their first cot</Button>
        </div>
      </div>
      <span className="absolute top-[6%] left-0" data-bird="fly" data-fx="0.2" data-fy="0.3" data-z="2" data-face="right" />
      <span className="absolute top-[40%] left-0" data-bird="glide" data-fx="0.42" data-fy="0.5" data-z="-30" />
      <span className="absolute top-[70%] left-0" data-bird="glide" data-fx="0.47" data-fy="0.38" data-z="-140" />
    </section>
  )
}
