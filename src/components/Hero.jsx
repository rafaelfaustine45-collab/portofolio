import { PROFILE, SOCIAL_LINKS } from '../data/portfolioData';
import { SocialIcon } from './Icons';

export default function Hero() {
  return (
    <section className="hero" id="home">
      <div className="container">
        <div className="hero-masthead">
          <div className="hero-masthead-left">
            <span className="live-dot" aria-hidden="true"></span>
            <span>{PROFILE.mastheadCode}</span>
          </div>
          <div>{PROFILE.mastheadTagline}</div>
        </div>

        <div className="hero-grid">
          <div className="hero-copy">
            <div className="hero-eyebrow">
              <span>{PROFILE.eyebrowSchool}</span>
              <span aria-hidden="true">·</span>
              <span>{PROFILE.eyebrowLocation}</span>
            </div>

            <h1 className="hero-title">
              Rafael Latief
              <br />
              <span className="highlight">{PROFILE.lastName}</span>
              <span className="title-dot">.</span>
            </h1>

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
                  className="hero-social-link"
                  title={item.title}
                >
                  <SocialIcon id={item.id} />
                  <span>{item.label}</span>
                </a>
              ))}
            </div>
          </div>

          <figure className="hero-figure">
            <div className="hero-photo-frame">
              <img src={PROFILE.portrait} alt={PROFILE.fullName} id="hero-img" />
            </div>
            <figcaption className="hero-figure-caption">
              <span>{PROFILE.portraitCaption}</span>
              <span className="hero-figure-tag">{PROFILE.portraitTag}</span>
            </figcaption>
          </figure>
        </div>
      </div>
    </section>
  );
}
