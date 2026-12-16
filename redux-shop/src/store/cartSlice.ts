import { createSlice, type PayloadAction } from '@reduxjs/toolkit'
import type { CartLine } from '../types'

export type CartState = { lines: CartLine[] }

const initialState: CartState = { lines: [] }

// One slice owns all cart transitions. Reducers look mutable but Immer
// turns these into immutable updates behind the scenes.
const cartSlice = createSlice({
  name: 'cart',
  initialState,
  reducers: {
    add: (state, action: PayloadAction<string>) => {
      const line = state.lines.find((item) => item.productId === action.payload)
      if (line) line.quantity += 1
      else state.lines.push({ productId: action.payload, quantity: 1 })
    },
    increase: (state, action: PayloadAction<string>) => {
      const line = state.lines.find((item) => item.productId === action.payload)
      if (line) line.quantity += 1
    },
    decrease: (state, action: PayloadAction<string>) => {
      const line = state.lines.find((item) => item.productId === action.payload)
      if (line) line.quantity -= 1
      state.lines = state.lines.filter((item) => item.quantity > 0)
    },
    remove: (state, action: PayloadAction<string>) => {
      state.lines = state.lines.filter((item) => item.productId !== action.payload)
    },
    clear: (state) => {
      state.lines = []
    },
    hydrate: (state, action: PayloadAction<CartLine[]>) => {
      state.lines = action.payload
    },
  },
})

export const { add, increase, decrease, remove, clear, hydrate } = cartSlice.actions
export default cartSlice.reducer
