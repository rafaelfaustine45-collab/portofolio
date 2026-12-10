import { useEffect, useRef, useState } from 'react';
import { NAV_LINKS, PROFILE } from '../data/portfolioData';
import { playMcSound } from '../utils/mcAudio';

export default function Navbar({
  lockedByModal,
  sfxEnabled,
  onToggleSfx,
  bgmPlaying,
  isNight,
  onToggleNight,
}) {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [activeId, setActiveId] = useState('home');
  const toggleBtnRef = useRef(null);

  useEffect(() => {
    function handleScroll() {
      setScrolled(window.scrollY > 24);
      const scrollPos = window.scrollY + 130;
      const sectionIds = [...NAV_LINKS.map((item) => item.href.slice(1)), 'contact'];
      let current = sectionIds[0] || 'home';
      for (const id of sectionIds) {
        const el = document.getElementById(id);
        if (el && el.offsetTop <= scrollPos) {
          current = el.id;
        }
      }
      setActiveId(current);
    }

    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    if (menuOpen) {
      document.body.style.overflow = 'hidden';
    } else if (!lockedByModal) {
      document.body.style.overflow = '';
    }
  }, [menuOpen, lockedByModal]);

  useEffect(() => {
    function handleKeyDown(e) {
      if (e.key === 'Escape' && menuOpen) {
        setMenuOpen(false);
        toggleBtnRef.current?.focus();
      }
    }
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [menuOpen]);

  return (
    <>
      <header className={`site-header${scrolled ? ' scrolled' : ''}`} id="navbar">
        <div className="container nav-inner">
          <a
            href="#home"
            className="brand"
            aria-label="Rafael.Dev Home"
            onClick={() => playMcSound('click', sfxEnabled)}
          >
            <span className="brand-name">{PROFILE.brandName}</span>
            <span className="brand-code">{PROFILE.brandCode}</span>
          </a>

          <nav
            className={`nav-links${menuOpen ? ' open' : ''}`}
            id="nav-links"
            aria-label="Navigasi utama"
          >
            {NAV_LINKS.map((item) => {
              const id = item.href.slice(1);
              return (
                <a
                  key={item.href}
                  href={item.href}
                  className={activeId === id ? 'active' : undefined}
                  onClick={() => {
                    playMcSound('click', sfxEnabled);
                    setMenuOpen(false);
                  }}
                >
                  {item.label}
                </a>
              );
            })}
            <a
              href="#contact"
              className="nav-cta"
              onClick={() => {
                playMcSound('click', sfxEnabled);
                setMenuOpen(false);
              }}
            >
              Get in touch ↗
            </a>
          </nav>

          <div className="nav-actions">
            <button
              type="button"
              className={`nav-hud-btn nav-hud-sfx${
                sfxEnabled ? (bgmPlaying ? ' active is-playing' : ' active') : ''
              }`}
              onClick={onToggleSfx}
              aria-label={
                sfxEnabled
                  ? 'Matikan suara SFX dan musik Minecraft'
                  : 'Nyalakan suara SFX dan musik Minecraft'
              }
              aria-pressed={sfxEnabled}
              title={
                sfxEnabled
                  ? bgmPlaying
                    ? 'SFX & Musik Minecraft: Aktif (Klik untuk mute)'
                    : 'SFX & Musik: Siap (Klik halaman atau putar musik · Klik tombol ini untuk mute)'
                  : 'SFX & Musik: Nonaktif (Klik untuk menyalakan)'
              }
            >
              <span aria-hidden="true">
                {!sfxEnabled ? '🔇' : bgmPlaying ? '♫' : '🔊'}
              </span>
              <span className="nav-hud-label">
                {sfxEnabled ? 'SFX' : 'MUTE'}
              </span>
            </button>

            <button
              type="button"
              className={`nav-hud-btn${isNight ? ' night' : ''}`}
              onClick={() => {
                playMcSound('click', sfxEnabled);
                onToggleNight();
              }}
              aria-label={isNight ? 'Ubah ke suasana siang' : 'Ubah ke suasana malam'}
              title={isNight ? 'Mode Malam' : 'Mode Siang'}
            >
              <span aria-hidden="true">{isNight ? '🌙' : '☀'}</span>
              <span className="nav-hud-label">{isNight ? 'MALAM' : 'SIANG'}</span>
            </button>

            <button
              ref={toggleBtnRef}
              type="button"
              className={`nav-toggle${menuOpen ? ' open' : ''}`}
              id="nav-toggle"
              aria-label="Toggle navigation"
              aria-expanded={menuOpen}
              aria-controls="nav-links"
              onClick={() => {
                playMcSound('click', sfxEnabled);
                setMenuOpen((prev) => !prev);
              }}
            >
              <span className="nav-toggle-lines">
                <span></span>
                <span></span>
                <span></span>
              </span>
            </button>
          </div>
        </div>
      </header>
      <div
        className={`nav-scrim${menuOpen ? ' open' : ''}`}
        aria-hidden="true"
        onClick={() => setMenuOpen(false)}
      />
    </>
  );
}
