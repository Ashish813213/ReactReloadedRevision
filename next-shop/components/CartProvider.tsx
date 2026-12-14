'use client'

// This is the SAME cart logic as vite-shop/src/context/CartContext.tsx.
// The only difference is the directive above: in Next.js, anything using
// state/effects/context must be a Client Component.
import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useReducer,
  type ReactNode,
} from 'react'
import { products, type Product } from '@/lib/products'

type CartLine = { productId: string; quantity: number }
type State = { lines: CartLine[] }

type Action =
  | { type: 'add'; id: string }
  | { type: 'increase'; id: string }
  | { type: 'decrease'; id: string }
  | { type: 'remove'; id: string }
  | { type: 'clear' }

function reducer(state: State, action: Action): State {
  switch (action.type) {
    case 'add': {
      const found = state.lines.find((line) => line.productId === action.id)
      return {
        lines: found
          ? state.lines.map((line) =>
              line.productId === action.id ? { ...line, quantity: line.quantity + 1 } : line,
            )
          : [...state.lines, { productId: action.id, quantity: 1 }],
      }
    }
    case 'increase':
      return { lines: state.lines.map((line) => line.productId === action.id ? { ...line, quantity: line.quantity + 1 } : line) }
    case 'decrease':
      return { lines: state.lines.map((line) => line.productId === action.id ? { ...line, quantity: line.quantity - 1 } : line).filter((line) => line.quantity > 0) }
    case 'remove':
      return { lines: state.lines.filter((line) => line.productId !== action.id) }
    case 'clear':
      return { lines: [] }
  }
}

const STORAGE_KEY = 'next-shop-cart'

function load(_: null): State {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) return { lines: [] }
    const parsed: unknown = JSON.parse(raw)
    if (!Array.isArray(parsed)) return { lines: [] }
    return {
      lines: parsed.filter(
        (item): item is CartLine =>
          typeof item === 'object' && item !== null && 'productId' in item && 'quantity' in item &&
          typeof item.productId === 'string' && typeof item.quantity === 'number',
      ),
    }
  } catch {
    return { lines: [] }
  }
}

export type CartItem = CartLine & { product: Product }

type CartValue = {
  items: CartItem[]
  count: number
  subtotal: number
  add: (id: string) => void
  increase: (id: string) => void
  decrease: (id: string) => void
  remove: (id: string) => void
  clear: () => void
}

const CartContext = createContext<CartValue | null>(null)

export function CartProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, null, load)

  useEffect(() => {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state.lines))
  }, [state.lines])

  const value = useMemo<CartValue>(() => {
    const items = state.lines.flatMap((line) => {
      const product = products.find((p) => p.id === line.productId)
      return product ? [{ ...line, product }] : []
    })
    return {
      items,
      count: items.reduce((sum, line) => sum + line.quantity, 0),
      subtotal: items.reduce((sum, line) => sum + line.quantity * line.product.price, 0),
      add: (id) => dispatch({ type: 'add', id }),
      increase: (id) => dispatch({ type: 'increase', id }),
      decrease: (id) => dispatch({ type: 'decrease', id }),
      remove: (id) => dispatch({ type: 'remove', id }),
      clear: () => dispatch({ type: 'clear' }),
    }
  }, [state.lines])

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>
}

export function useCart(): CartValue {
  const ctx = useContext(CartContext)
  if (!ctx) throw new Error('useCart must be used inside <CartProvider>')
  return ctx
}
