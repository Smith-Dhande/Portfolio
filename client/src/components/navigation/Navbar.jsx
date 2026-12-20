import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Menu, X, ArrowUpRight } from 'lucide-react';
import { PullCordSwitch } from '../theme-switch/PullCordSwitch';
import { Link, useLocation } from 'react-router-dom';
import { usePortfolioData } from '../../context/PortfolioDataContext';

export const Navbar = () => {
  const { siteConfig } = usePortfolioData();
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const location = useLocation();

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 30);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const navLinks = [
    { name: 'Selected Work', href: '#projects' },
    { name: 'Capabilities', href: '#skills' },
    { name: 'Experience', href: '#experience' },
    { name: 'About', href: '#about' },
    { name: 'Contact', href: '#contact' },
  ];

  const handleNavClick = (e, href) => {
    setMobileMenuOpen(false);
    if (location.pathname !== '/') {
      return;
    }
    e.preventDefault();
    const target = document.querySelector(href);
    if (target) {
      target.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <header className="fixed top-0 left-0 right-0 z-40 px-4 md:px-8 pt-4 pb-2 transition-all duration-300 pointer-events-none">
      <div className="max-w-7xl mx-auto relative pointer-events-auto">
        {/* Sleek, normal height navbar pill */}
        <div
          className={`w-full flex items-center justify-between px-6 py-2.5 sm:py-3 rounded-2xl border backdrop-blur-md transition-all duration-300 ${
            scrolled ? 'navbar-surface-scrolled' : 'navbar-surface'
          }`}
        >
          {/* Brand Name & Title with exact Hero Typography Pairing */}
          <Link
            to="/"
            className="flex flex-col justify-center focus:outline-none group select-none"
          >
            <span className="font-editorial-headline italic text-xl sm:text-2xl text-text group-hover:text-accent-blue transition-colors leading-none tracking-tight">
              {siteConfig.personal?.fullName
                ? `${siteConfig.personal.firstName || 'Sumit'} ${
                    siteConfig.personal.lastName
                      ? siteConfig.personal.lastName.charAt(0) +
                        siteConfig.personal.lastName.slice(1).toLowerCase()
                      : 'Dhande'
                  }`
                : 'Sumit Dhande'}
            </span>
            <span className="font-editorial-impact text-[11px] sm:text-xs tracking-wider uppercase text-accent-blue group-hover:text-accent-blue-hover transition-colors mt-0.5 leading-none">
              {siteConfig.hero?.roleTitle || siteConfig.personal?.roleTitle || 'Full-Stack Developer'}
            </span>
          </Link>

          {/* Nav Items on the Right */}
          <div className="flex items-center gap-7">
            <nav className="hidden md:flex items-center gap-7 text-xs font-mono tracking-wider uppercase">
              {navLinks.map((link) => (
                <a
                  key={link.name}
                  href={link.href}
                  onClick={(e) => handleNavClick(e, link.href)}
                  className="text-text-secondary hover:text-accent-blue transition-colors relative py-1 after:content-[''] after:absolute after:bottom-0 after:left-0 after:w-0 after:h-[1.5px] after:bg-accent-blue hover:after:w-full after:transition-all after:duration-300"
                >
                  {link.name}
                </a>
              ))}
            </nav>

            {/* Mobile Menu Button */}
            <button
              type="button"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="md:hidden p-2 rounded-xl border border-border bg-bg-secondary text-text hover:bg-bg-tertiary transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-accent-blue"
              aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
            >
              {mobileMenuOpen ? <X size={18} /> : <Menu size={18} />}
            </button>
          </div>
        </div>

        {/* Physical Hanging Pull Cord Light Switch:
            Tied directly to the underside of the navbar on the right, hanging down into the viewport */}
        <div className="absolute right-6 sm:right-10 top-full -mt-0.5 z-50 pointer-events-auto">
          <PullCordSwitch />
        </div>

        {/* Mobile Drawer Navigation */}
        <AnimatePresence>
          {mobileMenuOpen && (
            <motion.div
              initial={{ opacity: 0, y: -10, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -10, scale: 0.98 }}
              transition={{ duration: 0.2 }}
              className="md:hidden mt-2 rounded-2xl navbar-drawer backdrop-blur-xl border p-6 shadow-2xl flex flex-col gap-4"
            >
              {navLinks.map((link) => (
                <a
                  key={link.name}
                  href={link.href}
                  onClick={(e) => handleNavClick(e, link.href)}
                  className="text-base font-editorial-impact tracking-wider uppercase text-text hover:text-accent-blue py-2 border-b border-border flex items-center justify-between"
                >
                  <span>{link.name}</span>
                  <ArrowUpRight size={16} className="text-accent-blue" />
                </a>
              ))}
              <div className="pt-2 flex items-center justify-between text-xs font-mono text-text-secondary">
                <span>smithdhande@gmail.com</span>
                <span>+91 9823435583</span>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </header>
  );
};
