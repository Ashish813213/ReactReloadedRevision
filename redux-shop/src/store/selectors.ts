import { createSelector } from '@reduxjs/toolkit'
import { products } from '../data/products'
import type { CartLine, Product } from '../types'
import type { RootState } from './index'

export type CartItem = CartLine & { product: Product }

// Input selector: the raw cart lines.
export const selectLines = (state: RootState) => state.cart.lines

// Memoized derived selectors: recompute only when `lines` changes.
export const selectItems = createSelector([selectLines], (lines) =>
  lines.flatMap((line) => {
    const product = products.find((p) => p.id === line.productId)
    return product ? [{ ...line, product }] : []
  }),
)

export const selectCount = createSelector([selectItems], (items) =>
  items.reduce((sum, item) => sum + item.quantity, 0),
)

export const selectSubtotal = createSelector([selectItems], (items) =>
  items.reduce((sum, item) => sum + item.quantity * item.product.price, 0),
)
