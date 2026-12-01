import { useLayoutEffect, useRef, useState } from 'react'
import { gsap, ScrollTrigger } from '@/lib/scroll'
import { RevealLines } from '../ui/Reveal'

const PILLARS = [
  {
    t: 'Safe Design',
    d: 'Safety shapes the very first sketch: considered proportions, eased edges and a calm, steady frame. Verified safety documentation will be published here before launch.',
    icon: 'M24 5 L40 11 V23 C40 33 33 40 24 43 C15 40 8 33 8 23 V11 Z',
  },
  {
    t: 'Thoughtful Materials',
    d: 'Materials chosen for how they feel, age and live in a home. Full material and finish information will accompany each product.',
    icon: 'M10 38 C10 20 22 9 40 8 C40 26 30 38 12 38 M10 38 L28 20',
  },
  {
    t: 'Growing With Them',
    d: 'Designed around the idea of the years ahead, not just the first months. A piece meant to keep its place in a changing room.',
    icon: 'M10 40 V30 H16 V40 Z M21 40 V22 H27 V40 Z M32 40 V12 H38 V40 Z',
  },
  {
    t: 'Beautiful For Every Home',
    d: 'Quiet forms and natural tones that sit as easily in a city apartment as in a farmhouse, a cot that looks like it belongs.',
    icon: 'M8 22 L24 8 L40 22 M12 19 V40 H36 V19 M20 40 V29 H28 V40',
  },
]

// brand graphic composition: arcs and circles from the identity board
const COMPOSITIONS = [
  { a: [50, 62, 34], b: [72, 30, 14], c: [24, 30, 10], rot: 0 },
  { a: [40, 70, 30], b: [70, 54, 20], c: [62, 20, 8], rot: 40 },
  { a: [58, 72, 24], b: [32, 42, 16], c: [72, 24, 12], rot: 90 },
  { a: [50, 70, 36], b: [28, 28, 11], c: [76, 40, 15], rot: 140 },
]

export function Philosophy() {
  const root = useRef<HTMLElement>(null)
  const [active, setActive] = useState(0)
  useLayoutEffect(() => {
    const ctx = gsap.context(() => {
      gsap.utils.toArray<HTMLElement>('[data-pillar]').forEach((el, i) => {
        ScrollTrigger.create({ trigger: el, start: 'top 60%', end: 'bottom 60%', onToggle: (s) => s.isActive && setActive(i) })
        const path = el.querySelector('path')!
        const len = path.getTotalLength()
        gsap.fromTo(path, { strokeDasharray: len, strokeDashoffset: len }, { strokeDashoffset: 0, duration: 2, ease: 'power2.inOut', scrollTrigger: { trigger: el, start: 'top 75%' } })
        gsap.from(el.querySelectorAll('[data-fade]'), { y: 40, opacity: 0, stagger: 0.1, duration: 1.2, ease: 'expo.out', scrollTrigger: { trigger: el, start: 'top 80%' } })
      })
    }, root)
    return () => ctx.revert()
  }, [])
  const c = COMPOSITIONS[active]

  return (
    <section ref={root} id="philosophy" className="relative bg-ivory px-6 py-28 md:px-[7vw] md:py-44">
      <span id="philo-trigger" className="absolute top-[20%] h-px w-px" />
      <div className="grid gap-16 md:grid-cols-12 md:gap-10">
        <div className="md:col-span-5">
          <div className="md:sticky md:top-32">
            <p className="eyebrow mb-6 text-olive">04 — Thoughtfully Designed</p>
            <RevealLines className="display text-[clamp(2.75rem,6vw,6rem)]" lines={['Considered', 'in every', 'detail.']} />
            <div className="relative mt-14 hidden aspect-square w-full max-w-[380px] md:block">
              <svg viewBox="0 0 100 100" className="absolute inset-0 h-full w-full overflow-visible">
                <circle cx={c.a[0]} cy={c.a[1]} r={c.a[2]} fill="#8FA48C" opacity={0.55} style={{ transition: 'all 1.4s cubic-bezier(.22,1,.36,1)' }} />
                <circle cx={c.b[0]} cy={c.b[1]} r={c.b[2]} fill="#F3E1DB" style={{ transition: 'all 1.4s cubic-bezier(.22,1,.36,1)' }} />
                <circle cx={c.c[0]} cy={c.c[1]} r={c.c[2]} fill="#D2967C" opacity={0.85} style={{ transition: 'all 1.4s cubic-bezier(.22,1,.36,1)' }} />
                <g style={{ transform: `rotate(${c.rot}deg)`, transformOrigin: '50% 50%', transition: 'transform 1.6s cubic-bezier(.22,1,.36,1)' }}>
                  <path d="M12 80 A40 40 0 0 1 88 80" fill="none" stroke="#6F7F66" strokeWidth={0.4} />
                </g>
              </svg>
              <span className="absolute top-[7%] left-1/2 h-px w-px" data-bird="perch" data-trigger="#philo-trigger" data-face="left" />
              <p className="absolute right-0 -bottom-8 font-display text-sm text-charcoal/50">0{active + 1} / 04</p>
            </div>
          </div>
        </div>
        <div className="md:col-span-6 md:col-start-7">
          <p className="mb-16 max-w-md text-[15px] leading-relaxed text-charcoal/70 md:mb-24 md:text-base">
            COTERA creates thoughtfully designed cots for modern parents: safe, functional and beautiful for every stage of your child's journey.
          </p>
          {PILLARS.map((p, i) => (
            <article key={p.t} data-pillar className={`group border-t border-charcoal/10 py-12 transition-opacity duration-700 md:py-16 ${active === i ? 'opacity-100' : 'md:opacity-45'}`}>
              <div className="flex items-start gap-6 md:gap-10">
                <svg viewBox="0 0 48 48" className="h-12 w-12 shrink-0 md:h-14 md:w-14" fill="none" stroke="#6F7F66" strokeWidth={1.4} strokeLinecap="round" strokeLinejoin="round">
                  <path d={p.icon} />
                </svg>
                <div>
                  <p data-fade className="mb-3 font-display text-sm text-terracotta">0{i + 1}</p>
                  <h3 data-fade className="font-display text-[clamp(1.75rem,3.2vw,3rem)] leading-none font-light tracking-tight">
                    {p.t}
                  </h3>
                  <p data-fade className="mt-5 max-w-md text-[15px] leading-relaxed text-charcoal/70">
                    {p.d}
                  </p>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}
