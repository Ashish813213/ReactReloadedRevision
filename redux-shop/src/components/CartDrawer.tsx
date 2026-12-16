import { useState, type FormEvent } from 'react'
import { useAppDispatch, useAppSelector } from '../store/hooks'
import { clear, decrease, increase, remove } from '../store/cartSlice'
import { selectCount, selectItems, selectSubtotal } from '../store/selectors'

export function CartDrawer({ open, onClose }: { open: boolean; onClose: () => void }) {
  const items = useAppSelector(selectItems)
  const count = useAppSelector(selectCount)
  const subtotal = useAppSelector(selectSubtotal)
  const dispatch = useAppDispatch()

  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [status, setStatus] = useState<'idle' | 'sending' | 'done'>('idle')
  const [orderId, setOrderId] = useState('')

  async function checkout(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!name || !email) return
    setStatus('sending')
    await new Promise((resolve) => setTimeout(resolve, 700))
    setOrderId(`RX-${Date.now().toString().slice(-6)}`)
    setStatus('done')
    dispatch(clear())
  }

  return (
    <>
      {open && <div className="overlay" onClick={onClose} />}
      <aside className={`drawer ${open ? 'drawer--open' : ''}`} aria-hidden={!open}>
        <div className="drawer__header">
          <h2>Your cart ({count})</h2>
          <button className="icon-button" onClick={onClose} aria-label="Close cart">✕</button>
        </div>

        {status === 'done' ? (
          <div className="drawer__body">
            <div className="success">
              <span className="success__icon">✓</span>
              <h3>Order placed!</h3>
              <p>Confirmation number <strong>{orderId}</strong></p>
              <p className="muted">We emailed the receipt to {email}.</p>
              <button className="button" onClick={() => { setStatus('idle'); setName(''); setEmail('') }}>
                Continue shopping
              </button>
            </div>
          </div>
        ) : items.length === 0 ? (
          <div className="drawer__body empty">
            <span>🛒</span>
            <p>Your cart is empty.</p>
          </div>
        ) : (
          <>
            <div className="drawer__body">
              {items.map((item) => (
                <div className="cart-line" key={item.productId}>
                  <div className="cart-line__image" style={{ background: item.product.color }}>
                    {item.product.emoji}
                  </div>
                  <div className="cart-line__info">
                    <strong>{item.product.name}</strong>
                    <span className="muted">${item.product.price.toFixed(2)}</span>
                    <div className="quantity">
                      <button onClick={() => dispatch(decrease(item.productId))} aria-label="Decrease">−</button>
                      <span>{item.quantity}</span>
                      <button onClick={() => dispatch(increase(item.productId))} aria-label="Increase">+</button>
                    </div>
                  </div>
                  <div className="cart-line__right">
                    <strong>${(item.quantity * item.product.price).toFixed(2)}</strong>
                    <button className="text-button" onClick={() => dispatch(remove(item.productId))}>Remove</button>
                  </div>
                </div>
              ))}
            </div>
            <form className="checkout" onSubmit={checkout}>
              <div className="checkout__total">
                <span>Subtotal</span>
                <strong>${subtotal.toFixed(2)}</strong>
              </div>
              <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Your name" required />
              <input value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email" type="email" required />
              <button className="button button--wide" disabled={status === 'sending'}>
                {status === 'sending' ? 'Processing…' : `Checkout · $${subtotal.toFixed(2)}`}
              </button>
            </form>
          </>
        )}
      </aside>
    </>
  )
}
