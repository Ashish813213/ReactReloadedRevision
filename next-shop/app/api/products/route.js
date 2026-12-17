import { NextResponse } from "next/server";
import { getProducts } from "@/lib/products";
async function GET(request) {
  const category = new URL(request.url).searchParams.get("category") ?? void 0;
  const products = await getProducts(category);
  return NextResponse.json({ products });
}
export {
  GET
};
