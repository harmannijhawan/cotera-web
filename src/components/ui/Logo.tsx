import logo from '@/assets/cotera-logo-horizontal.png'
import mark from '@/assets/cotera-mark.png'

export function Logo({ className = '' }: { className?: string }) {
  return <img src={logo} alt="COTERA, Grow With Them" className={`h-auto select-none ${className}`} draggable={false} />
}

export function Mark({ className = '' }: { className?: string }) {
  return <img src={mark} alt="" aria-hidden className={`h-auto select-none ${className}`} draggable={false} />
}
