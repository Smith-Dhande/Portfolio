import React from 'react';
import { HeroSection } from '../sections/Hero/HeroSection';
import { MarqueeSection } from '../sections/Marquee/MarqueeSection';
import { ProjectsSection } from '../sections/Projects/ProjectsSection';
import { SkillsSection } from '../sections/Skills/SkillsSection';
import { ExperienceSection } from '../sections/Experience/ExperienceSection';
import { ClientsSection } from '../sections/Clients/ClientsSection';
import { AboutSection } from '../sections/About/AboutSection';
import { ContactSection } from '../sections/Contact/ContactSection';
import { Footer } from '../components/footer/Footer';

export const Home = () => {
  return (
    <main className="w-full relative overflow-hidden">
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
