import { useState } from 'react'
import { Header } from './components/Header'
import { ProductCard } from './components/ProductCard'
import { CartDrawer } from './components/CartDrawer'
import { categories, products } from './data/products'
import type { Category, Product } from './types'

export default function App() {
  // Only local UI state stays in the component. Cart state lives in Redux.
  const [category, setCategory] = useState<Category | 'all'>('all')
  const [query, setQuery] = useState('')
  const [cartOpen, setCartOpen] = useState(false)
  const [selected, setSelected] = useState<Product | null>(null)

  const visible = products.filter((product) =>
    (category === 'all' || product.category === category) &&
    product.name.toLowerCase().includes(query.toLowerCase()),
  )

  return (
    <>
      <Header onCartClick={() => setCartOpen(true)} />

      <section className="hero">
        <div className="hero__inner">
          <span className="eyebrow">Small things, well made</span>
          <h1>Everyday gear,<br />chosen carefully.</h1>
          <p>Eight useful things. The same shop as the other folders — this one uses Redux Toolkit.</p>
          <a className="button" href="#shop">Browse the shop</a>
        </div>
      </section>

      <main id="shop" className="container">
        <div className="toolbar">
          <div className="filters">
            {categories.map((c) => (
              <button
                key={c}
                className={`chip ${category === c ? 'chip--active' : ''}`}
                onClick={() => setCategory(c)}
              >
                {c}
              </button>
            ))}
          </div>
          <input
            className="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search products…"
          />
        </div>

        <div className="grid">
          {visible.map((product) => (
            <ProductCard key={product.id} product={product} onDetails={setSelected} />
          ))}
        </div>
        {visible.length === 0 && <p className="no-results">No products match that search.</p>}
      </main>

      <footer id="about" className="footer">
        <span>Northstar Supply — a study project.</span>
        <span>Redux Toolkit · React 19 · TypeScript</span>
      </footer>

      <CartDrawer open={cartOpen} onClose={() => setCartOpen(false)} />

      {selected && (
        <div className="overlay overlay--modal" onClick={() => setSelected(null)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <button className="icon-button modal__close" onClick={() => setSelected(null)}>✕</button>
            <div className="modal__image" style={{ background: selected.color }}>{selected.emoji}</div>
            <span className="product-card__tag">{selected.category}</span>
            <h2>{selected.name}</h2>
            <p className="muted">{selected.description}</p>
            <strong className="price">${selected.price.toFixed(2)}</strong>
          </div>
        </div>
      )}
    </>
  )
}
