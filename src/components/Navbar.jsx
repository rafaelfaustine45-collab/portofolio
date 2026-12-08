import { useEffect, useRef, useState } from 'react';
import { NAV_LINKS, PROFILE } from '../data/portfolioData';

export default function Navbar({ lockedByModal }) {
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
          <a href="#home" className="brand" aria-label="Rafael.Dev Home">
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
                  onClick={() => setMenuOpen(false)}
                >
                  {item.label}
                </a>
              );
            })}
            <a
              href="#contact"
              className="nav-cta"
              onClick={() => setMenuOpen(false)}
            >
              Get in touch ↗
            </a>
          </nav>

          <button
            ref={toggleBtnRef}
            type="button"
            className={`nav-toggle${menuOpen ? ' open' : ''}`}
            id="nav-toggle"
            aria-label="Toggle navigation"
            aria-expanded={menuOpen}
            aria-controls="nav-links"
            onClick={() => setMenuOpen((prev) => !prev)}
          >
            <span className="nav-toggle-lines">
              <span></span>
              <span></span>
              <span></span>
            </span>
          </button>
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
