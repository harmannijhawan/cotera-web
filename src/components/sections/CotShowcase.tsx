import { Canvas, useFrame } from '@react-three/fiber'
import { ContactShadows, Environment, Lightformer, PresentationControls } from '@react-three/drei'
import { AnimatePresence, motion } from 'motion/react'
import { Suspense, useLayoutEffect, useRef, useState } from 'react'
import * as THREE from 'three'
import cotOak from '@/assets/cot-oak.jpg'
import { gsap, ScrollTrigger } from '@/lib/scroll'
import { hasWebGL, useInView, useIsMobile } from '@/lib/env'
import { useStore } from '@/lib/store'
import { CotModel, WOOD } from '../three/CotModel'
import { Button } from '../ui/Magnetic'

const STEPS = [
  { k: 'Form', t: 'Softly rounded, quietly strong.', d: 'Every edge is eased and every spindle is turned to feel gentle to the hand, and calm to the eye.' },
  { k: 'Finish', t: 'Natural finishes for real homes.', d: 'Three tones, chosen to sit beautifully among linen, plaster and wood. Choose one below to see it in the light.' },
  { k: 'Presence', t: 'A centrepiece, not an afterthought.', d: 'Proportioned like considered furniture, so the first room feels as thoughtful as the years that follow.' },
]

function Rig({ progress, finish, mobile }: { progress: React.RefObject<number>; finish: string; mobile: boolean }) {
  const g = useRef<THREE.Group>(null!)
  useFrame((state, dt) => {
    const p = progress.current ?? 0
    const targetY = -0.7 + p * Math.PI * 1.25
    g.current.rotation.y = THREE.MathUtils.damp(g.current.rotation.y, targetY, 3, dt)
    const cam = state.camera
    const z = (mobile ? 8.4 : 6.6) - p * 1.4
    cam.position.x = THREE.MathUtils.damp(cam.position.x, (mobile ? 0 : -1.1) + p * 0.4, 3, dt)
    cam.position.y = THREE.MathUtils.damp(cam.position.y, 1.9 - p * 1.1, 3, dt)
    cam.position.z = THREE.MathUtils.damp(cam.position.z, z, 3, dt)
    cam.lookAt(mobile ? 0 : -0.9, -0.1, 0)
  })
  return (
    <group ref={g} position={[mobile ? 0 : 0.2, 0, 0]}>
      <CotModel finish={finish} />
    </group>
  )
}

export function CotShowcase() {
  const root = useRef<HTMLElement>(null)
  const progress = useRef(0)
  const [step, setStep] = useState(0)
  const [finish, setFinish] = useState('oak')
  const mobile = useIsMobile()
  const inView = useInView(root)
  const webgl = typeof window !== 'undefined' && hasWebGL()
  const { openProduct } = useStore()

  useLayoutEffect(() => {
    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: root.current,
        start: 'top top',
        end: 'bottom bottom',
        onUpdate: (s) => {
          progress.current = s.progress
          setStep(Math.min(2, Math.floor(s.progress * 3)))
        },
      })
      gsap.fromTo('[data-bigword]', { xPercent: 10 }, { xPercent: -30, ease: 'none', scrollTrigger: { trigger: root.current, start: 'top bottom', end: 'bottom top', scrub: true } })
    }, root)
    return () => ctx.revert()
  }, [])

  return (
    <section ref={root} id="showcase" className="relative h-[320vh] bg-sand">
      <span id="show-trigger" className="absolute top-[30%] h-px w-px" />
      <div className="sticky top-0 h-[100svh] overflow-hidden">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_60%_55%_at_62%_45%,rgba(255,250,240,0.85),transparent_70%)]" />
        <p data-bigword className="display pointer-events-none absolute top-1/2 left-0 -translate-y-1/2 text-[28vw] whitespace-nowrap text-ivory/60 select-none">
          The Nest Cot
        </p>

        <div className="absolute inset-0 max-md:top-[8%] max-md:bottom-[42%]">
          {webgl ? (
            <Canvas
              shadows
              dpr={[1, mobile ? 1.5 : 2]}
              frameloop={inView ? 'always' : 'never'}
              camera={{ position: [-1.1, 1.9, 6.6], fov: 32 }}
              gl={{ antialias: true, toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1.05 }}
              className="cursor-grab active:cursor-grabbing"
            >
              <Suspense fallback={null}>
                <ambientLight intensity={0.35} />
                <directionalLight position={[-4, 6, 4]} intensity={2.6} color="#FFE7C9" castShadow shadow-mapSize={[1024, 1024]} />
                <Environment resolution={256}>
                  <Lightformer intensity={2.4} position={[-5, 4, 3]} scale={[6, 4, 1]} color="#FFF1DD" />
                  <Lightformer intensity={1.2} position={[5, 2, -2]} scale={[4, 6, 1]} color="#F3E1DB" />
                  <Lightformer intensity={0.8} position={[0, -3, 2]} scale={[10, 2, 1]} color="#8FA48C" />
                  <Lightformer intensity={1.5} position={[0, 6, 0]} rotation-x={Math.PI / 2} scale={[8, 8, 1]} color="#FFFFFF" />
                </Environment>
                <PresentationControls global={false} snap polar={[-0.15, 0.25]} azimuth={[-1.2, 1.2]} speed={1.4} damping={0.3}>
                  <Rig progress={progress} finish={finish} mobile={mobile} />
                </PresentationControls>
                <ContactShadows position={[0, -0.78, 0]} opacity={0.42} scale={9} blur={2.6} far={2.5} color="#6b5a45" />
              </Suspense>
            </Canvas>
          ) : (
            <img src={cotOak} alt="The Nest Cot in natural oak" className="h-full w-full object-contain p-10" />
          )}
        </div>

        <div className="pointer-events-none absolute inset-0 flex flex-col justify-between px-6 pt-24 pb-8 md:px-[7vw] md:py-28">
          <div className="flex items-start justify-between">
            <div>
              <p className="eyebrow text-olive">03 — The Cot</p>
              <span id="show-perch" className="mt-3 block h-px w-24 bg-olive/40" data-bird="perch" data-trigger="#show-trigger" data-face="right" />
            </div>
            <p className="eyebrow hidden text-charcoal/55 md:block">Drag to explore</p>
          </div>
          <div className="pointer-events-auto max-w-sm">
            <div className="mb-6 flex gap-2">
              {STEPS.map((s, i) => (
                <span key={s.k} className="h-px w-10 overflow-hidden bg-charcoal/15">
                  <span className="block h-full bg-charcoal transition-transform duration-700" style={{ transform: `scaleX(${i <= step ? 1 : 0})`, transformOrigin: 'left' }} />
                </span>
              ))}
            </div>
            <div className="relative min-h-[170px] md:min-h-[210px]">
              <AnimatePresence mode="wait">
                <motion.div key={step} initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -16 }} transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}>
                  <p className="eyebrow mb-3 text-terracotta">{STEPS[step].k}</p>
                  <h3 className="font-display text-[clamp(1.75rem,3vw,2.75rem)] leading-[1.05] font-light tracking-tight">{STEPS[step].t}</h3>
                  <p className="mt-4 text-[14px] leading-relaxed text-charcoal/70 md:text-[15px]">{STEPS[step].d}</p>
                </motion.div>
              </AnimatePresence>
            </div>
            <div className="mt-2 flex items-center gap-3">
              {(['oak', 'ivory', 'walnut'] as const).map((f) => (
                <button
                  key={f}
                  aria-label={`${f} finish`}
                  onClick={() => setFinish(f)}
                  className={`h-8 w-8 rounded-full ring-1 ring-offset-4 ring-offset-sand transition-all duration-500 ${finish === f ? 'ring-charcoal' : 'ring-transparent hover:ring-charcoal/30'}`}
                  style={{ background: WOOD[f].base }}
                />
              ))}
              <span className="ml-2 text-[12px] tracking-wide text-charcoal/60 capitalize">{finish === 'oak' ? 'Natural oak' : finish}</span>
            </div>
            <div className="mt-7">
              <Button onClick={() => openProduct('nest-cot')}>Discover the cot</Button>
            </div>
            <p className="mt-4 text-[11px] text-charcoal/45">Interactive 3D preview. Final product model to be supplied.</p>
          </div>
        </div>
      </div>
    </section>
  )
}
