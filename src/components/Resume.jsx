import { EDUCATION, LEARNING_JOURNEY, SOFT_SKILLS } from '../data/portfolioData';
import RevealBlock from './RevealBlock';

export default function Resume() {
  return (
    <section className="resume-section" id="resume">
      <div className="container">
        <RevealBlock className="resume-top" variant="block">
          <div className="section-eyebrow">02 / Resume &amp; Chronology</div>
          <h2 className="section-heading">
            Education &amp; <span className="italic-accent">Learning Journey</span>
          </h2>
        </RevealBlock>

        <div className="resume-grid">
          {/* Education */}
          <div>
            <RevealBlock as="h3" className="column-title" variant="left">
              Education <span>5 Jenjang</span>
            </RevealBlock>
            <div className="timeline">
              {EDUCATION.map((item, idx) => (
                <RevealBlock
                  key={item.index}
                  as="article"
                  className="timeline-item mc-panel"
                  variant="block"
                  delay={idx * 45}
                >
                  <div className="timeline-idx">{item.index}</div>
                  <div>
                    <div className="timeline-year">{item.year}</div>
                    <h4 className="timeline-title">{item.title}</h4>
                    <div className="timeline-subtitle">{item.subtitle}</div>
                    <p className="timeline-desc">{item.description}</p>
                  </div>
                </RevealBlock>
              ))}
            </div>
          </div>

          {/* Learning Journey & Soft Skills */}
          <div>
            <RevealBlock as="h3" className="column-title" variant="right">
              Learning Journey <span>2024 — 2026</span>
            </RevealBlock>
            <div className="timeline">
              {LEARNING_JOURNEY.map((item, idx) => (
                <RevealBlock
                  key={item.index}
                  as="article"
                  className="timeline-item mc-panel"
                  variant="block"
                  delay={idx * 55}
                >
                  <div className="timeline-idx">{item.index}</div>
                  <div>
                    <div className="timeline-year">{item.year}</div>
                    <h4 className="timeline-title">{item.title}</h4>
                    <p className="timeline-desc">{item.description}</p>
                  </div>
                </RevealBlock>
              ))}
            </div>

            <RevealBlock
              className="soft-skills-block mc-panel"
              variant="block"
              delay={90}
            >
              <h3 className="soft-skills-title">Soft Skills</h3>
              <div className="skill-tags">
                {SOFT_SKILLS.map((tag) => (
                  <span key={tag} className="skill-tag">
                    {tag}
                  </span>
                ))}
              </div>
            </RevealBlock>
          </div>
        </div>
      </div>
    </section>
  );
}
