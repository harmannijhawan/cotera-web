import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react'
import { PRODUCTS, type Product } from '@/data/products'

export type CartLine = { key: string; product: Product; finishId: string; qty: number }

type Store = {
  lines: CartLine[]
  count: number
  subtotal: number
  add: (product: Product, finishId?: string, qty?: number) => void
  setQty: (key: string, qty: number) => void
  remove: (key: string) => void
  cartOpen: boolean
  setCartOpen: (v: boolean) => void
  searchOpen: boolean
  setSearchOpen: (v: boolean) => void
  activeProduct: Product | null
  openProduct: (id: string | null) => void
  toast: string | null
}

const Ctx = createContext<Store | null>(null)

export function StoreProvider({ children }: { children: ReactNode }) {
  const [lines, setLines] = useState<CartLine[]>([])
  const [cartOpen, setCartOpen] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)
  const [activeId, setActiveId] = useState<string | null>(null)
  const [toast, setToast] = useState<string | null>(null)

  const add = useCallback((product: Product, finishId = product.finishes[0].id, qty = 1) => {
    const key = `${product.id}:${finishId}`
    setLines((prev) => {
      const hit = prev.find((l) => l.key === key)
      if (hit) return prev.map((l) => (l.key === key ? { ...l, qty: Math.min(9, l.qty + qty) } : l))
      return [...prev, { key, product, finishId, qty }]
    })
    setToast(`${product.name} added to your bag`)
    window.setTimeout(() => setToast(null), 2400)
    setCartOpen(true)
  }, [])

  const setQty = useCallback((key: string, qty: number) => {
    setLines((prev) =>
      qty <= 0 ? prev.filter((l) => l.key !== key) : prev.map((l) => (l.key === key ? { ...l, qty: Math.min(9, qty) } : l)),
    )
  }, [])

  const remove = useCallback((key: string) => setLines((prev) => prev.filter((l) => l.key !== key)), [])

  const value = useMemo<Store>(
    () => ({
      lines,
      count: lines.reduce((a, l) => a + l.qty, 0),
      subtotal: lines.reduce((a, l) => a + l.qty * l.product.price, 0),
      add,
      setQty,
      remove,
      cartOpen,
      setCartOpen,
      searchOpen,
      setSearchOpen,
      activeProduct: PRODUCTS.find((p) => p.id === activeId) ?? null,
      openProduct: setActiveId,
      toast,
    }),
    [lines, add, setQty, remove, cartOpen, searchOpen, activeId, toast],
  )

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

export function useStore() {
  const v = useContext(Ctx)
  if (!v) throw new Error('useStore outside StoreProvider')
  return v
}
