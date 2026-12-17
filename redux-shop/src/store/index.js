import { configureStore } from "@reduxjs/toolkit";
import cartReducer from "./cartSlice";
import { loadLines, saveLines } from "./storage";
const store = configureStore({
  reducer: { cart: cartReducer },
  preloadedState: { cart: { lines: loadLines() } }
});
store.subscribe(() => saveLines(store.getState().cart.lines));
export {
  store
};
