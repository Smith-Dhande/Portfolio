import { usePortfolioData } from '../../context/PortfolioDataContext';

export const MarqueeSection = () => {
  const { siteConfig } = usePortfolioData();
  const items = siteConfig.marquee?.length
    ? siteConfig.marquee
    : [
        'FULL-STACK DEVELOPMENT',
        'CREATIVE ENGINEERING',
      ];

  return (
    <section 
      id="marquee"
      className="relative w-full py-6 sm:py-8 bg-bg-secondary border-y border-border overflow-hidden select-none"
      aria-label="Core disciplines marquee"
    >
      <div className="flex mask-fade-x overflow-hidden">
        {/* Infinite Looping Track 1 */}
        <div className="flex items-center shrink-0 gap-8 sm:gap-12 animate-marquee pr-8 sm:pr-12">
          {items.map((item, idx) => (
            <div key={`track1-${idx}`} className="flex items-center gap-8 sm:gap-12">
              <span className="text-xl sm:text-2xl md:text-3xl font-editorial-impact tracking-wider text-text uppercase whitespace-nowrap hover:text-accent-blue transition-colors">
                {item}
              </span>
              <span className="w-2.5 h-2.5 rounded-full bg-accent-blue shrink-0" />
            </div>
          ))}
        </div>

        {/* Infinite Looping Track 2 (Clone for seamless loop) */}
        <div className="flex items-center shrink-0 gap-8 sm:gap-12 animate-marquee pr-8 sm:pr-12" aria-hidden="true">
          {items.map((item, idx) => (
            <div key={`track2-${idx}`} className="flex items-center gap-8 sm:gap-12">
              <span className="text-xl sm:text-2xl md:text-3xl font-editorial-impact tracking-wider text-text uppercase whitespace-nowrap hover:text-accent-blue transition-colors">
                {item}
              </span>
              <span className="w-2.5 h-2.5 rounded-full bg-accent-blue shrink-0" />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
