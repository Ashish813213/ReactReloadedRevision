"use client";
function Error({ error, reset }) {
  return <div className="cart-page">
      <div className="box">
        <h1>Something went wrong</h1>
        <p className="muted">{error.message}</p>
        <button className="button" onClick={reset}>Try again</button>
      </div>
    </div>;
}
export {
  Error as default
};
