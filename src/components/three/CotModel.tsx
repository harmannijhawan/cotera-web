import { RoundedBox } from '@react-three/drei'
import { useMemo } from 'react'
import * as THREE from 'three'

export const WOOD: Record<string, { base: string; grain: string; rough: number }> = {
  oak: { base: '#D8B78C', grain: '#B8936A', rough: 0.55 },
  ivory: { base: '#EEE8DC', grain: '#E2DACB', rough: 0.62 },
  walnut: { base: '#7C5B44', grain: '#5A3F2E', rough: 0.48 },
}

function grainTexture(base: string, grain: string) {
  const c = document.createElement('canvas')
  c.width = 512
  c.height = 512
  const g = c.getContext('2d')!
  g.fillStyle = base
  g.fillRect(0, 0, 512, 512)
  let seed = 7
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647)
  for (let i = 0; i < 140; i++) {
    const y0 = rnd() * 512
    g.strokeStyle = grain
    g.globalAlpha = 0.08 + rnd() * 0.22
    g.lineWidth = 0.6 + rnd() * 2.2
    g.beginPath()
    for (let x = 0; x <= 512; x += 16) {
      const y = y0 + Math.sin(x * 0.012 + i) * 6 + Math.sin(x * 0.05 + i * 2) * 1.5
      if (x === 0) g.moveTo(x, y)
      else g.lineTo(x, y)
    }
    g.stroke()
  }
  g.globalAlpha = 1
  const t = new THREE.CanvasTexture(c)
  t.wrapS = t.wrapT = THREE.RepeatWrapping
  t.colorSpace = THREE.SRGBColorSpace
  t.anisotropy = 8
  return t
}

export function CotModel({ finish = 'oak' }: { finish?: string }) {
  const wood = useMemo(() => {
    const w = WOOD[finish] ?? WOOD.oak
    return new THREE.MeshPhysicalMaterial({
      map: grainTexture(w.base, w.grain),
      roughness: w.rough,
      clearcoat: 0.25,
      clearcoatRoughness: 0.6,
      sheen: 0.2,
    })
  }, [finish])
  const linen = useMemo(
    () => new THREE.MeshPhysicalMaterial({ color: '#F6F1E6', roughness: 0.95, sheen: 1, sheenColor: new THREE.Color('#ffffff'), sheenRoughness: 0.8 }),
    [],
  )
  const knit = useMemo(() => new THREE.MeshStandardMaterial({ color: '#E9DDCB', roughness: 1 }), [])
  const sage = useMemo(() => new THREE.MeshStandardMaterial({ color: '#A9B8A4', roughness: 0.95 }), [])

  const L = 2.5
  const W = 1.34
  const H = 1.55
  const railY = [0.42, H - 0.04]
  const spindles = useMemo(() => {
    const out: { pos: [number, number, number] }[] = []
    const stepL = 0.12
    for (let x = -L / 2 + 0.16; x <= L / 2 - 0.15; x += stepL) {
      out.push({ pos: [x, 0, W / 2] }, { pos: [x, 0, -W / 2] })
    }
    for (let z = -W / 2 + 0.16; z <= W / 2 - 0.15; z += stepL) {
      out.push({ pos: [L / 2, 0, z] }, { pos: [-L / 2, 0, z] })
    }
    return out
  }, [])
  const spH = railY[1] - railY[0]

  return (
    <group position={[0, -H / 2, 0]}>
      {/* corner posts with tapered legs */}
      {[
        [L / 2, W / 2],
        [-L / 2, W / 2],
        [L / 2, -W / 2],
        [-L / 2, -W / 2],
      ].map(([x, z]) => (
        <group key={`${x}${z}`} position={[x, 0, z]}>
          <RoundedBox args={[0.12, H - 0.25, 0.12]} radius={0.045} smoothness={4} position={[0, 0.25 + (H - 0.25) / 2, 0]} material={wood} castShadow />
          <mesh position={[0, 0.125, 0]} material={wood} castShadow>
            <cylinderGeometry args={[0.05, 0.035, 0.25, 16]} />
          </mesh>
        </group>
      ))}
      {/* rails */}
      {railY.map((y) => (
        <group key={y} position={[0, y, 0]}>
          <RoundedBox args={[L, 0.08, 0.09]} radius={0.035} smoothness={4} position={[0, 0, W / 2]} material={wood} castShadow />
          <RoundedBox args={[L, 0.08, 0.09]} radius={0.035} smoothness={4} position={[0, 0, -W / 2]} material={wood} castShadow />
          <RoundedBox args={[0.09, 0.08, W]} radius={0.035} smoothness={4} position={[L / 2, 0, 0]} material={wood} castShadow />
          <RoundedBox args={[0.09, 0.08, W]} radius={0.035} smoothness={4} position={[-L / 2, 0, 0]} material={wood} castShadow />
        </group>
      ))}
      {/* softly rounded spindles */}
      {spindles.map((s, i) => (
        <mesh key={i} position={[s.pos[0], railY[0] + spH / 2, s.pos[2]]} material={wood} castShadow>
          <capsuleGeometry args={[0.022, spH - 0.04, 4, 10]} />
        </mesh>
      ))}
      {/* mattress, linen, knit throw */}
      <RoundedBox args={[L - 0.12, 0.2, W - 0.12]} radius={0.07} smoothness={5} position={[0, 0.58, 0]} material={linen} castShadow receiveShadow />
      <RoundedBox args={[0.5, 0.1, 0.32]} radius={0.05} smoothness={4} position={[-0.82, 0.72, 0]} material={linen} />
      <RoundedBox args={[0.9, 0.06, W - 0.2]} radius={0.03} smoothness={3} position={[0.68, 0.71, 0]} material={sage} />
      <RoundedBox args={[0.42, 0.62, 0.05]} radius={0.025} smoothness={3} position={[0.5, H - 0.32, W / 2 + 0.06]} rotation={[0.05, 0, 0]} material={knit} castShadow />
      <RoundedBox args={[0.42, 0.12, 0.2]} radius={0.05} smoothness={3} position={[0.5, H + 0.0, W / 2 - 0.01]} material={knit} />
    </group>
  )
}
