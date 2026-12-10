import { useEffect, useRef, useState } from 'react';
import { PROJECT_FILTERS, PROJECTS } from '../data/portfolioData';
import { playMcSound } from '../utils/mcAudio';
import RevealBlock from './RevealBlock';

export default function Projects({ onModalChange, sfxEnabled = true, onUnlock }) {
  const [activeFilter, setActiveFilter] = useState('all');
  const [selectedProject, setSelectedProject] = useState(null);

  const closeBtnRef = useRef(null);
  const lastTriggerRef = useRef(null);

  const visibleProjects =
    activeFilter === 'all'
      ? PROJECTS
      : PROJECTS.filter((p) => p.categories.includes(activeFilter));

  function openModal(project, triggerEl) {
    lastTriggerRef.current = triggerEl;
    setSelectedProject(project);
    onModalChange?.(true);
    playMcSound('click', sfxEnabled);
    onUnlock?.('projects', 'Portfolio Explorer!', '📦');
  }

  function closeModal() {
    playMcSound('click', sfxEnabled);
    setSelectedProject(null);
    onModalChange?.(false);
    if (lastTriggerRef.current) {
      lastTriggerRef.current.focus();
      lastTriggerRef.current = null;
    }
  }

  useEffect(() => {
    if (!selectedProject) return;
    document.body.style.overflow = 'hidden';
    closeBtnRef.current?.focus();

    function handleKeyDown(e) {
      if (e.key === 'Escape') {
        closeModal();
      }
    }
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = '';
    };
  }, [selectedProject]);

  return (
    <>
      <section className="projects-section" id="projects">
        <div className="container">
          <RevealBlock className="projects-header" variant="block">
            <div>
              <div className="section-eyebrow">04 / Selected Work</div>
              <h2 className="section-heading">Featured Projects</h2>
              <p className="section-sub">
                Aplikasi web dan sistem nyata yang saya rancang serta kembangkan
                dengan arsitektur bersih dan fungsional
              </p>
            </div>

            <div
              className="projects-filter-bar"
              role="group"
              aria-label="Filter proyek berdasarkan teknologi"
            >
              {PROJECT_FILTERS.map((filter) => (
                <button
                  key={filter.key}
                  type="button"
                  className={`project-filter-btn${
                    activeFilter === filter.key ? ' active' : ''
                  }`}
                  onClick={() => {
                    playMcSound('click', sfxEnabled);
                    setActiveFilter(filter.key);
                  }}
                >
                  {filter.label}
                </button>
              ))}
            </div>
          </RevealBlock>

          <div className="projects-grid">
            {visibleProjects.map((project, idx) => {
              const isFeatured =
                visibleProjects.length % 2 === 1 && idx === 0;
              return (
                <RevealBlock
                  key={`${activeFilter}-${project.id}`}
                  as="article"
                  variant="block"
                  delay={(idx % 2) * 70}
                  className={`project-card mc-panel${
                    isFeatured ? ' featured' : ''
                  }`}
                >
                  <div className="project-chrome">
                    <span className="project-index">{project.index}</span>
                    <span
                      className={`project-badge-tag${
                        idx === 0 ? ' mc-enchanted' : ''
                      }`}
                    >
                      <span className="mc-pixel-dot" aria-hidden="true"></span>
                      <span>{project.badge}</span>
                    </span>
                  </div>

                  <div
                    className={`project-img-wrapper${
                      project.imgFit === 'contain' ? ' is-contained' : ''
                    }${project.imgDarkFrame ? ' is-dark-frame' : ''}`}
                    role="button"
                    tabIndex={0}
                    aria-label={`Pratinjau ${project.title}`}
                    style={
                      project.imgBg ? { background: project.imgBg } : undefined
                    }
                    onClick={(e) => openModal(project, e.currentTarget)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        openModal(project, e.currentTarget);
                      }
                    }}
                  >
                    <img
                      src={project.image}
                      alt={project.alt}
                      style={
                        project.imgFit === 'contain'
                          ? undefined
                          : {
                              objectFit: project.imgFit || 'cover',
                              objectPosition: project.imgPosition || 'top',
                            }
                      }
                      onError={(e) => {
                        e.currentTarget.onerror = null;
                        e.currentTarget.src = project.fallbackImage;
                      }}
                    />
                  </div>

                  <div className="project-body">
                    <span className="project-cat">{project.categoryLabel}</span>
                    <h3 className="project-title">{project.title}</h3>
                    <p className="project-desc">{project.shortDesc}</p>

                    <div className="project-tech-pills">
                      {project.pills.map((pill) => (
                        <span
                          key={pill.label}
                          className={`project-tech-pill${
                            pill.highlight ? ' highlight' : ''
                          }`}
                        >
                          {pill.label}
                        </span>
                      ))}
                    </div>

                    <div className="project-actions">
                      {project.liveUrl && (
                        <a
                          href={project.liveUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="btn-project-live mc-btn"
                        >
                          <span>Kunjungi Web</span>{' '}
                          <span aria-hidden="true">↗</span>
                        </a>
                      )}
                      <button
                        type="button"
                        className="btn-project-preview mc-btn mc-btn-emerald"
                        onClick={(e) => openModal(project, e.currentTarget)}
                      >
                        <span>Pratinjau Layar</span>{' '}
                        <span aria-hidden="true">↗</span>
                      </button>
                      <a
                        href={project.githubUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn-project-code mc-btn"
                      >
                        <span>GitHub</span>
                      </a>
                    </div>
                  </div>
                </RevealBlock>
              );
            })}
          </div>
        </div>
      </section>

      {selectedProject && (
        <div
          className="project-modal-backdrop"
          id="project-modal"
          role="dialog"
          aria-modal="true"
          aria-labelledby="modal-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) closeModal();
          }}
        >
          <div className="project-modal-box mc-panel">
            <button
              ref={closeBtnRef}
              type="button"
              className="project-modal-close"
              id="modal-close-btn"
              aria-label="Tutup Detail"
              onClick={closeModal}
            >
              ✕
            </button>
            <div
              className={`project-modal-media${
                selectedProject.imgDarkFrame ? ' is-dark-frame' : ''
              }`}
              style={
                selectedProject.imgBg
                  ? { background: selectedProject.imgBg }
                  : undefined
              }
            >
              <img
                src={selectedProject.image}
                alt={selectedProject.modalTitle}
                className="project-modal-img"
                id="modal-img"
                onError={(e) => {
                  e.currentTarget.onerror = null;
                  e.currentTarget.src = selectedProject.fallbackImage;
                }}
              />
            </div>
            <div className="project-modal-content">
              <div className="project-modal-cat" id="modal-cat">
                {selectedProject.categoryLabel}
              </div>
              <h3 className="project-modal-title" id="modal-title">
                {selectedProject.modalTitle}
              </h3>
              <p className="project-modal-desc" id="modal-desc">
                {selectedProject.modalDesc}
              </p>

              <div className="project-modal-meta">
                <div>
                  <h5>Teknologi Utama</h5>
                  <p id="modal-tech">{selectedProject.modalTech}</p>
                </div>
                <div>
                  <h5>Peran Pengembang</h5>
                  <p id="modal-role">{selectedProject.modalRole}</p>
                </div>
              </div>

              <div className="project-actions" style={{ borderTop: 'none', paddingTop: 0 }}>
                {selectedProject.liveUrl && (
                  <a
                    href={selectedProject.liveUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-project-live mc-btn"
                  >
                    <span>Kunjungi Web</span> <span aria-hidden="true">↗</span>
                  </a>
                )}
                <a
                  href={selectedProject.githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-project-code mc-btn"
                >
                  <span>Lihat Repositori di GitHub</span>{' '}
                  <span aria-hidden="true">↗</span>
                </a>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
