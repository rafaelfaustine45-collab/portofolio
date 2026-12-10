import { SERVICES } from '../data/portfolioData';
import { ServiceIcon } from './Icons';
import RevealBlock from './RevealBlock';

export default function Services() {
  return (
    <section className="services-section" id="services">
      <div className="container">
        <RevealBlock className="services-header" variant="block">
          <div className="section-eyebrow">05 / Capabilities</div>
          <h2 className="section-heading">What I Do</h2>
          <p className="section-sub">
            Bidang keahlian dan fokus pengembangan solusi web yang saya kuasai
          </p>
        </RevealBlock>

        <div className="services-grid">
          {SERVICES.map((service, idx) => (
            <RevealBlock
              key={service.num}
              as="article"
              className="service-card mc-panel"
              variant="block"
              delay={(idx % 3) * 60}
            >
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
            </RevealBlock>
          ))}
        </div>
      </div>
    </section>
  );
}
