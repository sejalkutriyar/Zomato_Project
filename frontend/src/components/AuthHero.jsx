import Brand from './Brand';

export default function AuthHero({ eyebrow, title, description, features }) {
  return (
    <section className="login-hero" aria-label="About Zomato Ops Pro">
      <div className="login-hero-inner">
        <Brand light />

        <div className="hero-copy">
          <p className="eyebrow light">{eyebrow}</p>
          <h1>{title}</h1>
          <p>{description}</p>
        </div>

        <ul className="hero-features">
          {features.map(({ icon, label }) => (
            <li key={label}>
              <span className="hero-icon" aria-hidden="true">
                {icon}
              </span>
              {label}
            </li>
          ))}
        </ul>

        <p className="hero-footnote">Built with React, Express and MongoDB.</p>
      </div>
    </section>
  );
}
