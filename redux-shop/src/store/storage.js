const KEY = "redux-shop-cart";
function loadLines() {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item) => typeof item === "object" && item !== null && "productId" in item && "quantity" in item && typeof item.productId === "string" && typeof item.quantity === "number"
    );
  } catch {
    return [];
  }
}
function saveLines(lines) {
  localStorage.setItem(KEY, JSON.stringify(lines));
}
export {
  loadLines,
  saveLines
};
