import { useLayoutEffect, useRef } from 'react'
import forest from '@/assets/forest.jpg'
import { gsap } from '@/lib/scroll'

export function SceneBeginning() {
  const root = useRef<HTMLElement>(null)
  useLayoutEffect(() => {
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ scrollTrigger: { trigger: root.current, start: 'top top', end: 'bottom bottom', scrub: 1.2 } })
      tl.fromTo('[data-bg]', { scale: 1.12, yPercent: 0 }, { scale: 1.75, yPercent: -4, ease: 'none' }, 0)
        .fromTo('[data-fg]', { scale: 1.1, opacity: 0.9 }, { scale: 2.6, opacity: 0, ease: 'power1.in' }, 0)
        .fromTo('[data-cool]', { opacity: 1 }, { opacity: 0, ease: 'none' }, 0)
        .fromTo('[data-warm]', { opacity: 0 }, { opacity: 1, ease: 'none' }, 0.2)
        .fromTo('[data-beam]', { opacity: 0, xPercent: -10 }, { opacity: 1, xPercent: 10, ease: 'none' }, 0.1)
        .from('[data-a] [data-w]', { yPercent: 120, opacity: 0, stagger: 0.04, duration: 0.18, ease: 'power3.out' }, 0.02)
        .to('[data-a]', { opacity: 0, y: -60, duration: 0.14 }, 0.4)
        .from('[data-b] [data-w]', { yPercent: 120, opacity: 0, stagger: 0.04, duration: 0.18, ease: 'power3.out' }, 0.52)
        .from('[data-b] [data-sub]', { opacity: 0, y: 20, duration: 0.15 }, 0.7)
        .to('[data-b]', { opacity: 0, y: -40, duration: 0.1 }, 0.92)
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
    <section ref={root} id="beginning" className="relative h-[340vh] bg-olive">
      <div className="sticky top-0 h-[100svh] overflow-hidden">
        <img data-bg src={forest} alt="" className="absolute inset-0 h-full w-full object-cover will-change-transform" />
        {/* foreground foliage, out of focus, passes the lens */}
        <img
          data-fg
          src={forest}
          alt=""
          className="absolute inset-0 h-full w-full scale-125 object-cover blur-[14px] will-change-transform"
          style={{ maskImage: 'radial-gradient(ellipse 60% 55% at 50% 50%, transparent 55%, black 85%)', WebkitMaskImage: 'radial-gradient(ellipse 60% 55% at 50% 50%, transparent 55%, black 85%)' }}
        />
        <div data-cool className="absolute inset-0 bg-[#2f3a33]/60 mix-blend-multiply" />
        <div data-warm className="absolute inset-0 bg-[#e8b98a]/25 mix-blend-soft-light" />
        <div data-beam className="pointer-events-none absolute -top-1/3 left-[30%] h-[160%] w-[28%] rotate-[24deg] bg-[linear-gradient(90deg,transparent,rgba(255,232,190,0.4),transparent)] blur-3xl mix-blend-screen" />
        <div className="absolute inset-x-0 bottom-0 h-1/2 bg-[linear-gradient(0deg,rgba(35,42,33,0.55),transparent)]" />

        <div className="absolute inset-0 flex flex-col justify-between px-6 py-24 text-ivory md:px-[7vw] md:py-28">
          <div className="flex items-center justify-between">
            <p className="eyebrow">01 — The Beginning</p>
            <p className="eyebrow hidden opacity-70 md:block">Chapter one of seven</p>
          </div>
          <div className="relative">
            <h2 data-a className="display absolute bottom-0 max-w-[14ch] text-[clamp(2.8rem,8vw,8rem)]">
              {words('Every beginning starts with a search.')}
            </h2>
            <div data-b className="max-w-[16ch]">
              <h2 className="display text-[clamp(2.8rem,8vw,8rem)]">{words('For somewhere warm, safe and quiet.')}</h2>
              <p data-sub className="mt-8 max-w-[38ch] text-[15px] leading-relaxed text-ivory/80 md:text-base">
                Long before a nursery is painted, an instinct is already at work: to find the place where a little one will feel held.
              </p>
            </div>
          </div>
        </div>
      </div>
      <span className="absolute top-[14%] left-0" data-bird="fly" data-fx="0.3" data-fy="0.32" data-z="1.5" data-face="left" />
      <span className="absolute top-[48%] left-0" data-bird="glide" data-fx="0.62" data-fy="0.4" data-z="-8" />
      <span className="absolute top-[82%] left-0" data-bird="fly" data-fx="0.48" data-fy="0.44" data-z="-26" />
    </section>
  )
}
