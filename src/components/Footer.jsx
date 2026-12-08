import {
  FOOTER_FOCUS,
  NAV_LINKS,
  PROFILE,
  SOCIAL_LINKS,
} from '../data/portfolioData';
import { SocialIcon } from './Icons';

export default function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <>
      <footer className="footer">
        <div className="container">
          <div className="footer-content">
            <div className="footer-brand">
              <div className="footer-logo">
                {PROFILE.footerMark}
                <span>.</span>
              </div>
              <p>{PROFILE.footerBio}</p>
            </div>

            <div className="footer-column">
              <h4>Navigation</h4>
              {NAV_LINKS.map((item) => (
                <a key={item.href} href={item.href}>
                  {item.label}
                </a>
              ))}
            </div>

            <div className="footer-column">
              <h4>Focus</h4>
              {FOOTER_FOCUS.map((focus) => (
                <a key={focus} href="#services">
                  {focus}
                </a>
              ))}
            </div>

            <div className="footer-column">
              <h4>Connect</h4>
              {SOCIAL_LINKS.map((item) => (
                <a
                  key={item.id}
                  href={item.href}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  {item.label}
                </a>
              ))}
            </div>
          </div>

          <div className="footer-bottom">
            <p>
              &copy; <span id="year">{currentYear}</span> {PROFILE.fullName}.
              SMKN 2 Karanganyar. All rights reserved.
            </p>
            <a href="#home" className="back-to-top">
              Back to Top ↑
            </a>
          </div>
        </div>
      </footer>

      <a
        href={PROFILE.whatsappFloatUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="wa-float"
        aria-label="Chat WhatsApp"
      >
        <SocialIcon id="whatsapp" />
        <span>Chat WA</span>
      </a>
    </>
  );
}
