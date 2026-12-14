// No 'use client' — this renders on the server and ships no JS.
// It imports a Client Component (AddToCartButton) for the one interactive bit.
import Link from 'next/link'
import { AddToCartButton } from '@/components/AddToCartButton'
import type { Product } from '@/lib/products'

export function ProductCard({ product }: { product: Product }) {
  return (
    <article className="product-card">
      <Link href={`/products/${product.id}`} className="product-card__image" style={{ background: product.color }}>
        <span>{product.emoji}</span>
        <span className="product-card__tag">{product.category}</span>
      </Link>
      <div className="product-card__body">
        <h3><Link href={`/products/${product.id}`}>{product.name}</Link></h3>
        <p className="product-card__description">{product.description}</p>
        <div className="product-card__footer">
          <strong className="price">${product.price.toFixed(2)}</strong>
          <div className="product-card__actions">
            <Link className="button button--ghost" href={`/products/${product.id}`}>Details</Link>
            <AddToCartButton id={product.id} />
          </div>
        </div>
      </div>
    </article>
  )
}
