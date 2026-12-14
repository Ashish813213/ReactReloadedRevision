'use client'

// Error boundaries are Client Components. `reset` re-renders the segment.
type ErrorProps = { error: Error & { digest?: string }; reset: () => void }

export default function Error({ error, reset }: ErrorProps) {
  return (
    <div className="cart-page">
      <div className="box">
        <h1>Something went wrong</h1>
        <p className="muted">{error.message}</p>
        <button className="button" onClick={reset}>Try again</button>
      </div>
    </div>
  )
}
