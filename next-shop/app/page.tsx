import Link from 'next/link'
import { ProductCard } from '@/components/ProductCard'
import { categories, getProducts } from '@/lib/products'

// In the Vite shop the filter was useState. Here the URL is the state:
// /?category=books is shareable and works without JavaScript.
type HomeProps = { searchParams: Promise<{ category?: string }> }

export default async function Home({ searchParams }: HomeProps) {
  const { category = 'all' } = await searchParams
  const products = await getProducts(category)

  return (
    <>
      <section className="hero">
        <div className="hero__inner">
          <span className="eyebrow">Small things, well made</span>
          <h1>Everyday gear,<br />chosen carefully.</h1>
          <p>Eight useful things. One tiny shop. Same app as the Vite version — different architecture.</p>
          <Link className="button" href="#shop">Browse the shop</Link>
        </div>
      </section>

      <div id="shop" className="container">
        <div className="toolbar">
          <div className="filters">
            {categories.map((c) => (
              <Link
                key={c}
                href={c === 'all' ? '/' : `/?category=${c}`}
                className={`chip ${category === c ? 'chip--active' : ''}`}
              >
                {c}
              </Link>
            ))}
          </div>
          <span className="muted">Filter by URL — no client state</span>
        </div>

        <div className="grid">
          {products.map((product) => <ProductCard key={product.id} product={product} />)}
        </div>
      </div>
    </>
  )
}
