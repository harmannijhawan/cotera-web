import { useLayoutEffect, useRef } from 'react'
import nest from '@/assets/hero-nest.jpg'
import nursery from '@/assets/nursery.jpg'
import { gsap } from '@/lib/scroll'
import { BirdSpot, CoverImage } from '../ui/CoverImage'

export function SceneNest() {
  const root = useRef<HTMLElement>(null)
  useLayoutEffect(() => {
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ scrollTrigger: { trigger: root.current, start: 'top top', end: 'bottom bottom', scrub: 1.2 } })
      tl.fromTo('[data-nestimg]', { scale: 1.9 }, { scale: 1.25, ease: 'none', duration: 0.5 }, 0)
        .from('[data-t1] [data-l]', { yPercent: 120, stagger: 0.05, duration: 0.15, ease: 'power3.out' }, 0.05)
        .to('[data-t1]', { opacity: 0, y: -50, duration: 0.1 }, 0.38)
        // the nest dissolves into the nursery through an opening iris
        .fromTo('[data-nursery]', { clipPath: 'circle(0% at 64% 56%)' }, { clipPath: 'circle(120% at 64% 56%)', ease: 'power2.inOut', duration: 0.35 }, 0.4)
        .fromTo('[data-nurseryimg]', { scale: 1.35 }, { scale: 1, ease: 'power2.out', duration: 0.5 }, 0.4)
        .from('[data-t2] [data-l]', { yPercent: 120, stagger: 0.05, duration: 0.15, ease: 'power3.out' }, 0.72)
        .from('[data-t2] [data-p]', { opacity: 0, y: 20, duration: 0.12 }, 0.82)
    }, root)
    return () => ctx.revert()
  }, [])

  return (
    <section ref={root} id="nest" className="relative h-[360vh] bg-sand">
      <span id="nest-trigger-a" className="absolute top-[18%] h-px w-px" />
      <span id="nest-trigger-b" className="absolute top-[82%] h-px w-px" />
      <div className="sticky top-0 h-[100svh] overflow-hidden">
        <div className="absolute inset-0" style={{ animation: 'sway 9s ease-in-out infinite', transformOrigin: '80% 0%' }}>
          <img data-nestimg src={nest} alt="" className="absolute inset-0 h-full w-full object-cover will-change-transform" style={{ transformOrigin: '62% 64%' }} />
        </div>
        <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(46,46,46,0.45),transparent_60%)]" />
        <div data-t1 className="absolute inset-0 flex flex-col justify-center px-6 text-ivory md:px-[7vw]">
          <p className="eyebrow mb-6">02 — The Nest</p>
          <h2 className="display text-[clamp(2.8rem,7.5vw,7.5rem)]">
            {['She found it.', 'Woven, sheltered,', 'and warm.'].map((l) => (
              <span key={l} className="line-mask">
                <span data-l className="inline-block">
                  {l}
                </span>
              </span>
            ))}
          </h2>
        </div>

        <div data-nursery className="absolute inset-0">
          <div data-nurseryimg className="absolute inset-0 will-change-transform">
            <CoverImage src={nursery} aspect={1536 / 864} focus={[0.45, 0.5]} imgClassName="object-cover" alt="A sunlit nursery with a natural oak Cotera cot">
              <BirdSpot x={0.37} y={0.343} trigger="#nest-trigger-b" face="right" />
            </CoverImage>
          </div>
          <div className="absolute inset-0 bg-[linear-gradient(0deg,rgba(249,246,238,0.95)_0%,rgba(249,246,238,0.6)_30%,transparent_55%)] md:bg-[linear-gradient(90deg,transparent_45%,rgba(249,246,238,0.85)_75%,rgba(249,246,238,0.95)_100%)]" />
          <div data-t2 className="absolute inset-0 flex flex-col justify-end px-6 pb-14 md:items-end md:justify-center md:px-[7vw] md:pb-0">
            <div className="max-w-md">
              <p className="eyebrow mb-6 text-olive">From nest, to nursery</p>
              <h2 className="display text-[clamp(2.4rem,5vw,4.75rem)] text-charcoal">
                {['Every little one', 'deserves a first', 'home that holds', 'them.'].map((l) => (
                  <span key={l} className="line-mask">
                    <span data-l className="inline-block">
                      {l}
                    </span>
                  </span>
                ))}
              </h2>
              <p data-p className="mt-7 text-[15px] leading-relaxed text-charcoal/75">
                The Cotera cot sits at the heart of the room, a calm and considered place to rest, shaped by the same instinct that builds a nest.
              </p>
            </div>
          </div>
        </div>
      </div>
      <span className="absolute top-[22%] left-0" data-bird="hover" data-fx="0.7" data-fy="0.3" data-z="-1" data-face="left" />
    </section>
  )
}
