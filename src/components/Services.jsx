import { SERVICES } from '../data/portfolioData';
import { useReveal } from '../hooks/useReveal';
import { ServiceIcon } from './Icons';

export default function Services() {
  const [headRef, headVisible] = useReveal();
  const [gridRef, gridVisible] = useReveal();

  return (
    <section className="services-section" id="services">
      <div className="container">
        <div
          ref={headRef}
          className={`services-header reveal${headVisible ? ' is-visible' : ''}`}
        >
          <div className="section-eyebrow">05 / Capabilities</div>
          <h2 className="section-heading">What I Do</h2>
          <p className="section-sub">
            Bidang keahlian dan fokus pengembangan solusi web yang saya kuasai
          </p>
        </div>

        <div
          ref={gridRef}
          className={`services-grid reveal${gridVisible ? ' is-visible' : ''}`}
        >
          {SERVICES.map((service) => (
            <article key={service.num} className="service-card">
              <div className="service-top">
                <span className="service-num">{service.num}</span>
                <span className="service-icon-wrap" aria-hidden="true">
                  <ServiceIcon name={service.icon} />
                </span>
              </div>
              <h3>{service.title}</h3>
              <p>{service.description}</p>
              <div className="service-arrow" aria-hidden="true">
                →
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
