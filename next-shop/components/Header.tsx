'use client'

// usePathname and the cart count need the browser, so this is a Client Component.
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useCart } from '@/components/CartProvider'

export function Header() {
  const { count } = useCart()
  const pathname = usePathname()

  return (
    <header className="site-header">
      <div className="site-header__inner">
        <Link className="brand" href="/">
          <span className="brand__mark">◒</span> Northstar <span className="brand__light">Supply</span>
        </Link>
        <nav className="site-nav">
          <Link href="/" className={pathname === '/' ? 'active' : ''}>Shop</Link>
          <Link href="/cart" className={pathname === '/cart' ? 'active' : ''}>Cart</Link>
        </nav>
        <Link className="cart-button" href="/cart">
          Cart <span className="cart-button__count">{count}</span>
        </Link>
      </div>
    </header>
  )
}
