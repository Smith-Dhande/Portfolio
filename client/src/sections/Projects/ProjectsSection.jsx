import React, { useState } from 'react';
import { projectsData } from '../../data/projectsData';
import { ProjectCard } from '../../components/projects/ProjectCard';
import { Sparkles, Layers } from 'lucide-react';

export const ProjectsSection = () => {
  const [activeFilter, setActiveFilter] = useState('All');

  const filters = [
    'All',
    'Featured',
    'Full-Stack E-Commerce',
    'Desktop & Developer Tools',
    'Healthcare & Education',
  ];

  const filteredProjects = projectsData.filter((project) => {
    if (activeFilter === 'All') return true;
    if (activeFilter === 'Featured') return project.isFeatured;
    if (activeFilter === 'Full-Stack E-Commerce') return project.category.includes('E-Commerce') || project.category.includes('Web App');
    if (activeFilter === 'Desktop & Developer Tools') return project.category.includes('Desktop') || project.category.includes('AI');
    if (activeFilter === 'Healthcare & Education') return project.category.includes('Healthcare') || project.category.includes('Education') || project.category.includes('CMS');
    return true;
  });

  return (
    <section id="projects" className="py-24 px-4 md:px-8 max-w-7xl mx-auto">
      {/* Section Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between pb-8 mb-10 border-b border-border/80 gap-6">
        <div>
          <div className="flex items-center gap-2 text-xs font-mono tracking-widest uppercase text-accent-blue mb-3">
            <Layers size={13} />
            <span>01 // Selected Projects</span>
          </div>
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-editorial-headline font-normal text-text">
            Crafted with <span className="text-accent-blue">intent</span> & <span className="text-accent-blue">precision.</span>
          </h2>
        </div>
        <p className="text-sm text-text-secondary max-w-md font-sans leading-relaxed">
          An editorial showcase of full-stack web applications, desktop tools, and production platforms built for real businesses and clients.
        </p>
      </div>

      {/* Filter Tabs */}
      <div className="flex flex-wrap items-center gap-2 mb-12">
        {filters.map((filter) => (
          <button
            key={filter}
            type="button"
            onClick={() => setActiveFilter(filter)}
            className={`px-4 py-2 rounded-full text-xs font-mono tracking-wider transition-all duration-200 border ${
              activeFilter === filter
                ? 'bg-accent-blue text-white border-accent-blue font-semibold shadow-sm'
                : 'bg-bg-secondary text-text-secondary border-border hover:border-accent-blue hover:text-accent-blue'
            }`}
          >
            {filter}
          </button>
        ))}
      </div>

      {/* Pinterest-Inspired Asymmetric Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8 items-start">
        {filteredProjects.map((project, idx) => (
          <ProjectCard key={project.id} project={project} index={idx} />
        ))}
      </div>
    </section>
  );
};
