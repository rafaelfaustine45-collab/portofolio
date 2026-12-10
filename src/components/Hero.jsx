import { useState } from 'react';
import { PROFILE, SOCIAL_LINKS } from '../data/portfolioData';
import { playMcSound } from '../utils/mcAudio';
import DraggableIdCard from './DraggableIdCard';
import { SocialIcon } from './Icons';

const SPLASH_TEXTS = [
  'Built with React!',
  'SMKN 2 Karanganyar!',
  '7+ Real Projects!',
  'Full-Stack & AI!',
  '3D Voxel Craft!',
];

export default function Hero({ sfxEnabled, onUnlock }) {
  const [splashIdx, setSplashIdx] = useState(0);

  function cycleSplash() {
    playMcSound('pop', sfxEnabled);
    setSplashIdx((prev) => (prev + 1) % SPLASH_TEXTS.length);
  }

  return (
    <section className="hero" id="home">
      <div className="hero-pixel-sky" aria-hidden="true" />
      <div className="container hero-container">
        <div className="hero-masthead">
          <div className="hero-masthead-left">
            <span className="mc-pixel-dot" aria-hidden="true"></span>
            <span>{PROFILE.mastheadCode}</span>
          </div>
          <div className="hero-masthead-coords">
            [XYZ: 110.95 / 64 / -7.59] · {PROFILE.mastheadTagline}
          </div>
        </div>

        <div className="hero-grid">
          <div className="hero-copy">
            <div className="hero-eyebrow">
              <span>{PROFILE.eyebrowSchool}</span>
              <span aria-hidden="true">·</span>
              <span>{PROFILE.eyebrowLocation}</span>
            </div>

            <div className="hero-title-wrap">
              <h1 className="hero-title">
                Rafael Latief
                <br />
                <span className="highlight">{PROFILE.lastName}</span>
                <span className="title-dot">.</span>
              </h1>
              <button
                type="button"
                className="mc-splash-text"
                onClick={cycleSplash}
                title="Klik untuk ganti splash text"
              >
                {SPLASH_TEXTS[splashIdx]}
              </button>
            </div>

            <p className="hero-desc">
              {PROFILE.heroDescriptionPrefix}
              <strong>{PROFILE.heroDescriptionHighlight}</strong>
              {PROFILE.heroDescriptionMiddle}
              <em>{PROFILE.heroDescriptionEmphasis}</em>.
            </p>

            <blockquote className="hero-quote">{PROFILE.heroQuote}</blockquote>

            <div className="hero-socials">
              {SOCIAL_LINKS.map((item) => (
                <a
                  key={item.id}
                  href={item.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hero-social-link mc-btn"
                  title={item.title}
                  onClick={() => playMcSound('click', sfxEnabled)}
                >
                  <SocialIcon id={item.id} />
                  <span>{item.label}</span>
                </a>
              ))}
            </div>
          </div>

          <div className="hero-id-stage">
            <DraggableIdCard sfxEnabled={sfxEnabled} onUnlock={onUnlock} />
          </div>
        </div>
      </div>
    </section>
  );
}
