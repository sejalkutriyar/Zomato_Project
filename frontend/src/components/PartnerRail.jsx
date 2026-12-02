import { initials } from '../utils/format';

export default function PartnerRail({ partners, loading }) {
  if (loading && partners.length === 0) {
    return (
      <ul className="rider-list" aria-hidden="true">
        {[0, 1, 2].map((index) => (
          <li className="rider-row" key={index}>
            <span className="skeleton skeleton-avatar" />
            <span className="skeleton skeleton-line w-60" />
          </li>
        ))}
      </ul>
    );
  }

  if (partners.length === 0) {
    return <p className="muted rail-empty">No delivery partners on shift.</p>;
  }

  return (
    <ul className="rider-list">
      {partners.map((partner) => {
        const busy = !partner.available;
        return (
          <li key={partner.partnerId} className={`rider-row ${busy ? 'is-busy' : 'is-free'}`}>
            <span className="rider-avatar" aria-hidden="true">
              {initials(partner.name)}
            </span>
            <span className="rider-info">
              <strong>{partner.name}</strong>
              <span>{busy ? `Delivering ${partner.activeOrderId}` : 'Available for pickup'}</span>
            </span>
            <span className={`availability ${busy ? 'busy' : 'free'}`}>
              <span className="dot" aria-hidden="true" />
              {busy ? 'Busy' : 'Free'}
            </span>
          </li>
        );
      })}
    </ul>
  );
}
