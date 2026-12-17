import { createSelector } from "@reduxjs/toolkit";
import { products } from "../data/products";
const selectLines = (state) => state.cart.lines;
const selectItems = createSelector(
  [selectLines],
  (lines) => lines.flatMap((line) => {
    const product = products.find((p) => p.id === line.productId);
    return product ? [{ ...line, product }] : [];
  })
);
const selectCount = createSelector(
  [selectItems],
  (items) => items.reduce((sum, item) => sum + item.quantity, 0)
);
const selectSubtotal = createSelector(
  [selectItems],
  (items) => items.reduce((sum, item) => sum + item.quantity * item.product.price, 0)
);
export {
  selectCount,
  selectItems,
  selectLines,
  selectSubtotal
};
