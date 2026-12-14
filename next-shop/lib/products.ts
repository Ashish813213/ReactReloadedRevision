// Same catalog as the Vite shop. Here it can be used directly by Server
// Components (no useEffect, no client state) and by Route Handlers.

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

export const products: Product[] = [
  { id: 'p1', name: 'Wireless Headphones', category: 'electronics', price: 129.99, description: 'Over-ear, noise cancelling, 30h battery.', emoji: '🎧', color: '#0ea5e9' },
  { id: 'p2', name: 'Mechanical Keyboard', category: 'electronics', price: 89.00, description: 'Compact 65% layout with hot-swappable keys.', emoji: '⌨️', color: '#8b5cf6' },
  { id: 'p3', name: 'Cotton Hoodie', category: 'clothing', price: 49.50, description: 'Heavyweight organic cotton, unisex fit.', emoji: '🧥', color: '#f59e0b' },
  { id: 'p4', name: 'Canvas Sneakers', category: 'clothing', price: 64.00, description: 'Everyday low-tops with a recycled sole.', emoji: '👟', color: '#10b981' },
  { id: 'p5', name: 'Ceramic Mug', category: 'home', price: 18.00, description: 'Hand-glazed stoneware, holds 350ml.', emoji: '☕', color: '#ef4444' },
  { id: 'p6', name: 'Desk Lamp', category: 'home', price: 74.95, description: 'Warm-to-cool dimmable LED with a USB port.', emoji: '💡', color: '#eab308' },
  { id: 'p7', name: 'Clean Code', category: 'books', price: 31.20, description: 'A handbook of agile software craftsmanship.', emoji: '📘', color: '#3b82f6' },
  { id: 'p8', name: 'Design Patterns', category: 'books', price: 38.00, description: 'Elements of reusable object-oriented software.', emoji: '📗', color: '#22c55e' },
]

export const categories: Array<Category | 'all'> = ['all', 'electronics', 'clothing', 'home', 'books']

// Stand-in for a database call. These are awaited inside Server Components.
export async function getProducts(category?: string): Promise<Product[]> {
  await new Promise((resolve) => setTimeout(resolve, 120))
  if (!category || category === 'all') return products
  return products.filter((product) => product.category === category)
}

export async function getProduct(id: string): Promise<Product | undefined> {
  await new Promise((resolve) => setTimeout(resolve, 80))
  return products.find((product) => product.id === id)
}
