import { useEffect, useRef, useState } from 'react';
import {
  CODING_SKILLS,
  SOFTWARE_TOOLS,
  TOOL_TAGS,
} from '../data/portfolioData';
import { useReveal } from '../hooks/useReveal';
import { BrandToolIcon } from './Icons';

export default function Skills() {
  const [headRef, headVisible] = useReveal();
  const [leftRef, leftVisible] = useReveal();
  const [rightRef, rightVisible] = useReveal();
  const barsRef = useRef(null);
  const [barsFilled, setBarsFilled] = useState(() => {
    if (typeof window === 'undefined') return true;
    return (
      window.matchMedia('(prefers-reduced-motion: reduce)').matches ||
      !('IntersectionObserver' in window)
    );
  });

  useEffect(() => {
    const el = barsRef.current;
    if (!el || barsFilled) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setBarsFilled(true);
          observer.disconnect();
        }
      },
      { threshold: 0.15 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [barsFilled]);

  return (
    <section className="skills-section" id="skills">
      <div className="container">
        <div
          ref={headRef}
          className={`skills-header reveal${headVisible ? ' is-visible' : ''}`}
        >
          <div>
            <div className="section-eyebrow">03 / Stack &amp; Proficiency</div>
            <h2 className="section-heading">Technical Skills</h2>
            <p className="section-sub">
              Tools dan teknologi yang saya gunakan dalam membangun project
              digital
            </p>
          </div>
        </div>

        <div className="skills-grid">
          {/* Software & Tools */}
          <div
            ref={leftRef}
            className={`skill-panel reveal${leftVisible ? ' is-visible' : ''}`}
          >
            <h3 className="skill-panel-title">Software &amp; Tools</h3>
            <div className="software-grid">
              {SOFTWARE_TOOLS.map((tool) => (
                <div key={tool.name} className="software-item" title={tool.title}>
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
          </div>

          {/* Coding Skills */}
          <div
            ref={rightRef}
            className={`skill-panel reveal${rightVisible ? ' is-visible' : ''}`}
          >
            <h3 className="skill-panel-title">Coding Skills</h3>
            <div className="coding-list" id="coding-list" ref={barsRef}>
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
                    <div className="coding-bar">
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
