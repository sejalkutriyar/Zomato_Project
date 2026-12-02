export function TableSkeleton({ rows = 4 }) {
  return (
    <div className="table-skeleton" aria-label="Loading orders" role="status">
      {Array.from({ length: rows }, (_, index) => (
        <div className="skeleton-row" key={index}>
          <span className="skeleton skeleton-line w-20" />
          <span className="skeleton skeleton-line w-40" />
          <span className="skeleton skeleton-pill" />
          <span className="skeleton skeleton-line w-20" />
        </div>
      ))}
    </div>
  );
}

export function CardSkeleton() {
  return (
    <div className="card-skeleton" aria-label="Loading" role="status">
      <span className="skeleton skeleton-line w-30" />
      <span className="skeleton skeleton-line w-80" />
      <span className="skeleton skeleton-block" />
      <span className="skeleton skeleton-block short" />
    </div>
  );
}
