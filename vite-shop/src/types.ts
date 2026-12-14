// Shared types for the whole app. TypeScript catches typos at compile time.
export type Category = 'electronics' | 'clothing' | 'home' | 'books'

export type Product = {
  id: string
  name: string
  category: Category
  price: number
  description: string
  emoji: string
  color: string
}

// The cart stores only ids + quantities. Product details come from the catalog,
// so prices can never be tampered with from the client.
export type CartLine = {
  productId: string
  quantity: number
}
