import type { Metadata } from 'next'
import { CartView } from '@/components/CartView'

export const metadata: Metadata = { title: 'Your cart' }

// The page itself is a Server Component; CartView is the client island.
export default function CartPage() {
  return <CartView />
}
