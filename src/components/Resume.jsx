import { EDUCATION, LEARNING_JOURNEY, SOFT_SKILLS } from '../data/portfolioData';
import { useReveal } from '../hooks/useReveal';

export default function Resume() {
  const [headRef, headVisible] = useReveal();
  const [eduRef, eduVisible] = useReveal();
  const [journeyRef, journeyVisible] = useReveal();

  return (
    <section className="resume-section" id="resume">
      <div className="container">
        <div
          ref={headRef}
          className={`resume-top reveal${headVisible ? ' is-visible' : ''}`}
        >
          <div className="section-eyebrow">02 / Resume &amp; Chronology</div>
          <h2 className="section-heading">
            Education &amp; <span className="italic-accent">Learning Journey</span>
          </h2>
        </div>

        <div className="resume-grid">
          {/* Education */}
          <div
            ref={eduRef}
            className={`reveal${eduVisible ? ' is-visible' : ''}`}
          >
            <h3 className="column-title">
              Education <span>5 Jenjang</span>
            </h3>
            <div className="timeline">
              {EDUCATION.map((item) => (
                <article key={item.index} className="timeline-item">
                  <div className="timeline-idx">{item.index}</div>
                  <div>
                    <div className="timeline-year">{item.year}</div>
                    <h4 className="timeline-title">{item.title}</h4>
                    <div className="timeline-subtitle">{item.subtitle}</div>
                    <p className="timeline-desc">{item.description}</p>
                  </div>
                </article>
              ))}
            </div>
          </div>

          {/* Learning Journey & Soft Skills */}
          <div
            ref={journeyRef}
            className={`reveal${journeyVisible ? ' is-visible' : ''}`}
          >
            <h3 className="column-title">
              Learning Journey <span>2024 — 2026</span>
            </h3>
            <div className="timeline">
              {LEARNING_JOURNEY.map((item) => (
                <article key={item.index} className="timeline-item">
                  <div className="timeline-idx">{item.index}</div>
                  <div>
                    <div className="timeline-year">{item.year}</div>
                    <h4 className="timeline-title">{item.title}</h4>
                    <p className="timeline-desc">{item.description}</p>
                  </div>
                </article>
              ))}
            </div>

            <div className="soft-skills-block">
              <h3 className="soft-skills-title">Soft Skills</h3>
              <div className="skill-tags">
                {SOFT_SKILLS.map((tag) => (
                  <span key={tag} className="skill-tag">
                    {tag}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
