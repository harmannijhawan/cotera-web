import { useLayoutEffect, useRef } from 'react'
import { motion, useMotionValue, useSpring } from 'motion/react'
import heroImg from '@/assets/hero-nest.jpg'
import { gsap, scrollToId } from '@/lib/scroll'
import { BirdSpot, CoverImage } from './ui/CoverImage'
import { Button } from './ui/Magnetic'
import { RevealLines } from './ui/Reveal'

const DUST = Array.from({ length: 26 }, (_, i) => ({
  left: (i * 37) % 100,
  top: 30 + ((i * 53) % 65),
  size: 1.5 + (i % 4),
  delay: (i * 0.7) % 9,
  dur: 9 + (i % 5) * 2,
}))

export function Hero({ ready }: { ready: boolean }) {
  const root = useRef<HTMLElement>(null)
  const box = useRef<HTMLDivElement>(null)
  const mx = useSpring(useMotionValue(0), { stiffness: 40, damping: 18 })
  const my = useSpring(useMotionValue(0), { stiffness: 40, damping: 18 })

  useLayoutEffect(() => {
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ scrollTrigger: { trigger: root.current, start: 'top top', end: 'bottom bottom', scrub: 1 } })
      // the camera pushes in toward the cot as you scroll
      tl.fromTo(box.current, { scale: 1.06 }, { scale: 1.42, ease: 'none' }, 0)
        .to('[data-hero-copy]', { yPercent: -35, opacity: 0, ease: 'power1.in' }, 0)
        .to('[data-hero-veil]', { opacity: 1, ease: 'none' }, 0.35)
        .to('[data-hero-rays]', { opacity: 0, ease: 'none' }, 0)
    }, root)
    return () => ctx.revert()
  }, [])

  return (
    <section
      id="top"
      ref={root}
      className="relative h-[190vh]"
      onPointerMove={(e) => {
        mx.set((e.clientX / window.innerWidth - 0.5) * -22)
        my.set((e.clientY / window.innerHeight - 0.5) * -14)
      }}
    >
      <span id="hero-trigger" className="absolute top-0 left-0 h-px w-px" />
      <div className="sticky top-0 h-[100svh] overflow-hidden bg-sand">
        <motion.div className="absolute -inset-6" style={{ x: mx, y: my }} initial={{ scale: 1.15, opacity: 0 }} animate={ready ? { scale: 1, opacity: 1 } : {}} transition={{ duration: 2.6, ease: [0.22, 1, 0.36, 1] }}>
          <CoverImage src={heroImg} aspect={1530 / 1028} focus={[0.72, 0.45]} boxRef={box} alt="A Cotera cot nestled in a blossoming tree nest at sunrise" imgClassName="object-cover">
            <BirdSpot x={0.69} y={0.418} mode="perch" trigger="#hero-trigger" at={0} face="left" />
          </CoverImage>
        </motion.div>

        {/* light & atmosphere */}
        <div data-hero-rays className="pointer-events-none absolute inset-0 mix-blend-screen">
          <div className="absolute -top-1/4 -left-1/4 h-[140%] w-[70%] rotate-[18deg] bg-[linear-gradient(90deg,transparent,rgba(255,236,200,0.35),transparent)] blur-3xl" style={{ animation: 'rays 7s ease-in-out infinite' }} />
          <div className="absolute -top-1/4 left-[8%] h-[140%] w-[22%] rotate-[22deg] bg-[linear-gradient(90deg,transparent,rgba(255,240,210,0.28),transparent)] blur-2xl" style={{ animation: 'rays 9s ease-in-out infinite 2s' }} />
        </div>
        <div className="pointer-events-none absolute inset-0">
          {DUST.map((d, i) => (
            <span
              key={i}
              className="absolute rounded-full bg-[#FFF3DC] blur-[0.5px]"
              style={{ left: `${d.left}%`, top: `${d.top}%`, width: d.size, height: d.size, animation: `drift ${d.dur}s linear ${d.delay}s infinite`, opacity: 0 }}
            />
          ))}
        </div>
        {/* legibility: a soft sky-side wash, not a decorative gradient */}
        <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(90deg,rgba(249,246,238,0.78)_0%,rgba(249,246,238,0.35)_38%,transparent_60%)] max-md:bg-[linear-gradient(0deg,rgba(249,246,238,0.96)_0%,rgba(249,246,238,0.75)_38%,transparent_62%)]" />
        <div data-hero-veil className="pointer-events-none absolute inset-0 bg-[#3c4636]/55 opacity-0" />

        <div data-hero-copy className="relative z-10 flex h-full flex-col justify-end px-6 pb-12 md:justify-center md:px-[7vw] md:pb-0">
          <motion.p className="eyebrow mb-6 text-olive md:mb-8" initial={{ opacity: 0, y: 12 }} animate={ready ? { opacity: 1, y: 0 } : {}} transition={{ delay: 0.5, duration: 1 }}>
            Cotera &nbsp;/&nbsp; Nursery Cots
          </motion.p>
          {ready && (
            <RevealLines
              immediate
              delay={0.6}
              as="h1"
              className="display max-w-[11ch] text-[clamp(3rem,8.4vw,8.5rem)] text-charcoal"
              lines={['A safer', 'tomorrow,', <span className="text-olive">from day one.</span>]}
            />
          )}
          <motion.div initial={{ opacity: 0, y: 20 }} animate={ready ? { opacity: 1, y: 0 } : {}} transition={{ delay: 1.3, duration: 1.2, ease: [0.22, 1, 0.36, 1] }}>
            <p className="mt-7 max-w-[34ch] text-[15px] leading-relaxed text-charcoal/75 md:mt-9 md:text-[17px]">
              Thoughtfully designed spaces for your little one's biggest beginnings.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3 md:mt-10 md:gap-5">
              <Button onClick={() => scrollToId('collection')}>Explore the collection</Button>
              <Button variant="ghost" arrow={false} onClick={() => scrollToId('story')}>
                Our story
              </Button>
            </div>
          </motion.div>
        </div>

        <motion.div
          className="absolute right-6 bottom-8 z-10 hidden items-center gap-4 md:right-[7vw] md:flex"
          initial={{ opacity: 0 }}
          animate={ready ? { opacity: 1 } : {}}
          transition={{ delay: 2.2 }}
        >
          <span className="eyebrow text-charcoal/70">Scroll to follow her</span>
          <span className="relative h-12 w-px overflow-hidden bg-charcoal/15">
            <motion.span className="absolute inset-x-0 top-0 h-1/2 bg-olive" animate={{ y: ['-100%', '200%'] }} transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }} />
          </span>
        </motion.div>
      </div>
      <span className="absolute bottom-[5%] left-0 h-px w-px" data-bird="fly" data-fx="0.88" data-fy="0.14" data-z="3" data-face="right" />
    </section>
  )
}
