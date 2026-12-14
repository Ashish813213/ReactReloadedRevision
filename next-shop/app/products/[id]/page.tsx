import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { AddToCartButton } from '@/components/AddToCartButton'
import { getProduct, products } from '@/lib/products'

// Next 15+ params are a Promise, so we await them in the component.
type Props = { params: Promise<{ id: string }> }

// Pre-render all product pages at build time (static site generation).
export function generateStaticParams() {
  return products.map((product) => ({ id: product.id }))
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params
  const product = await getProduct(id)
  return { title: product?.name ?? 'Product not found' }
}

export default async function ProductPage({ params }: Props) {
  const { id } = await params
  const product = await getProduct(id)
  if (!product) notFound()

  return (
    <div className="container detail-page">
      <Link className="back-link" href="/">← Back to shop</Link>
      <div className="detail box">
        <div className="detail__image" style={{ background: product.color }}>{product.emoji}</div>
        <div className="detail__info">
          <span className="product-card__tag">{product.category}</span>
          <h1>{product.name}</h1>
          <p className="muted">{product.description}</p>
          <strong className="price">${product.price.toFixed(2)}</strong>
          <div className="detail__actions">
            <AddToCartButton id={product.id} wide />
            <Link className="button button--ghost" href="/cart">Go to cart</Link>
          </div>
          <p className="muted">This page is a Server Component. Only the button is client-side.</p>
        </div>
      </div>
    </div>
  )
}
