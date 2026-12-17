function Loading() {
  return <div className="container">
      <div className="skeleton skeleton--title" />
      <div className="grid">
        {Array.from({ length: 6 }).map((_, i) => <div className="box skeleton-card" key={i}>
            <div className="skeleton skeleton--image" />
            <div className="skeleton" />
            <div className="skeleton skeleton--short" />
          </div>)}
      </div>
    </div>;
}
export {
  Loading as default
};
