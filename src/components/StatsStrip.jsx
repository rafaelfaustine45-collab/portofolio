import { useEffect, useRef, useState } from 'react';
import { STATS } from '../data/portfolioData';
import { useReveal } from '../hooks/useReveal';

export default function StatsStrip() {
  const [sectionRef, visible] = useReveal({ threshold: 0.15 });
  const [values, setValues] = useState(() =>
    STATS.map((s) => `${s.target}${s.suffix}`)
  );
  const rafRef = useRef(0);

  useEffect(() => {
    if (rafRef.current) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = 0;
    }

    if (!visible) {
      return;
    }

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setValues(STATS.map((s) => `${s.target}${s.suffix}`));
      return;
    }

    const duration = 750;
    const start = performance.now();

    const tick = (now) => {
      const progress = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      setValues(
        STATS.map((s) => {
          const current = Math.round(s.target * eased);
          return `${current}${progress === 1 ? s.suffix : ''}`;
        })
      );
      if (progress < 1) {
        rafRef.current = requestAnimationFrame(tick);
      }
    };

    rafRef.current = requestAnimationFrame(tick);
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [visible]);

  return (
    <section
      ref={sectionRef}
      className={`stats-section mc-reveal mc-reveal-block${
        visible ? ' is-visible' : ''
      }`}
      aria-label="Statistik Pencapaian"
    >
      <div className="container">
        <div className="stats-grid">
          {STATS.map((stat, idx) => (
            <div key={stat.label} className="stat-item">
              <div className="stat-number">{values[idx]}</div>
              <div className="stat-label">{stat.label}</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
