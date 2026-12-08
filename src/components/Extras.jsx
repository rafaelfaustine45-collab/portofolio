import { HOBBIES, LANGUAGES } from '../data/portfolioData';
import { useReveal } from '../hooks/useReveal';
import { HobbyIcon } from './Icons';

export default function Extras() {
  const [leftRef, leftVisible] = useReveal();
  const [rightRef, rightVisible] = useReveal();

  return (
    <section className="extras-section">
      <div className="container">
        <div className="extras-grid">
          {/* Languages */}
          <div
            ref={leftRef}
            className={`reveal${leftVisible ? ' is-visible' : ''}`}
          >
            <h2 className="column-title">
              Languages <span>Communication</span>
            </h2>
            <div className="lang-list">
              {LANGUAGES.map((lang) => (
                <div key={lang.name} className="lang-item">
                  <h4>{lang.name}</h4>
                  <p>{lang.level}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Hobbies */}
          <div
            ref={rightRef}
            className={`reveal${rightVisible ? ' is-visible' : ''}`}
          >
            <h2 className="column-title">
              Hobbies &amp; Interests <span>Offline &amp; Curiosity</span>
            </h2>
            <div className="hobbies-grid">
              {HOBBIES.map((hobby) => (
                <div key={hobby.label} className="hobby-item">
                  <HobbyIcon name={hobby.icon} />
                  <span>{hobby.label}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
