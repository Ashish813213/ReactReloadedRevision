import { useAppDispatch } from '../store/hooks'
import { add } from '../store/cartSlice'
import type { Product } from '../types'

// Compare with vite-shop/ProductCard: there we called useCart().add(id)
// from Context; here we dispatch a plain action to the global store.
export function ProductCard({
  product,
  onDetails,
}: {
  product: Product
  onDetails: (product: Product) => void
}) {
  const dispatch = useAppDispatch()

  return (
    <article className="product-card">
      <div className="product-card__image" style={{ background: product.color }}>
        <span>{product.emoji}</span>
        <span className="product-card__tag">{product.category}</span>
      </div>
      <div className="product-card__body">
        <h3>{product.name}</h3>
        <p className="product-card__description">{product.description}</p>
        <div className="product-card__footer">
          <strong className="price">${product.price.toFixed(2)}</strong>
          <div className="product-card__actions">
            <button className="button button--ghost" onClick={() => onDetails(product)}>
              Details
            </button>
            <button className="button" onClick={() => dispatch(add(product.id))}>
              Add to cart
            </button>
          </div>
        </div>
      </div>
    </article>
  )
}
