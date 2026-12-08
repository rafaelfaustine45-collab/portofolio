import { useEffect, useRef, useState } from 'react';
import { STATS } from '../data/portfolioData';

export default function StatsStrip() {
  const sectionRef = useRef(null);
  const [values, setValues] = useState(() =>
    STATS.map((s) => `${s.target}${s.suffix}`)
  );
  const animatedRef = useRef(false);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el || !('IntersectionObserver' in window)) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    let rafId = 0;

    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries[0]?.isIntersecting || animatedRef.current) return;
        animatedRef.current = true;
        observer.disconnect();

        const duration = 900;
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
            rafId = requestAnimationFrame(tick);
          }
        };

        rafId = requestAnimationFrame(tick);
      },
      { threshold: 0.25 }
    );

    observer.observe(el);
    return () => {
      observer.disconnect();
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, []);

  return (
    <section
      ref={sectionRef}
      className="stats-section"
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
