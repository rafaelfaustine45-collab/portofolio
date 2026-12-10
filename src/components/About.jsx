import { DOSSIER_ROWS, PROFILE } from '../data/portfolioData';
import RevealBlock from './RevealBlock';

export default function About() {
  return (
    <section className="about-section" id="about">
      <div className="container">
        <div className="about-grid">
          <RevealBlock variant="left">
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
            <a href="#contact" className="about-link mc-btn">
              <span>{PROFILE.domainLabel}</span>
              <span aria-hidden="true">↗</span>
            </a>
          </RevealBlock>

          <RevealBlock
            as="aside"
            variant="right"
            delay={90}
            className="dossier-card mc-panel"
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
          </RevealBlock>
        </div>
      </div>
    </section>
  );
}
