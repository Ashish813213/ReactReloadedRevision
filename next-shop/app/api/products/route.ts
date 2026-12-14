import { NextResponse } from 'next/server'
import { getProducts } from '@/lib/products'

// GET /api/products?category=books — a real HTTP endpoint.
export async function GET(request: Request) {
  const category = new URL(request.url).searchParams.get('category') ?? undefined
  const products = await getProducts(category)
  return NextResponse.json({ products })
}
