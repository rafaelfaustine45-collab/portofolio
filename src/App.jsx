import { useState } from 'react';
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import LiveBar from './components/LiveBar';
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

export default function App() {
  const [modalOpen, setModalOpen] = useState(false);

  return (
    <>
      <a href="#home" className="skip-link">
        Lewati ke konten utama
      </a>

      <Navbar lockedByModal={modalOpen} />

      <main>
        <Hero />
        <LiveBar />
        <Marquee />
        <About />
        <StatsStrip />
        <Resume />
        <Skills />
        <Projects onModalChange={setModalOpen} />
        <Services />
        <Extras />
        <Contact />
      </main>

      <Footer />
    </>
  );
}
