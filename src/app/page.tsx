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
import { getSiteData } from "@/lib/store";

export const dynamic = "force-dynamic";

export default async function Home() {
  const data = await getSiteData();
  const { sections } = data;

  return (
    <>
      <Effects />
      <Navbar data={data} />
      <main id="main">
        <Hero data={data} />
        {sections.showMarquee && <Marquee skills={data.skills} />}
        <About data={data} />
        {sections.showServices && <Services services={data.services} title={sections.servicesTitle} intro={sections.servicesIntro} />}
        <Projects projects={data.projects} title={sections.projectsTitle} intro={sections.projectsIntro} />
        <Skills skills={data.skills} title={sections.skillsTitle} intro={sections.skillsIntro} />
        <Experience experience={data.experience} title={sections.experienceTitle} intro={sections.experienceIntro} />
        {sections.showQaLab && <BugReport defaults={data.qaLab} title={sections.qaLabTitle} intro={sections.qaLabIntro} />}
        {sections.showCertificates && (
          <Certifications certificates={data.certificates} title={sections.certificatesTitle} intro={sections.certificatesIntro} />
        )}
        <Contact links={data.links} title={sections.contactTitle} intro={sections.contactIntro} />
      </main>
      <Footer profile={data.profile} links={data.links} footerNote={sections.footerNote} />
    </>
  );
}
