import {
  CODING_SKILLS,
  SOFTWARE_TOOLS,
  TOOL_TAGS,
} from '../data/portfolioData';
import { useReveal } from '../hooks/useReveal';
import { BrandToolIcon } from './Icons';
import RevealBlock from './RevealBlock';

export default function Skills() {
  const [barsRef, barsFilled] = useReveal({ threshold: 0.1 });

  return (
    <section className="skills-section" id="skills">
      <div className="container">
        <RevealBlock className="skills-header" variant="block">
          <div>
            <div className="section-eyebrow">03 / Stack &amp; Proficiency</div>
            <h2 className="section-heading">Technical Skills</h2>
            <p className="section-sub">
              Tools dan teknologi yang saya gunakan dalam membangun project
              digital
            </p>
          </div>
        </RevealBlock>

        <div className="skills-grid">
          {/* Software & Tools Inventory */}
          <RevealBlock className="skill-panel mc-panel" variant="left">
            <h3 className="skill-panel-title">Software &amp; Tools</h3>
            <div className="software-grid">
              {SOFTWARE_TOOLS.map((tool) => (
                <div
                  key={tool.name}
                  className="software-item mc-slot"
                  title={tool.title}
                >
                  <div className="software-icon">
                    {tool.iconKey ? (
                      <BrandToolIcon id={tool.iconKey} />
                    ) : (
                      <img src={tool.icon} alt={tool.name} loading="lazy" />
                    )}
                  </div>
                  <span className="software-name">{tool.name}</span>
                  <span className="software-sub">{tool.sub}</span>
                </div>
              ))}
            </div>

            <div className="skill-tags">
              {TOOL_TAGS.map((tag) => (
                <span key={tag} className="skill-tag">
                  {tag}
                </span>
              ))}
            </div>
          </RevealBlock>

          {/* Coding Skills XP Bars */}
          <div
            ref={barsRef}
            className={`skill-panel mc-panel mc-reveal mc-reveal-right${
              barsFilled ? ' is-visible' : ''
            }`}
          >
            <h3 className="skill-panel-title">Coding Skills</h3>
            <div className="coding-list" id="coding-list">
              {CODING_SKILLS.map((skill) => {
                const fillClass =
                  skill.tone === 'signal'
                    ? 'coding-fill signal'
                    : skill.tone === 'ink'
                    ? 'coding-fill ink'
                    : 'coding-fill';
                return (
                  <div key={skill.label} className="coding-item">
                    <div className="coding-head">
                      <span className="coding-label">{skill.label}</span>
                      <span className="coding-percent">{skill.percent}%</span>
                    </div>
                    <div className="coding-bar mc-xp-bar">
                      <div
                        className={fillClass}
                        style={{ width: barsFilled ? `${skill.percent}%` : '0%' }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
