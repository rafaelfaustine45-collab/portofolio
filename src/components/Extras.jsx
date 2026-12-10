import { HOBBIES, LANGUAGES } from '../data/portfolioData';
import { HobbyIcon } from './Icons';
import RevealBlock from './RevealBlock';

export default function Extras() {
  return (
    <section className="extras-section">
      <div className="container">
        <div className="extras-grid">
          {/* Languages */}
          <RevealBlock variant="left">
            <h2 className="column-title">
              Languages <span>Communication</span>
            </h2>
            <div className="lang-list mc-panel">
              {LANGUAGES.map((lang) => (
                <div key={lang.name} className="lang-item">
                  <h4>{lang.name}</h4>
                  <p>{lang.level}</p>
                </div>
              ))}
            </div>
          </RevealBlock>

          {/* Hobbies */}
          <RevealBlock variant="right" delay={70}>
            <h2 className="column-title">
              Hobbies &amp; Interests <span>Offline &amp; Curiosity</span>
            </h2>
            <div className="hobbies-grid mc-panel">
              {HOBBIES.map((hobby) => (
                <div key={hobby.label} className="hobby-item mc-slot">
                  <HobbyIcon name={hobby.icon} />
                  <span>{hobby.label}</span>
                </div>
              ))}
            </div>
          </RevealBlock>
        </div>
      </div>
    </section>
  );
}
