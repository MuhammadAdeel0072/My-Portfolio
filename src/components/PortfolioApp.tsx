import Providers from './Providers';
import Intro from './Intro';
import FloatingNav from './FloatingNav';
import JourneyStage from './three/JourneyStage';
import Hero from './Hero';
import About from './About';
import Build from './Build';
import Projects from './Projects';
import Skills from './Skills';
import Experience from './Experience';
import Certificates from './Certificates';
import Contact from './Contact';
import Footer from './Footer';
import { showcases } from '@/content/portfolio';

/** Page composition. Sections are server-rendered unless they need state. */
export default function PortfolioApp() {
  return (
    <Providers>
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[110] focus:rounded-full focus:bg-accent focus:px-5 focus:py-2.5 focus:font-semibold focus:text-on-accent"
      >
        Skip to main content
      </a>
      <Intro />
      <FloatingNav />
      <main id="main-content" tabIndex={-1} className="overflow-x-clip outline-none">
        {/* One 3D stage stays in view behind the first three chapters. */}
        <div className="relative">
          <div className="pointer-events-none absolute inset-0">
            <JourneyStage phoneScreen={showcases[0].screens[0].src} />
          </div>
          <div className="relative">
            <Hero />
            <About />
            <Build />
          </div>
        </div>
        <Projects />
        <Skills />
        <Experience />
        <Certificates />
        <Contact />
      </main>
      <Footer />
    </Providers>
  );
}
