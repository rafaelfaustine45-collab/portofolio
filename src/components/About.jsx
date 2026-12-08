import { DOSSIER_ROWS, PROFILE } from '../data/portfolioData';
import { useReveal } from '../hooks/useReveal';

export default function About() {
  const [leftRef, leftVisible] = useReveal();
  const [rightRef, rightVisible] = useReveal();

  return (
    <section className="about-section" id="about">
      <div className="container">
        <div className="about-grid">
          <div
            ref={leftRef}
            className={`reveal${leftVisible ? ' is-visible' : ''}`}
          >
            <div className="section-eyebrow">01 / About Me</div>
            <h2 className="about-hello">
              Hello, I&apos;m{' '}
              <span className="name-highlight">{PROFILE.firstName}</span> !
            </h2>
            <p className="about-text">
              Saya adalah pelajar <strong>Rekayasa Perangkat Lunak (RPL)</strong>{' '}
              di <strong>SMKN 2 Karanganyar</strong>, Jawa Tengah. Saya memiliki
              antusiasme tinggi dalam membangun antarmuka web yang rapi,
              responsif, dan interaktif.
            </p>
            <p className="about-text">
              Bagi saya, belajar pemrograman bukan sekadar menghafal sintaks,
              melainkan seni memecahkan masalah nyata dan merancang sesuatu yang
              benar-benar berguna bagi pengguna.
            </p>
            <a href="#contact" className="about-link">
              <span>{PROFILE.domainLabel}</span>
              <span aria-hidden="true">↗</span>
            </a>
          </div>

          <aside
            ref={rightRef}
            className={`dossier-card reveal${rightVisible ? ' is-visible' : ''}`}
            aria-label="Profile Info"
          >
            <div className="dossier-head">
              <span>Profile Info</span>
              <span className="dossier-badge">RPL Student</span>
            </div>
            {DOSSIER_ROWS.map((row) => (
              <div key={row.key} className="dossier-row">
                <span className="dossier-key">{row.key}</span>
                <span className="dossier-val">{row.value}</span>
              </div>
            ))}
          </aside>
        </div>
      </div>
    </section>
  );
}
