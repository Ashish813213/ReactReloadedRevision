import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useReducer
} from "react";
import { products } from "../data/products";
function reducer(state, action) {
  switch (action.type) {
    case "add": {
      const found = state.lines.find((line) => line.productId === action.id);
      return {
        lines: found ? state.lines.map(
          (line) => line.productId === action.id ? { ...line, quantity: line.quantity + 1 } : line
        ) : [...state.lines, { productId: action.id, quantity: 1 }]
      };
    }
    case "increase":
      return {
        lines: state.lines.map(
          (line) => line.productId === action.id ? { ...line, quantity: line.quantity + 1 } : line
        )
      };
    case "decrease":
      return {
        lines: state.lines.map(
          (line) => line.productId === action.id ? { ...line, quantity: line.quantity - 1 } : line
        ).filter((line) => line.quantity > 0)
      };
    case "remove":
      return { lines: state.lines.filter((line) => line.productId !== action.id) };
    case "clear":
      return { lines: [] };
    case "hydrate":
      return { lines: action.lines };
  }
}
const STORAGE_KEY = "vite-shop-cart";
function load(_) {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return { lines: [] };
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return { lines: [] };
    const lines = parsed.filter(
      (item) => typeof item === "object" && item !== null && "productId" in item && "quantity" in item && typeof item.productId === "string" && typeof item.quantity === "number"
    );
    return { lines };
  } catch {
    return { lines: [] };
  }
}
const CartContext = createContext(null);
function CartProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, null, load);
  useEffect(() => {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state.lines));
  }, [state.lines]);
  const value = useMemo(() => {
    const items = state.lines.flatMap((line) => {
      const product = products.find((p) => p.id === line.productId);
      return product ? [{ ...line, product }] : [];
    });
    return {
      items,
      count: items.reduce((sum, line) => sum + line.quantity, 0),
      subtotal: items.reduce((sum, line) => sum + line.quantity * line.product.price, 0),
      add: (id) => dispatch({ type: "add", id }),
      increase: (id) => dispatch({ type: "increase", id }),
      decrease: (id) => dispatch({ type: "decrease", id }),
      remove: (id) => dispatch({ type: "remove", id }),
      clear: () => dispatch({ type: "clear" })
    };
  }, [state.lines]);
  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}
function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used inside <CartProvider>");
  return ctx;
}
export {
  CartProvider,
  useCart
};
