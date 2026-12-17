"use client";
import { useState } from "react";
import Link from "next/link";
import { useCart } from "@/components/CartProvider";
function CartView() {
  const { items, count, subtotal, increase, decrease, remove, clear } = useCart();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState("idle");
  const [orderId, setOrderId] = useState("");
  async function checkout(event) {
    event.preventDefault();
    setStatus("sending");
    const response = await fetch("/api/checkout", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name,
        email,
        lines: items.map((item) => ({ productId: item.productId, quantity: item.quantity }))
      })
    });
    const data = await response.json();
    if (!response.ok || !data.orderId) {
      setStatus("error");
      return;
    }
    setOrderId(data.orderId);
    setStatus("done");
    clear();
  }
  if (status === "done") {
    return <div className="cart-page">
        <div className="success box">
          <span className="success__icon">✓</span>
          <h1>Order placed!</h1>
          <p>Confirmation number <strong>{orderId}</strong></p>
          <p className="muted">We emailed the receipt to {email}.</p>
          <Link className="button" href="/">Continue shopping</Link>
        </div>
      </div>;
  }
  if (items.length === 0) {
    return <div className="cart-page">
        <div className="empty box">
          <h1>Your cart is empty</h1>
          <p className="muted">Add something from the shop to see it here.</p>
          <Link className="button" href="/">Browse products</Link>
        </div>
      </div>;
  }
  return <div className="cart-page">
      <h1>Your cart <span className="muted">({count} items)</span></h1>
      <div className="cart-layout">
        <div className="box">
          {items.map((item) => <div className="cart-line" key={item.productId}>
              <div className="cart-line__image" style={{ background: item.product.color }}>
                {item.product.emoji}
              </div>
              <div className="cart-line__info">
                <Link href={`/products/${item.productId}`}><strong>{item.product.name}</strong></Link>
                <span className="muted">${item.product.price.toFixed(2)}</span>
                <div className="quantity">
                  <button onClick={() => decrease(item.productId)} aria-label="Decrease">−</button>
                  <span>{item.quantity}</span>
                  <button onClick={() => increase(item.productId)} aria-label="Increase">+</button>
                </div>
              </div>
              <div className="cart-line__right">
                <strong>${(item.product.price * item.quantity).toFixed(2)}</strong>
                <button className="text-button" onClick={() => remove(item.productId)}>Remove</button>
              </div>
            </div>)}
        </div>

        <form className="box checkout-box" onSubmit={checkout}>
          <h2>Order summary</h2>
          <div className="checkout__total"><span>Subtotal</span><strong>${subtotal.toFixed(2)}</strong></div>
          <div className="checkout__total"><span>Shipping</span><strong>Free</strong></div>
          <hr />
          <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Your name" required />
          <input value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email" type="email" required />
          {status === "error" && <p className="error-text">Could not place the order. Check your details.</p>}
          <button className="button button--wide" disabled={status === "sending"}>
            {status === "sending" ? "Processing\u2026" : `Checkout \xB7 $${subtotal.toFixed(2)}`}
          </button>
          <p className="muted">Demo API — no payment is taken.</p>
        </form>
      </div>
    </div>;
}
export {
  CartView
};
