import About from "../components/About";
import Achievements from "../components/Achievements";
import Certs from "../components/Certs";
import Contact from "../components/Contact";
import Education from "../components/Education";
import Hero from "../components/Hero";
import Marquee from "../components/Marquee";
import Projects from "../components/Projects";
import Skills from "../components/Skills";

// Shell awal, task berikutnya nambah section di bawah tanpa hapus anchor.
// Anchor id dijaga supaya link Nav tidak nyasar.

export default function Home() {
  return (
    <>
      <Hero />
      <main className="mx-auto max-w-7xl px-4">
        <About />
        <Education />
        <Skills />
        <Projects />
        <Marquee />
        <Achievements />
        <Certs />
        <Contact />
      </main>
    </>
  );
}
