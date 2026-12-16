import type { CartLine } from '../types'

const KEY = 'redux-shop-cart'

// Redux does not persist anything by default. This is the entire "persistence
// middleware" for this small app — good enough to study, swap for
// redux-persist in a real project.
export function loadLines(): CartLine[] {
  try {
    const raw = localStorage.getItem(KEY)
    if (!raw) return []
    const parsed: unknown = JSON.parse(raw)
    if (!Array.isArray(parsed)) return []
    return parsed.filter(
      (item): item is CartLine =>
        typeof item === 'object' && item !== null &&
        'productId' in item && 'quantity' in item &&
        typeof item.productId === 'string' && typeof item.quantity === 'number',
    )
  } catch {
    return []
  }
}

export function saveLines(lines: CartLine[]): void {
  localStorage.setItem(KEY, JSON.stringify(lines))
}
