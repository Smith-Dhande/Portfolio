import { ArrowUp } from 'lucide-react';
import { usePortfolioData } from '../../context/PortfolioDataContext';

export const Footer = () => {
  const { siteConfig } = usePortfolioData();
  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="w-full py-10 px-4 md:px-8 border-t border-border bg-bg-secondary dark:bg-bg text-text-secondary text-xs font-mono">
      <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-6">
        {/* Left */}
        <div className="flex flex-col sm:flex-row items-center gap-2 sm:gap-4 text-center sm:text-left">
          <span className="text-text font-semibold uppercase tracking-wider">
            © {new Date().getFullYear()}{' '}
            <span className="text-accent-blue">
              {siteConfig.personal?.fullName || 'Sumit Vijay Dhande'}
            </span>
          </span>
          <span className="hidden sm:inline text-border">•</span>
          <span>Crafted with React, Tailwind & Motion</span>
        </div>

        {/* Center / Time Zone */}
        <div className="flex items-center gap-2 text-text-muted">
          <span>
            {siteConfig.personal?.location || 'Amravati, India'} (
            {siteConfig.personal?.timezone || 'IST / UTC+5:30'})
          </span>
        </div>

        {/* Right / Scroll Top */}
        <button
          type="button"
          onClick={scrollToTop}
          className="flex items-center gap-1.5 hover:text-accent-blue transition-colors p-2 rounded-lg hover:bg-bg-secondary"
          aria-label="Back to top"
        >
          <span>Back to Top</span>
          <ArrowUp size={14} />
        </button>
      </div>
    </footer>
  );
};
