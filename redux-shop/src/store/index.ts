import { configureStore } from '@reduxjs/toolkit'
import cartReducer from './cartSlice'
import { loadLines, saveLines } from './storage'

// preloadedState hydrates the store before the first render — no "flash of
// empty cart" and no hydrate action needed on mount.
export const store = configureStore({
  reducer: { cart: cartReducer },
  preloadedState: { cart: { lines: loadLines() } },
})

store.subscribe(() => saveLines(store.getState().cart.lines))

// Inferred types — never write state/action interfaces by hand.
export type RootState = ReturnType<typeof store.getState>
export type AppDispatch = typeof store.dispatch
