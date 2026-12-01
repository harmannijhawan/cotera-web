import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { Sparkles } from '@react-three/drei'
import { useEffect, useRef } from 'react'
import * as THREE from 'three'
import { BirdModel, type BirdRig } from './BirdModel'

/**
 * The bird is choreographed by DOM anchors:
 *   <div data-bird="perch|hover|fly|glide" data-z="0" data-fx="0.7" data-fy="0.3" data-face="left" />
 * An anchor becomes "active" when its centre reaches the middle of the viewport. Between two
 * anchors the bird interpolates by scroll distance. Without data-fx/fy, the bird tracks the anchor
 * element's live position (so it can land precisely on page elements).
 */

type Mode = 'perch' | 'hover' | 'fly' | 'glide'
type Anchor = { el: HTMLElement; act: number; mode: Mode; z: number; fx?: number; fy?: number; face: string }

const CAM_Z = 12
const FOV = 30
const halfH = (z: number) => Math.tan(THREE.MathUtils.degToRad(FOV / 2)) * (CAM_Z - z)

function lerpAngle(a: number, b: number, t: number) {
  let d = ((b - a + Math.PI) % (Math.PI * 2)) - Math.PI
  if (d < -Math.PI) d += Math.PI * 2
  return a + d * t
}
const smooth = (t: number) => t * t * (3 - 2 * t)
const damp = (dt: number, k: number) => 1 - Math.exp(-dt * k)

function faceYaw(face: string) {
  if (face === 'left') return -1.2
  if (face === 'camera') return 0.35
  if (face === 'away') return Math.PI - 0.3
  return 1.2
}

function Director({ mobile }: { mobile: boolean }) {
  const group = useRef<THREE.Group>(null!)
  const rig = useRef<BirdRig>(null)
  const { size } = useThree()
  const st = useRef({
    anchors: [] as Anchor[],
    frame: 0,
    pos: new THREE.Vector3(-14, 4, 3),
    prev: new THREE.Vector3(-14, 4, 3),
    vel: new THREE.Vector3(),
    yaw: 1.2,
    pitch: 0,
    roll: 0,
    phase: 0,
    amp: 1,
    fold: 0,
    headYaw: 0,
    introStart: -1,
    t: 0,
  })

  useEffect(() => {
    const begin = () => (st.current.introStart = st.current.t)
    window.addEventListener('cotera:intro', begin)
    if ((window as unknown as { __coteraIntro?: boolean }).__coteraIntro) begin()
    return () => window.removeEventListener('cotera:intro', begin)
  }, [])

  const toWorld = (sx: number, sy: number, z: number, out: THREE.Vector3) => {
    const h = halfH(z)
    const w = h * (size.width / size.height)
    return out.set((sx / size.width) * 2 * w - w, -((sy / size.height) * 2 * h - h), z)
  }

  const tmpA = new THREE.Vector3()
  const tmpB = new THREE.Vector3()
  const target = new THREE.Vector3()

  useFrame((_, rawDt) => {
    const s = st.current
    const dt = Math.min(rawDt, 1 / 20)
    s.t += dt
    const vh = window.innerHeight
    const vw = window.innerWidth
    const sy = window.scrollY

    if (s.frame++ % 20 === 0) {
      s.anchors = Array.from(document.querySelectorAll<HTMLElement>('[data-bird]'))
        .map((el) => {
          const trig = (el.dataset.trigger && document.querySelector<HTMLElement>(el.dataset.trigger)) || el
          const r = trig.getBoundingClientRect()
          const at = parseFloat(el.dataset.at ?? '0.5')
          return {
            el,
            act: r.top + sy + r.height / 2 - vh * at,
            mode: (el.dataset.bird as Mode) || 'fly',
            z: parseFloat(el.dataset.z ?? '0'),
            fx: el.dataset.fx ? parseFloat(el.dataset.fx) : undefined,
            fy: el.dataset.fy ? parseFloat(el.dataset.fy) : undefined,
            face: el.dataset.face ?? 'right',
          }
        })
        .filter((a) => a.fx !== undefined || a.el.getClientRects().length > 0)
        .sort((a, b) => a.act - b.act)
    }
    const A = s.anchors
    if (!A.length) return

    const screen = (a: Anchor, out: THREE.Vector3) => {
      let x: number, y: number
      if (a.fx !== undefined && a.fy !== undefined) {
        x = a.fx * vw
        y = a.fy * vh
      } else {
        const r = a.el.getBoundingClientRect()
        x = r.left + r.width / 2
        y = r.top + r.height / 2
      }
      return toWorld(x, y, a.z, out)
    }

    let i = 0
    while (i < A.length - 1 && sy >= A[i + 1].act) i++
    const a = A[i]
    const b = A[Math.min(i + 1, A.length - 1)]
    const span = Math.max(1, b.act - a.act)
    const raw = a === b ? 0 : THREE.MathUtils.clamp((sy - a.act) / span, 0, 1)
    const k = smooth(raw)
    screen(a, tmpA)
    screen(b, tmpB)
    target.lerpVectors(tmpA, tmpB, k)
    // a gentle arc between anchors so flight never feels like a straight tween
    target.y += Math.sin(raw * Math.PI) * (a === b ? 0 : 0.6)
    const mode: Mode = raw < 0.18 ? a.mode : raw > 0.82 ? b.mode : 'fly'
    const face = raw < 0.5 ? a.face : b.face
    const scale = mobile ? 0.38 : 0.55

    const perchWeight = mode === 'perch' ? 1 : 0
    // feet rest on the anchor
    target.y += perchWeight * 0.58 * scale
    if (mode === 'hover') target.y += Math.sin(s.t * 1.6) * 0.08 + 0.15
    if (mode === 'hover') target.x += Math.sin(s.t * 0.7) * 0.12

    // cinematic entrance: from beyond the frame, past the lens, into the scene
    if (s.introStart < 0) {
      s.pos.copy(toWorld(-0.2 * vw, 0.2 * vh, 2, tmpA))
    } else {
      const it = Math.min(1, (s.t - s.introStart) / 4.6)
      if (it < 1) {
        const e = it < 0.5 ? 4 * it * it * it : 1 - Math.pow(-2 * it + 2, 3) / 2
        const p0 = toWorld(-0.18 * vw, 0.12 * vh, 3, new THREE.Vector3())
        const p1 = toWorld(0.3 * vw, 0.55 * vh, 8.6, new THREE.Vector3())
        const p2 = target
        const u = 1 - e
        s.pos.set(
          u * u * p0.x + 2 * u * e * p1.x + e * e * p2.x,
          u * u * p0.y + 2 * u * e * p1.y + e * e * p2.y,
          u * u * p0.z + 2 * u * e * p1.z + e * e * p2.z,
        )
      } else {
        s.pos.lerp(target, damp(dt, mode === 'perch' ? 3.2 : 2.4))
      }
    }

    const v = tmpA.subVectors(s.pos, s.prev).divideScalar(Math.max(dt, 1e-4))
    s.vel.lerp(v, damp(dt, 6))
    s.prev.copy(s.pos)
    const speed = s.vel.length()
    const w = THREE.MathUtils.smoothstep(speed, 0.25, 1.6)

    const moveYaw = Math.atan2(s.vel.x, s.vel.z)
    const yawTarget = w > 0.01 ? lerpAngle(faceYaw(face), moveYaw, w) : faceYaw(face)
    const prevYaw = s.yaw
    s.yaw = lerpAngle(s.yaw, yawTarget, damp(dt, 3.5))
    const yawRate = (s.yaw - prevYaw) / Math.max(dt, 1e-4)
    const horiz = Math.hypot(s.vel.x, s.vel.z)
    const pitchT = THREE.MathUtils.clamp(-Math.atan2(s.vel.y, horiz + 0.6) * w, -0.6, 0.6)
    s.pitch = THREE.MathUtils.lerp(s.pitch, pitchT, damp(dt, 4))
    const rollT = THREE.MathUtils.clamp(-yawRate * 0.32 + Math.sin(s.t * 0.9) * 0.05 * w, -0.85, 0.85)
    s.roll = THREE.MathUtils.lerp(s.roll, rollT, damp(dt, 3))

    // wing behaviour
    const foldT = mode === 'perch' && speed < 0.7 ? 1 : 0
    s.fold = THREE.MathUtils.lerp(s.fold, foldT, damp(dt, foldT ? 3.2 : 7))
    const gliding = s.vel.y < -0.5 || (mode !== 'hover' && Math.sin(s.t * 0.55) + Math.sin(s.t * 1.21) > 1.0 && speed > 0.6)
    const landing = mode === 'perch' && s.fold < 0.85 && speed < 1.2
    let ampT = speed > 0.4 ? (gliding ? 0.14 : 1) : 0.9
    if (mode === 'glide' && speed > 0.2) ampT = 0.2
    if (landing) ampT = 1.15
    if (s.fold > 0.6) ampT = 0
    s.amp = THREE.MathUtils.lerp(s.amp, ampT, damp(dt, 3.5))
    const freq = landing ? 15 : speed > 0.4 ? 10.5 + speed * 0.6 : 12.5
    s.phase += dt * freq * (0.35 + s.amp * 0.65)

    // perched: looks around, occasionally lowers its head
    const look = Math.sin(s.t * 0.45) * 0.6 + Math.sin(s.t * 1.7) * 0.15
    s.headYaw = THREE.MathUtils.lerp(s.headYaw, s.fold * look, damp(dt, 3))
    const peck = s.fold * Math.max(0, Math.sin(s.t * 0.8) - 0.92) * 6

    group.current.position.copy(s.pos)
    group.current.rotation.set(s.pitch * (1 - s.fold), s.yaw, s.roll * (1 - s.fold), 'YXZ')
    group.current.scale.setScalar(scale)
    rig.current?.pose({
      phase: s.phase,
      amp: s.amp,
      fold: s.fold,
      headYaw: s.headYaw,
      headPitch: peck * 0.5 - s.pitch * 0.4,
      tail: -0.08 + s.fold * 0.35 + s.pitch * 0.3,
      t: s.t,
    })
  })

  return (
    <group ref={group}>
      <BirdModel ref={rig} />
    </group>
  )
}

export default function BirdStage({ mobile }: { mobile: boolean }) {
  return (
    <div className="pointer-events-none fixed inset-0 z-30" aria-hidden>
      <Canvas
        camera={{ position: [0, 0, CAM_Z], fov: FOV, near: 0.1, far: 200 }}
        dpr={[1, mobile ? 1.5 : 1.75]}
        gl={{ alpha: true, antialias: true, powerPreference: 'high-performance' }}
        style={{ pointerEvents: 'none' }}
      >
        <hemisphereLight args={['#FFF6E8', '#8FA48C', 1.5]} />
        <directionalLight position={[4, 6, 6]} intensity={2.4} color="#FFE6C7" />
        <directionalLight position={[-4, 2, -6]} intensity={1.4} color="#F3E1DB" />
        <Director mobile={mobile} />
        <Sparkles count={mobile ? 18 : 42} scale={[16, 9, 6]} size={2.2} speed={0.25} opacity={0.55} color="#F2D9B8" />
      </Canvas>
    </div>
  )
}
