import { useCallback, useEffect, useRef, useState } from 'react';
import Navbar from './components/Navbar';
import AdvancementToast from './components/AdvancementToast';
import Hero from './components/Hero';
import LiveBar from './components/LiveBar';
import MinecraftVoxelScene from './components/MinecraftVoxelScene';
import Marquee from './components/Marquee';
import About from './components/About';
import StatsStrip from './components/StatsStrip';
import Resume from './components/Resume';
import Skills from './components/Skills';
import Projects from './components/Projects';
import Services from './components/Services';
import Extras from './components/Extras';
import Contact from './components/Contact';
import Footer from './components/Footer';
import RevealBlock from './components/RevealBlock';
import { playMcSound, unlockAudio } from './utils/mcAudio';

function getInitialNightMode() {
  try {
    const hourStr = new Intl.DateTimeFormat('en-US', {
      timeZone: 'Asia/Jakarta',
      hour: 'numeric',
      hour12: false,
    }).format(new Date());
    const hour = Number(hourStr);
    return Number.isFinite(hour) ? hour < 6 || hour >= 18 : true;
  } catch {
    return true;
  }
}

export default function App() {
  const [modalOpen, setModalOpen] = useState(false);
  const [sfxEnabled, setSfxEnabled] = useState(true);
  const [bgmPlaying, setBgmPlaying] = useState(false);
  const [isNight, setIsNight] = useState(getInitialNightMode);
  const [toast, setToast] = useState(null);

  const unlockedRef = useRef(new Set());
  const toastTimerRef = useRef(null);
  const musicCtrlRef = useRef(null);
  const audioUnlockedRef = useRef(false);
  const sfxEnabledRef = useRef(sfxEnabled);
  sfxEnabledRef.current = sfxEnabled;

  useEffect(() => {
    function cleanup() {
      window.removeEventListener('pointerdown', handleFirstGesture, { capture: true });
      window.removeEventListener('keydown', handleFirstGesture, { capture: true });
      window.removeEventListener('click', handleFirstGesture, { capture: true });
    }
    function handleFirstGesture(e) {
      if (audioUnlockedRef.current) return;
      if (e.target?.closest?.('.nav-hud-sfx')) return;
      audioUnlockedRef.current = true;
      cleanup();
      unlockAudio();
      if (sfxEnabledRef.current) {
        musicCtrlRef.current?.unlockPlay?.();
      }
    }
    window.addEventListener('pointerdown', handleFirstGesture, { capture: true });
    window.addEventListener('keydown', handleFirstGesture, { capture: true });
    window.addEventListener('click', handleFirstGesture, { capture: true });
    return () => {
      cleanup();
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    };
  }, []);

  const unlockAdvancement = useCallback(
    (key, title, icon = '✦') => {
      if (unlockedRef.current.has(key)) return;
      unlockedRef.current.add(key);

      playMcSound('xp', sfxEnabled);
      setToast({ id: Date.now(), title, icon });

      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
      toastTimerRef.current = setTimeout(() => {
        setToast(null);
      }, 3600);
    },
    [sfxEnabled]
  );

  function handleToggleSfx() {
    // First click straight onto SFX before any page gesture unlocks & starts music immediately
    if (!audioUnlockedRef.current && sfxEnabled && !bgmPlaying) {
      audioUnlockedRef.current = true;
      unlockAudio();
      playMcSound('pop', true);
      musicCtrlRef.current?.play?.();
      return;
    }

    audioUnlockedRef.current = true;
    const next = !sfxEnabled;
    setSfxEnabled(next);
    if (next) {
      unlockAudio();
      playMcSound('pop', true);
      musicCtrlRef.current?.play?.();
    } else {
      musicCtrlRef.current?.pause?.();
    }
  }

  return (
    <>
      <div
        className={`mc-world-bg${isNight ? ' is-night' : ' is-day'}`}
        style={{ backgroundImage: "url('minecraft-bg.jpg')" }}
        aria-hidden="true"
      />
      {isNight && <div className="mc-night-stars" aria-hidden="true" />}
      <div
        className={`mc-world-vignette${isNight ? ' is-night' : ' is-day'}`}
        aria-hidden="true"
      />

      <a href="#home" className="skip-link">
        Lewati ke konten utama
      </a>

      <Navbar
        lockedByModal={modalOpen}
        sfxEnabled={sfxEnabled}
        onToggleSfx={handleToggleSfx}
        bgmPlaying={bgmPlaying}
        isNight={isNight}
        onToggleNight={() => setIsNight((prev) => !prev)}
      />

      <AdvancementToast toast={toast} />

      <main className="mc-main-layer">
        <Hero sfxEnabled={sfxEnabled} onUnlock={unlockAdvancement} />
        <LiveBar
          sfxEnabled={sfxEnabled}
          onEnsureSoundOn={() => setSfxEnabled(true)}
          onUnlock={unlockAdvancement}
          musicCtrlRef={musicCtrlRef}
          onPlayingChange={setBgmPlaying}
        />
        <section
          className="voxel-stage-section"
          aria-label="Interactive 3D Minecraft Workbench"
        >
          <div className="container">
            <RevealBlock variant="block">
              <MinecraftVoxelScene
                sfxEnabled={sfxEnabled}
                onUnlock={unlockAdvancement}
              />
            </RevealBlock>
          </div>
        </section>
        <Marquee />
        <About />
        <StatsStrip />
        <Resume />
        <Skills />
        <Projects
          onModalChange={setModalOpen}
          sfxEnabled={sfxEnabled}
          onUnlock={unlockAdvancement}
        />
        <Services />
        <Extras />
        <Contact sfxEnabled={sfxEnabled} onUnlock={unlockAdvancement} />
      </main>

      <Footer />
    </>
  );
}
