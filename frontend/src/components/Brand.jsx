export default function Brand({ light = false, compact = false }) {
  return (
    <span className={`brand ${light ? 'brand-light' : ''}`}>
      <span className="brand-mark" aria-hidden="true">
        z
      </span>
      {!compact && (
        <span className="brand-wordmark">
          <strong>zomato</strong>
          <span>Ops Pro</span>
        </span>
      )}
    </span>
  );
}
