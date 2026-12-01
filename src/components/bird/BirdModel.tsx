import { forwardRef, useImperativeHandle, useMemo, useRef } from 'react'
import * as THREE from 'three'

/**
 * A procedurally built songbird inspired by the Cotera mark.
 * Forward is +Z, up is +Y, right wing extends toward +X.
 * Wings are articulated (arm + hand) so the flap has a believable lag and fold.
 */

export type BirdRig = {
  /** flap phase in radians, amplitude 0..1, fold 0..1 (perched), head yaw/pitch, tail pitch */
  pose: (s: { phase: number; amp: number; fold: number; headYaw: number; headPitch: number; tail: number; t: number }) => void
}

const C = {
  sage: '#8FA48C',
  olive: '#6F7F66',
  deep: '#55634F',
  ivory: '#F4EFE3',
  sand: '#E1C7A6',
  terracotta: '#C98A6E',
  charcoal: '#2E2E2E',
}

function featherGeometry(len: number, wid: number) {
  const s = new THREE.Shape()
  s.moveTo(0, 0)
  s.bezierCurveTo(wid * 0.55, len * 0.08, wid * 0.6, len * 0.6, wid * 0.12, len)
  s.quadraticCurveTo(0, len * 1.04, -wid * 0.1, len * 0.97)
  s.bezierCurveTo(-wid * 0.5, len * 0.6, -wid * 0.45, len * 0.1, 0, 0)
  const g = new THREE.ShapeGeometry(s, 10)
  g.rotateX(-Math.PI / 2) // length now points backward along -Z
  // gentle camber so light rakes across each feather
  const p = g.attributes.position as THREE.BufferAttribute
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i)
    const z = p.getZ(i)
    p.setY(i, -Math.pow(x / wid, 2) * wid * 0.35 + Math.sin((-z / len) * Math.PI) * len * 0.03)
  }
  g.computeVertexNormals()
  return g
}

function featherTexture() {
  const c = document.createElement('canvas')
  c.width = c.height = 256
  const g = c.getContext('2d')!
  g.fillStyle = '#808080'
  g.fillRect(0, 0, 256, 256)
  // overlapping scallops, a soft plumage relief used as a bump map
  for (let row = 0; row < 18; row++) {
    for (let col = 0; col < 14; col++) {
      const x = col * 20 + (row % 2) * 10
      const y = row * 15
      const grd = g.createRadialGradient(x, y, 1, x, y, 14)
      grd.addColorStop(0, '#9a9a9a')
      grd.addColorStop(0.8, '#7a7a7a')
      grd.addColorStop(1, '#5a5a5a')
      g.fillStyle = grd
      g.beginPath()
      g.arc(x, y, 12, 0, Math.PI)
      g.fill()
    }
  }
  const t = new THREE.CanvasTexture(c)
  t.wrapS = t.wrapT = THREE.RepeatWrapping
  t.repeat.set(3, 3)
  return t
}

function bodyGeometry(scale = 1) {
  const pts = [
    [0.0, -1.0],
    [0.12, -0.92],
    [0.26, -0.7],
    [0.37, -0.4],
    [0.42, -0.05],
    [0.41, 0.25],
    [0.34, 0.52],
    [0.24, 0.74],
    [0.0, 0.86],
  ].map(([r, y]) => new THREE.Vector2(r * scale, y))
  const g = new THREE.LatheGeometry(pts, 40)
  g.rotateX(Math.PI / 2) // lathe axis Y -> Z (forward)
  return g
}

type WingRefs = { arm: THREE.Group; hand: THREE.Group; root: THREE.Group }

function Wing({ side, mats, geos, register }: {
  side: 1 | -1
  mats: Record<string, THREE.Material>
  geos: { prim: THREE.BufferGeometry[]; sec: THREE.BufferGeometry; cov: THREE.BufferGeometry; small: THREE.BufferGeometry }
  register: (r: WingRefs) => void
}) {
  const root = useRef<THREE.Group>(null!)
  const arm = useRef<THREE.Group>(null!)
  const hand = useRef<THREE.Group>(null!)
  const setRefs = () => {
    if (root.current && arm.current && hand.current) register({ root: root.current, arm: arm.current, hand: hand.current })
  }
  const ARM = 0.95
  return (
    <group ref={(g) => { root.current = g!; setRefs() }} position={[0.26 * side, 0.18, 0.18]} scale={[side, 1, 1]}>
      <group ref={(g) => { arm.current = g!; setRefs() }}>
        {/* leading edge */}
        <mesh position={[ARM / 2, 0.01, 0.02]} rotation={[0, 0, Math.PI / 2]} scale={[0.07, ARM / 2, 0.11]} material={mats.sage}>
          <sphereGeometry args={[1, 16, 10]} />
        </mesh>
        {/* secondaries */}
        {Array.from({ length: 9 }).map((_, i) => (
          <mesh key={`s${i}`} geometry={geos.sec} material={i % 2 ? mats.olive : mats.deep} position={[0.06 + i * 0.1, -0.005 - i * 0.001, 0.02]} rotation={[0, -0.05 - i * 0.012, 0]} />
        ))}
        {/* greater coverts in sand, echoing the stripes of the mark */}
        {Array.from({ length: 8 }).map((_, i) => (
          <mesh key={`c${i}`} geometry={geos.cov} material={mats.sand} position={[0.08 + i * 0.105, 0.012, 0.04]} rotation={[0, -0.08, 0]} />
        ))}
        {Array.from({ length: 9 }).map((_, i) => (
          <mesh key={`m${i}`} geometry={geos.small} material={mats.sage} position={[0.04 + i * 0.1, 0.024, 0.07]} rotation={[0, -0.05, 0]} />
        ))}
        <group ref={(g) => { hand.current = g!; setRefs() }} position={[ARM, 0, 0]}>
          <mesh position={[0.32, 0.005, 0.0]} rotation={[0, 0.12, Math.PI / 2]} scale={[0.05, 0.34, 0.08]} material={mats.sage}>
            <sphereGeometry args={[1, 12, 8]} />
          </mesh>
          {geos.prim.map((g, i) => (
            <mesh key={`p${i}`} geometry={g} material={i > 6 ? mats.charcoal : i % 2 ? mats.olive : mats.deep} position={[0.02 + i * 0.07, -0.004 * i, 0.02 - i * 0.012]} rotation={[0, -0.12 - i * 0.13, 0]} />
          ))}
          {Array.from({ length: 6 }).map((_, i) => (
            <mesh key={`hc${i}`} geometry={geos.small} material={mats.sage} position={[0.03 + i * 0.09, 0.02, 0.05]} rotation={[0, -0.25 - i * 0.1, 0]} />
          ))}
        </group>
      </group>
    </group>
  )
}

export const BirdModel = forwardRef<BirdRig>(function BirdModel(_, ref) {
  const head = useRef<THREE.Group>(null!)
  const tail = useRef<THREE.Group>(null!)
  const legs = useRef<THREE.Group>(null!)
  const body = useRef<THREE.Group>(null!)
  const wings = useRef<WingRefs[]>([])

  const { mats, geos } = useMemo(() => {
    const bump = featherTexture()
    const std = (color: string, extra: Partial<THREE.MeshStandardMaterialParameters> = {}) =>
      new THREE.MeshStandardMaterial({ color, roughness: 0.78, metalness: 0, side: THREE.DoubleSide, ...extra })
    const mats = {
      sage: std(C.sage, { bumpMap: bump, bumpScale: 0.6 }),
      olive: std(C.olive),
      deep: std(C.deep),
      sand: std(C.sand, { roughness: 0.7 }),
      ivory: std(C.ivory, { bumpMap: bump, bumpScale: 0.4 }),
      terracotta: std(C.terracotta),
      charcoal: std(C.charcoal, { roughness: 0.5 }),
      eye: new THREE.MeshStandardMaterial({ color: '#111', roughness: 0.08, metalness: 0.2 }),
      body: std(C.sage, { bumpMap: bump, bumpScale: 0.9, side: THREE.FrontSide }),
      belly: std(C.ivory, { bumpMap: bump, bumpScale: 0.5, side: THREE.FrontSide }),
    }
    const geos = {
      prim: Array.from({ length: 9 }).map((_, i) => featherGeometry(0.62 + Math.sin((i / 8) * Math.PI) * 0.22 - i * 0.02, 0.14)),
      sec: featherGeometry(0.5, 0.15),
      cov: featherGeometry(0.26, 0.13),
      small: featherGeometry(0.15, 0.11),
      tail: featherGeometry(0.85, 0.16),
      body: bodyGeometry(1),
      belly: bodyGeometry(0.96),
    }
    return { mats, geos }
  }, [])

  useImperativeHandle(ref, () => ({
    pose({ phase, amp, fold, headYaw, headPitch, tail: tailPitch, t }) {
      const s = Math.sin(phase)
      const lag = Math.sin(phase - 0.9)
      const open = 1 - fold
      for (const w of wings.current) {
        if (!w) continue
        // downstroke is powerful, upstroke folds the hand inward slightly
        w.arm.rotation.z = open * (s * 0.95 * amp + 0.12) + fold * -0.15
        w.hand.rotation.z = open * (lag * 0.7 * amp + Math.min(0, s) * 0.25 * amp) + fold * 0.1
        w.arm.rotation.y = fold * 1.25 + open * Math.max(0, -s) * 0.18 * amp
        w.hand.rotation.y = fold * 0.35 + open * Math.max(0, -lag) * 0.55 * amp
        w.arm.rotation.x = open * Math.cos(phase) * 0.1 * amp
        w.root.position.y = 0.18 - fold * 0.04
      }
      body.current.position.y = -s * 0.045 * amp * open
      head.current.rotation.y = headYaw
      head.current.rotation.x = headPitch + Math.sin(t * 2.1) * 0.03
      head.current.position.y = 0.22 + s * 0.02 * amp
      tail.current.rotation.x = tailPitch + Math.sin(phase + 1.3) * 0.08 * amp
      const fan = 0.85 + amp * 0.3 * open + fold * 0.05
      tail.current.children.forEach((c, i, arr) => {
        c.rotation.y = ((i - (arr.length - 1) / 2) / arr.length) * fan
      })
      legs.current.scale.setScalar(Math.max(0.001, fold))
    },
  }))

  return (
    <group ref={body}>
      <mesh geometry={geos.body} material={mats.body} scale={[1, 0.9, 1]} />
      <mesh geometry={geos.belly} material={mats.belly} position={[0, -0.07, 0.03]} scale={[0.97, 0.82, 0.92]} />
      {/* back mantle feathers */}
      {Array.from({ length: 10 }).map((_, i) => (
        <mesh key={i} geometry={geos.small} material={mats.sage} position={[((i % 2) - 0.5) * 0.16, 0.33 - i * 0.012, 0.36 - Math.floor(i / 2) * 0.17]} rotation={[0.25, ((i % 2) - 0.5) * 0.4, 0]} />
      ))}
      <group ref={head} position={[0, 0.22, 0.74]}>
        <mesh material={mats.body} scale={[0.27, 0.27, 0.3]}>
          <sphereGeometry args={[1, 32, 24]} />
        </mesh>
        <mesh material={mats.belly} position={[0, -0.09, 0.07]} scale={[0.2, 0.17, 0.22]}>
          <sphereGeometry args={[1, 24, 16]} />
        </mesh>
        {/* beak */}
        <mesh material={mats.olive} position={[0, 0.0, 0.36]} rotation={[Math.PI / 2 + 0.05, 0, 0]}>
          <coneGeometry args={[0.055, 0.24, 16]} />
        </mesh>
        {/* ivory eye ring, as in the mark */}
        {[1, -1].map((s) => (
          <group key={s} position={[0.2 * s, 0.07, 0.12]} rotation={[0, 0.9 * s, 0]}>
            <mesh material={mats.ivory}>
              <circleGeometry args={[0.062, 24]} />
            </mesh>
            <mesh material={mats.eye} position={[0, 0, 0.006]}>
              <sphereGeometry args={[0.034, 16, 12]} />
            </mesh>
          </group>
        ))}
      </group>
      <group ref={tail} position={[0, 0.06, -0.84]}>
        {Array.from({ length: 7 }).map((_, i) => (
          <mesh key={i} geometry={geos.tail} material={i === 3 ? mats.deep : i % 2 ? mats.olive : mats.sage} position={[0, i * 0.004, 0]} />
        ))}
      </group>
      <group ref={legs} position={[0, -0.32, 0.12]}>
        {[0.1, -0.1].map((x) => (
          <group key={x} position={[x, 0, 0]}>
            <mesh material={mats.terracotta} position={[0, -0.12, 0]}>
              <cylinderGeometry args={[0.018, 0.014, 0.24, 8]} />
            </mesh>
            {[-0.5, 0, 0.5, Math.PI].map((a) => (
              <mesh key={a} material={mats.terracotta} position={[Math.sin(a) * 0.05, -0.24, Math.cos(a) * 0.05]} rotation={[Math.PI / 2, 0, -a]}>
                <cylinderGeometry args={[0.01, 0.008, 0.11, 6]} />
              </mesh>
            ))}
          </group>
        ))}
      </group>
      {([1, -1] as const).map((side, i) => (
        <Wing key={side} side={side} mats={mats} geos={geos} register={(r) => (wings.current[i] = r)} />
      ))}
    </group>
  )
})
