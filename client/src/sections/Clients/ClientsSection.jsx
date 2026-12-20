import { usePortfolioData } from '../../context/PortfolioDataContext';
import { Handshake, ExternalLink, ShieldCheck } from 'lucide-react';

const ClientCard = ({ client }) => (
  <article className="w-[260px] sm:w-[300px] shrink-0 p-4 sm:p-5 rounded-2xl bg-bg-secondary border border-border hover:border-accent-blue transition-colors duration-300 flex flex-col justify-between gap-3 group">
    <div>
      {/* Top Row: Year & Verified Tag */}
      <div className="flex items-center justify-between text-[11px] font-mono text-text-secondary mb-2">
        <span className="font-semibold text-text">{client.year}</span>
        {client.verified !== false && (
          <span className="flex items-center gap-1 text-[11px] text-emerald-700 dark:text-emerald-400 font-semibold font-mono">
            <ShieldCheck size={12} />
            <span>Verified</span>
          </span>
        )}
      </div>

      {/* Client Title */}
      <h3 className="text-lg sm:text-xl font-editorial-headline text-text group-hover:text-accent-blue transition-colors leading-snug truncate">
        {client.name}
      </h3>

      {/* Category */}
      <div className="text-[11px] font-mono tracking-wider uppercase text-accent-blue mt-0.5 truncate">
        {client.category}
      </div>
    </div>

    {/* Link if live */}
    <div className="pt-2.5 border-t border-border flex items-center justify-between text-xs font-mono">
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
  </article>
);

const ClientMarqueeStrip = ({ clients, direction = 'ltr', label }) => {
  const animClass =
    direction === 'ltr' ? 'animate-carousel-ltr' : 'animate-carousel-rtl';
  // Repeat each half twice so full-bleed tracks exceed ultra-wide viewports cleanly
  const repeatedClients = [...clients, ...clients];

  return (
    <div
      className="w-full overflow-hidden py-0.5"
      aria-label={label}
    >
      <div className={`flex w-max will-change-transform ${animClass}`}>
        {[0, 1].map((dupIndex) => (
          <div
            key={dupIndex}
            aria-hidden={dupIndex === 1 || undefined}
            className="flex shrink-0 gap-4 pr-4"
          >
            {repeatedClients.map((client, idx) => (
              <ClientCard key={`${dupIndex}-${idx}-${client.name}`} client={client} />
            ))}
          </div>
        ))}
      </div>
    </div>
  );
};

export const ClientsSection = () => {
  const { clientCollaborations: clientCollaborationsData } = usePortfolioData();
  const midpoint = Math.ceil(clientCollaborationsData.length / 2);
  const topStripClients = clientCollaborationsData.slice(0, midpoint);
  const bottomStripClients = clientCollaborationsData.slice(midpoint);

  return (
    <section
      id="clients"
      className="py-16 md:py-20 border-t border-border scroll-mt-20 overflow-hidden"
    >
      {/* Editorial Header */}
      <div className="px-4 md:px-8 max-w-7xl mx-auto">
        <div className="flex flex-col md:flex-row md:items-end justify-between pb-8 mb-10 border-b border-border gap-6">
          <div>
            <div className="flex items-center gap-2 text-xs font-mono tracking-widest uppercase text-accent-blue mb-3">
              <Handshake size={13} />
              <span>04 // Commercial &amp; Client Collaborations</span>
            </div>
            <h2 className="text-3xl sm:text-4xl md:text-5xl font-editorial-headline font-normal text-text">
              <span className="text-accent-blue">Worked</span> for businesses.
            </h2>
          </div>
          <p className="text-sm text-text-secondary max-w-md font-sans leading-relaxed">
            Real businesses, institutions, and independent founders I partnered with to architect
            and deliver web platforms, e-commerce storefronts, and management systems.
          </p>
        </div>
      </div>

      {/* Full-Bleed Dual Counter-Scrolling Strips (Edge to Edge, No Blur Margins) */}
      <div className="w-full space-y-4">
        <ClientMarqueeStrip
          clients={topStripClients}
          direction="ltr"
          label="Businesses strip moving left to right"
        />
        <ClientMarqueeStrip
          clients={bottomStripClients}
          direction="rtl"
          label="Businesses strip moving right to left"
        />
      </div>
    </section>
  );
};
