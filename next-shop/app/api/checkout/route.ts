import { NextResponse } from 'next/server'

type OrderBody = {
  name?: string
  email?: string
  lines?: Array<{ productId: string; quantity: number }>
}

// POST /api/checkout — the Vite shop fakes this in the browser.
export async function POST(request: Request) {
  const body: OrderBody = await request.json()

  if (!body.name || !body.email || !body.lines?.length) {
    return NextResponse.json({ error: 'Name, email and at least one item are required.' }, { status: 400 })
  }

  // A real app would save the order to a database and take payment here.
  const orderId = `NS-${Date.now().toString().slice(-6)}`
  return NextResponse.json({ orderId }, { status: 201 })
}
