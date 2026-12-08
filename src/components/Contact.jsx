import { useEffect, useRef, useState } from 'react';
import {
  PROFILE,
  QUOTE_TAGS,
  QUOTES,
  SOCIAL_LINKS,
} from '../data/portfolioData';
import { useReveal } from '../hooks/useReveal';
import { MailIcon, PinIcon, SocialIcon } from './Icons';

export default function Contact() {
  const [leftRef, leftVisible] = useReveal();
  const [rightRef, rightVisible] = useReveal();

  const [quoteIdx, setQuoteIdx] = useState(0);
  const [fading, setFading] = useState(false);
  const [avatarSrc, setAvatarSrc] = useState(QUOTES[0].avatar);
  const [copied, setCopied] = useState(false);
  const timerRef = useRef(null);
  const copyTimerRef = useRef(null);

  const currentQuote = QUOTES[quoteIdx];

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
    };
  }, []);

  async function handleCopyEmail() {
    try {
      await navigator.clipboard.writeText(PROFILE.email);
      setCopied(true);
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
      copyTimerRef.current = setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard API unavailable in restricted contexts
    }
  }

  function handleNextQuote() {
    if (fading) return;
    setFading(true);
    timerRef.current = setTimeout(() => {
      const nextIdx = (quoteIdx + 1) % QUOTES.length;
      setQuoteIdx(nextIdx);
      setAvatarSrc(QUOTES[nextIdx].avatar);
      setFading(false);
    }, 180);
  }

  function handleAvatarError() {
    if (
      currentQuote.backupAvatar &&
      avatarSrc !== currentQuote.backupAvatar
    ) {
      setAvatarSrc(currentQuote.backupAvatar);
      return;
    }
    const fallback =
      'https://ui-avatars.com/api/?name=' +
      encodeURIComponent(currentQuote.author || 'Author') +
      '&background=1B4D3E&color=F5F2EB';
    if (avatarSrc !== fallback) {
      setAvatarSrc(fallback);
    }
  }

  return (
    <section className="contact-section" id="contact">
      <div className="container">
        <div className="contact-grid">
          {/* Left Contact Info */}
          <div
            ref={leftRef}
            className={`contact-left reveal${leftVisible ? ' is-visible' : ''}`}
          >
            <div className="section-eyebrow">
              06 / Contact &amp; Collaboration
            </div>
            <h2>
              Let&apos;s build
              <br />
              something great
              <br />
              <span className="italic-accent">together.</span>
            </h2>
            <p>
              Punya ide proyek, ingin bertukar pengalaman seputar dunia
              pemrograman, atau berkolaborasi dalam proyek baru? Pintu saya selalu
              terbuka untuk koneksi yang positif.
            </p>

            <div className="contact-details">
              <div className="contact-detail-item">
                <div className="contact-detail-icon" aria-hidden="true">
                  <MailIcon />
                </div>
                <div className="contact-detail-body">
                  <h4>Email</h4>
                  <div className="contact-email-row">
                    <a href={`mailto:${PROFILE.email}`}>{PROFILE.email}</a>
                    <button
                      type="button"
                      className={`btn-copy-email${copied ? ' copied' : ''}`}
                      onClick={handleCopyEmail}
                      aria-label="Salin alamat email"
                    >
                      {copied ? 'Tersalin ✓' : 'Salin'}
                    </button>
                  </div>
                </div>
              </div>

              <div className="contact-detail-item">
                <div className="contact-detail-icon" aria-hidden="true">
                  <PinIcon />
                </div>
                <div>
                  <h4>Lokasi</h4>
                  <p>{PROFILE.locationFull}</p>
                </div>
              </div>
            </div>

            <div className="social-row">
              {SOCIAL_LINKS.map((item) => (
                <a
                  key={item.id}
                  href={item.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="social-circle"
                  aria-label={item.label}
                  title={item.label}
                >
                  <SocialIcon id={item.id} />
                </a>
              ))}
            </div>
          </div>

          {/* Right Quotes Card */}
          <div
            ref={rightRef}
            className={`contact-quote-card reveal${
              rightVisible ? ' is-visible' : ''
            }`}
          >
            <div>
              <div className="quote-header-row">
                <div className="quote-badge-top">
                  <span className="live-dot" aria-hidden="true"></span>
                  <span>Developer&apos;s Thoughts</span>
                </div>
                <span className="quote-counter" id="quote-counter">
                  {`0${quoteIdx + 1} / 0${QUOTES.length}`}
                </span>
              </div>

              <blockquote
                className={`quote-text-main${fading ? ' fading' : ''}`}
                id="quote-display"
              >
                {currentQuote.text}
              </blockquote>
            </div>

            <div>
              <div className="quote-author-wrap">
                <img
                  src={avatarSrc}
                  alt={currentQuote.author}
                  className={`quote-author-avatar${fading ? ' fading' : ''}`}
                  id="quote-avatar"
                  referrerPolicy="no-referrer"
                  onError={handleAvatarError}
                />
                <div className="quote-author-info">
                  <h4 id="quote-author">{currentQuote.author}</h4>
                  <p id="quote-role">{currentQuote.role}</p>
                </div>
              </div>

              <div className="quote-tags-row">
                {QUOTE_TAGS.map((tag) => (
                  <span key={tag} className="quote-tag-pill">
                    {tag}
                  </span>
                ))}
              </div>

              <button
                type="button"
                className="btn-shuffle-quote"
                id="btn-next-quote"
                aria-label="Ganti Quotes"
                onClick={handleNextQuote}
              >
                <span>Ganti Quotes</span> <span aria-hidden="true">↻</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
