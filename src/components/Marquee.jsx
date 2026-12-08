import { MARQUEE_ITEMS } from '../data/portfolioData';

export default function Marquee() {
  return (
    <div className="marquee-section" aria-label="Bidang Keahlian">
      <div className="marquee-track">
        {MARQUEE_ITEMS.map((item) => (
          <div key={`a-${item}`} className="marquee-item">
            <span className="marquee-dot" aria-hidden="true"></span> {item}
          </div>
        ))}
        {MARQUEE_ITEMS.map((item) => (
          <div key={`b-${item}`} className="marquee-item" aria-hidden="true">
            <span className="marquee-dot"></span> {item}
          </div>
        ))}
      </div>
    </div>
  );
}
