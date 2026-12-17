const products = [
  { id: "p1", name: "Wireless Headphones", category: "electronics", price: 129.99, description: "Over-ear, noise cancelling, 30h battery.", emoji: "\u{1F3A7}", color: "#0ea5e9" },
  { id: "p2", name: "Mechanical Keyboard", category: "electronics", price: 89, description: "Compact 65% layout with hot-swappable keys.", emoji: "\u2328\uFE0F", color: "#8b5cf6" },
  { id: "p3", name: "Cotton Hoodie", category: "clothing", price: 49.5, description: "Heavyweight organic cotton, unisex fit.", emoji: "\u{1F9E5}", color: "#f59e0b" },
  { id: "p4", name: "Canvas Sneakers", category: "clothing", price: 64, description: "Everyday low-tops with a recycled sole.", emoji: "\u{1F45F}", color: "#10b981" },
  { id: "p5", name: "Ceramic Mug", category: "home", price: 18, description: "Hand-glazed stoneware, holds 350ml.", emoji: "\u2615", color: "#ef4444" },
  { id: "p6", name: "Desk Lamp", category: "home", price: 74.95, description: "Warm-to-cool dimmable LED with a USB port.", emoji: "\u{1F4A1}", color: "#eab308" },
  { id: "p7", name: "Clean Code", category: "books", price: 31.2, description: "A handbook of agile software craftsmanship.", emoji: "\u{1F4D8}", color: "#3b82f6" },
  { id: "p8", name: "Design Patterns", category: "books", price: 38, description: "Elements of reusable object-oriented software.", emoji: "\u{1F4D7}", color: "#22c55e" }
];
const categories = ["all", "electronics", "clothing", "home", "books"];
async function getProducts(category) {
  await new Promise((resolve) => setTimeout(resolve, 120));
  if (!category || category === "all") return products;
  return products.filter((product) => product.category === category);
}
async function getProduct(id) {
  await new Promise((resolve) => setTimeout(resolve, 80));
  return products.find((product) => product.id === id);
}
export {
  categories,
  getProduct,
  getProducts,
  products
};
