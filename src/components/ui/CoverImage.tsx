import { useLayoutEffect, useRef, useState, type ReactNode } from 'react'

/**
 * Renders an image with object-fit: cover semantics, but as an explicitly sized box,
 * so children positioned in % land on exact spots of the photograph at any viewport.
 */
export function CoverImage({
  src,
  aspect,
  focus = [0.5, 0.5],
  className = '',
  imgClassName = '',
  boxRef,
  children,
  alt = '',
}: {
  src: string
  aspect: number
  focus?: [number, number]
  className?: string
  imgClassName?: string
  boxRef?: React.Ref<HTMLDivElement>
  children?: ReactNode
  alt?: string
}) {
  const wrap = useRef<HTMLDivElement>(null)
  const [box, setBox] = useState({ w: 0, h: 0, l: 0, t: 0 })
  useLayoutEffect(() => {
    const el = wrap.current!
    const calc = () => {
      const W = el.clientWidth
      const H = el.clientHeight
      let w = W
      let h = W / aspect
      if (h < H) {
        h = H
        w = H * aspect
      }
      setBox({ w, h, l: (W - w) * focus[0], t: (H - h) * focus[1] })
    }
    calc()
    const ro = new ResizeObserver(calc)
    ro.observe(el)
    return () => ro.disconnect()
  }, [aspect, focus[0], focus[1]])
  return (
    <div ref={wrap} className={`absolute inset-0 overflow-hidden ${className}`}>
      <div ref={boxRef} className="absolute will-change-transform" style={{ width: box.w, height: box.h, left: box.l, top: box.t }}>
        <img src={src} alt={alt} className={`absolute inset-0 h-full w-full ${imgClassName}`} draggable={false} />
        {children}
      </div>
    </div>
  )
}

/** An invisible bird landing / waypoint marker placed in % of a CoverImage. */
export function BirdSpot({ x, y, mode = 'perch', trigger, at, face, z }: { x: number; y: number; mode?: string; trigger?: string; at?: number; face?: string; z?: number }) {
  return (
    <span
      aria-hidden
      className="pointer-events-none absolute h-px w-px"
      style={{ left: `${x * 100}%`, top: `${y * 100}%` }}
      data-bird={mode}
      data-trigger={trigger}
      data-at={at}
      data-face={face}
      data-z={z}
    />
  )
}
