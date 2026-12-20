import Navbar from "@/components/Navbar";
import Effects from "@/components/Effects";
import Hero from "@/components/Hero";
import Marquee from "@/components/Marquee";
import About from "@/components/About";
import Services from "@/components/Services";
import Projects from "@/components/Projects";
import Skills from "@/components/Skills";
import Experience from "@/components/Experience";
import BugReport from "@/components/BugReport";
import Certifications from "@/components/Certifications";
import Contact from "@/components/Contact";
import Footer from "@/components/Footer";

export default function Home() {
  return (
    <>
      <Effects />
      <Navbar />
      <main id="main">
        <Hero />
        <Marquee />
        <About />
        <Services />
        <Projects />
        <Skills />
        <Experience />
        <BugReport />
        <Certifications />
        <Contact />
      </main>
      <Footer />
    </>
  );
}
