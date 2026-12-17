import { NextResponse } from "next/server";
async function POST(request) {
  const body = await request.json();
  if (!body.name || !body.email || !body.lines?.length) {
    return NextResponse.json({ error: "Name, email and at least one item are required." }, { status: 400 });
  }
  const orderId = `NS-${Date.now().toString().slice(-6)}`;
  return NextResponse.json({ orderId }, { status: 201 });
}
export {
  POST
};
