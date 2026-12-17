import { createSlice } from "@reduxjs/toolkit";
const initialState = { lines: [] };
const cartSlice = createSlice({
  name: "cart",
  initialState,
  reducers: {
    add: (state, action) => {
      const line = state.lines.find((item) => item.productId === action.payload);
      if (line) line.quantity += 1;
      else state.lines.push({ productId: action.payload, quantity: 1 });
    },
    increase: (state, action) => {
      const line = state.lines.find((item) => item.productId === action.payload);
      if (line) line.quantity += 1;
    },
    decrease: (state, action) => {
      const line = state.lines.find((item) => item.productId === action.payload);
      if (line) line.quantity -= 1;
      state.lines = state.lines.filter((item) => item.quantity > 0);
    },
    remove: (state, action) => {
      state.lines = state.lines.filter((item) => item.productId !== action.payload);
    },
    clear: (state) => {
      state.lines = [];
    },
    hydrate: (state, action) => {
      state.lines = action.payload;
    }
  }
});
export const { add, increase, decrease, remove, clear, hydrate } = cartSlice.actions
export const cartReducer = cartSlice.reducer
export default cartReducer
