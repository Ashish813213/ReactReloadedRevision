"use client";
import { useCart } from "@/components/CartProvider";
function AddToCartButton({ id, wide = false }) {
  const { add } = useCart();
  return <button className={wide ? "button button--wide" : "button"} onClick={() => add(id)}>
      Add to cart
    </button>;
}
export {
  AddToCartButton
};
