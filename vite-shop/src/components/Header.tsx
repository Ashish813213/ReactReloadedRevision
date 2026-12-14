import { useCart } from '../context/CartContext'

export function Header({ onCartClick }: { onCartClick: () => void }) {
  const { count } = useCart()

  return (
    <header className="site-header">
      <div className="site-header__inner">
        <a className="brand" href="/">
          <span className="brand__mark">◒</span> Northstar <span className="brand__light">Supply</span>
        </a>
        <nav className="site-nav">
          <a href="#shop">Shop</a>
          <a href="#about">About</a>
        </nav>
        <button className="cart-button" onClick={onCartClick}>
          Cart <span className="cart-button__count">{count}</span>
        </button>
      </div>
    </header>
  )
}
