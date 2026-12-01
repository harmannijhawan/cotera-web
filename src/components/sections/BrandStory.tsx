import { useLayoutEffect, useRef } from 'react'
import nest from '@/assets/hero-nest.jpg'
import nursery from '@/assets/nursery.jpg'
import { gsap } from '@/lib/scroll'
import { Fade, RevealLines } from '../ui/Reveal'

export function BrandStory() {
  const root = useRef<HTMLElement>(null)
  useLayoutEffect(() => {
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ scrollTrigger: { trigger: '[data-pin]', start: 'top top', end: 'bottom bottom', scrub: 1 } })
      tl.fromTo('[data-row1]', { xPercent: 12 }, { xPercent: -22, ease: 'none' }, 0)
        .fromTo('[data-row2]', { xPercent: -26 }, { xPercent: 6, ease: 'none' }, 0)
        .fromTo('[data-frame]', { clipPath: 'inset(18% 22% 18% 22%)' }, { clipPath: 'inset(0% 0% 0% 0%)', ease: 'power2.inOut', duration: 0.45 }, 0.05)
        .fromTo('[data-nestpic]', { scale: 1.35 }, { scale: 1.05, ease: 'none', duration: 0.6 }, 0)
        .fromTo('[data-nurserypic]', { clipPath: 'inset(0% 0% 0% 100%)' }, { clipPath: 'inset(0% 0% 0% 0%)', ease: 'power2.inOut', duration: 0.35 }, 0.5)
        .fromTo('[data-nurserypic] img', { scale: 1.2 }, { scale: 1, ease: 'none', duration: 0.5 }, 0.5)
        .fromTo('[data-gwt]', { opacity: 0, y: 40 }, { opacity: 1, y: 0, duration: 0.12 }, 0.78)
    }, root)
    return () => ctx.revert()
  }, [])

  return (
    <section ref={root} id="story" className="relative bg-ivory">
      <div className="px-6 pt-28 md:px-[7vw] md:pt-40">
        <p className="eyebrow mb-6 text-olive">06 — The Cotera World</p>
        <div className="grid gap-10 md:grid-cols-12">
          <RevealLines className="display text-[clamp(2.5rem,5.5vw,5.5rem)] md:col-span-7" lines={['Where instinct', 'becomes a home.']} />
          <Fade className="md:col-span-4 md:col-start-9 md:pt-4">
            <p className="text-[15px] leading-relaxed text-charcoal/70 md:text-base">
              Cotera began with a simple observation. Every creature that cares for its young builds first, and builds with intent. We wanted to make that first home for families: safe, functional and beautiful for every stage of your child's journey.
            </p>
          </Fade>
        </div>
      </div>

      <div data-pin className="relative h-[300vh]">
        <span id="story-trigger" className="absolute top-[30%] h-px w-px" />
        <span id="story-trigger-2" className="absolute top-[78%] h-px w-px" />
        <div className="sticky top-0 flex h-[100svh] items-center overflow-hidden">
          <div className="pointer-events-none absolute inset-x-0 top-1/2 z-0 -translate-y-1/2 space-y-2 font-display text-[19vw] leading-[0.82] font-light tracking-[-0.05em] whitespace-nowrap text-sand md:text-[15vw]">
            <p data-row1>Grow with them · Grow with them</p>
            <p data-row2 className="text-blush">Grow with them · Grow with them</p>
          </div>
          <div data-frame className="absolute inset-0 z-10 overflow-hidden">
            <img data-nestpic src={nest} alt="A bird settles beside a nest holding a small cot" className="absolute inset-0 h-full w-full object-cover" style={{ objectPosition: '62% 50%' }} />
            <div data-nurserypic className="absolute inset-0 overflow-hidden">
              <img src={nursery} alt="A warm nursery with a Cotera cot" className="absolute inset-0 h-full w-full object-cover" />
            </div>
            <div className="absolute inset-0 bg-[linear-gradient(0deg,rgba(46,46,46,0.55),transparent_55%)]" />
            <div data-gwt className="absolute inset-x-0 bottom-0 flex flex-col gap-6 px-6 pb-12 text-ivory md:flex-row md:items-end md:justify-between md:px-[7vw] md:pb-16">
              <h2 className="display text-[clamp(3.25rem,10vw,10rem)] uppercase">Grow with them.</h2>
              <p className="max-w-xs text-[15px] leading-relaxed text-ivory/85">
                A beautiful first home for a child, and a piece that keeps its place as the years unfold.
              </p>
            </div>
          </div>
          <span className="absolute top-[18%] left-1/2 z-20 h-px w-px" data-bird="hover" data-trigger="#story-trigger" data-z="0.5" data-face="left" />
          <span className="absolute top-[34%] left-[34%] z-20 h-px w-px" data-bird="perch" data-trigger="#story-trigger-2" data-face="right" />
        </div>
      </div>

      <Circle />
    </section>
  )
}

function Circle() {
  const facts = [
    { k: '40%', t: 'Return value', d: 'A buy-back on eligible cots returned through the Cotera Circle.' },
    { k: '24–36', t: 'Month window', d: 'Returns are accepted within 24 to 36 months of purchase.' },
    { k: 'Good', t: 'Condition rules', d: 'Cots must be returned in good condition to qualify.' },
  ]
  return (
    <div id="circle" className="relative bg-blush/60 px-6 py-24 md:px-[7vw] md:py-36">
      <div className="grid gap-14 md:grid-cols-12">
        <div className="md:col-span-4">
          <p className="eyebrow mb-6 text-terracotta">The Cotera Circle</p>
          <RevealLines className="font-display text-[clamp(2.25rem,4vw,3.75rem)] leading-[1] font-light tracking-tight" lines={['When they outgrow it,', 'it comes home to us.']} />
        </div>
        <div className="grid gap-10 sm:grid-cols-3 md:col-span-7 md:col-start-6">
          {facts.map((f, i) => (
            <Fade key={f.t} delay={i * 0.1} className="border-t border-charcoal/15 pt-6">
              <p className="font-display text-5xl font-extralight tracking-tight md:text-6xl">{f.k}</p>
              <p className="eyebrow mt-4 text-olive">{f.t}</p>
              <p className="mt-3 text-[14px] leading-relaxed text-charcoal/70">{f.d}</p>
            </Fade>
          ))}
        </div>
      </div>
      <p className="mt-16 text-[11px] text-charcoal/50 md:mt-20">Buy-back applies only to eligible returns in good condition within 24–36 months. Full terms to be confirmed before launch.</p>
    </div>
  )
}
