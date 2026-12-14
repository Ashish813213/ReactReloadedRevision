'use client'

// A tiny client island. The product card around it can stay a Server
// Component because only this button needs interactivity.
import { useCart } from '@/components/CartProvider'

export function AddToCartButton({ id, wide = false }: { id: string; wide?: boolean }) {
  const { add } = useCart()
  return (
    <button className={wide ? 'button button--wide' : 'button'} onClick={() => add(id)}>
      Add to cart
    </button>
  )
}
