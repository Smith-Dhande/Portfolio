import { HeroSection } from '../sections/Hero/HeroSection';
import { MarqueeSection } from '../sections/Marquee/MarqueeSection';
import { ProjectsSection } from '../sections/Projects/ProjectsSection';
import { SkillsSection } from '../sections/Skills/SkillsSection';
import { ExperienceSection } from '../sections/Experience/ExperienceSection';
import { ClientsSection } from '../sections/Clients/ClientsSection';
import { AboutSection } from '../sections/About/AboutSection';
import { ContactSection } from '../sections/Contact/ContactSection';
import { Footer } from '../components/footer/Footer';
import { useDocumentMeta } from '../hooks/useDocumentMeta';

export const Home = () => {
  useDocumentMeta({
    title: 'Sumit Dhande — Full-Stack Developer & MERN Engineer | Amravati, India',
    description:
      'Official portfolio of Sumit Vijay Dhande (Sumit Dhande) — Full-Stack Developer & MERN Stack Engineer from Amravati, Maharashtra, India. Creator of BS Code IDE, production e-commerce storefronts, and 100/100 Lighthouse web applications.',
    canonical: 'https://sumitdhande.tech/',
    robots: 'index, follow, max-image-preview:large, max-snippet:-1',
  });

  return (
    <main className="w-full relative overflow-x-clip">
      <HeroSection />
      <MarqueeSection />
      <ProjectsSection />
      <SkillsSection />
      <ExperienceSection />
      <ClientsSection />
      <AboutSection />
      <ContactSection />
      <Footer />
    </main>
  );
};
