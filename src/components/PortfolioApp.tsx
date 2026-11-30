'use client';

import { useState, useEffect } from 'react';
import { MotionConfig } from 'framer-motion';
import { ThemeProvider } from '../context/ThemeContext';
import Loader from './Loader';
import FloatingNav from './FloatingNav';
import Hero from './Hero';
import About from './About';
import StackJourney from './StackJourney';
import Experience from './Experience';
import Education from './Education';
import Projects from './Projects';
import Skills from './Skills';
import Achievements from './Achievements';
import Certificates from './Certificates';
import Contact from './Contact';
import Footer from './Footer';

export default function PortfolioApp() {
  const [introDone, setIntroDone] = useState(false);

  // Prevent scrolling behind the loader, then release control
  useEffect(() => {
    if (introDone) return;
    const { overflow } = document.body.style;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = overflow;
    };
  }, [introDone]);

  return (
    <ThemeProvider>
      <MotionConfig reducedMotion="user">
        <Loader onComplete={() => setIntroDone(true)} />

        {/* Skip link — first focusable element on the page */}
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[110] focus:rounded-lg focus:bg-accent focus:px-4 focus:py-2 focus:font-semibold focus:text-[#04211c] focus:outline-none"
        >
          Skip to main content
        </a>

        <FloatingNav />

        <div className="flex min-h-screen flex-col">
          <main id="main-content" className="flex-1">
            <Hero introDone={introDone} />
            <About />
            <StackJourney />
            <Experience />
            <Education />
            <Projects />
            <Skills />
            <Achievements />
            <Certificates />
            <Contact />
          </main>
          <Footer />
        </div>
      </MotionConfig>
    </ThemeProvider>
  );
}
