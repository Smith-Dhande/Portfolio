import React from 'react';
import { clientCollaborationsData } from '../../data/clientCollaborationsData';
import { Handshake, ExternalLink, ShieldCheck } from 'lucide-react';

export const ClientsSection = () => {
  return (
    <section id="clients" className="py-24 px-4 md:px-8 max-w-7xl mx-auto border-t border-border/80">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between pb-8 mb-12 border-b border-border/80 gap-6">
        <div>
          <div className="flex items-center gap-2 text-xs font-mono tracking-widest uppercase text-accent-blue mb-3">
            <Handshake size={13} />
            <span>04 // Commercial & Client Collaborations</span>
          </div>
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-editorial-headline font-normal text-text">
            <span className="text-accent-blue">Trusted</span> by businesses.
          </h2>
        </div>
        <p className="text-sm text-text-secondary max-w-md font-sans leading-relaxed">
          Real businesses, institutions, and independent founders who trusted me to architect and deliver their web presence, e-commerce storefronts, and management platforms.
        </p>
      </div>

      {/* Editorial Grid of Real Clients */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {clientCollaborationsData.map((client) => (
          <div
            key={client.name}
            className="p-6 rounded-3xl bg-bg-secondary/90 dark:bg-bg-secondary/40 border border-border hover:border-accent-blue/50 transition-all duration-300 flex flex-col justify-between group shadow-sm shadow-black/[0.04] dark:shadow-none"
          >
            <div>
              {/* Top Row: Year & Verified Tag */}
              <div className="flex items-center justify-between text-xs font-mono text-text-secondary mb-4">
                <span>{client.year}</span>
                <span className="flex items-center gap-1 text-[11px] text-emerald-700 dark:text-emerald-400 font-medium font-mono">
                  <ShieldCheck size={13} />
                  <span>Verified</span>
                </span>
              </div>

              {/* Client Title */}
              <h3 className="text-xl font-editorial-headline text-text group-hover:text-accent-blue transition-colors mb-1">
                {client.name}
              </h3>

              {/* Category */}
              <div className="text-xs font-mono tracking-wider uppercase text-accent-blue mb-4">
                {client.category}
              </div>

              {/* Deliverable Details */}
              <p className="text-xs text-text-secondary leading-relaxed font-sans mb-6">
                {client.deliverable}
              </p>
            </div>

            {/* Link if live */}
            <div className="pt-4 border-t border-border/40 flex items-center justify-between text-xs font-mono">
              {client.link ? (
                <a
                  href={client.link}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-accent-blue hover:text-accent-blue-hover transition-colors flex items-center gap-1.5"
                >
                  <span>Visit Platform</span>
                  <ExternalLink size={12} />
                </a>
              ) : (
                <span className="text-text-muted">Direct Client Engagement</span>
              )}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
};
