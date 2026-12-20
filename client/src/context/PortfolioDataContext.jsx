import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { projectsData as fallbackProjects } from '../data/projectsData';
import { clientCollaborationsData as fallbackClients } from '../data/clientCollaborationsData';
import { skillsData as fallbackSkills } from '../data/skillsData';
import { INITIAL_JOURNEY_CHAPTERS, INITIAL_SITE_CONFIG } from '../crm/services/crmSeedData';
import { apiRequest } from '../lib/apiClient';

const PortfolioDataContext = createContext({
  projects: fallbackProjects,
  clientCollaborations: fallbackClients,
  skills: fallbackSkills,
  journeyChapters: INITIAL_JOURNEY_CHAPTERS,
  siteConfig: INITIAL_SITE_CONFIG,
  mascotAtlasUrl: null,
  loadedFromDb: false,
  trackEvent: () => {},
});

const getSourceFromReferrer = () => {
  if (typeof document === 'undefined') return 'Direct / Bio';
  const referrer = document.referrer || '';
  if (referrer.includes('linkedin')) return 'LinkedIn';
  if (referrer.includes('github')) return 'GitHub';
  if (referrer.includes('google')) return 'Google Search';
  return referrer ? 'Referrals' : 'Direct / Bio';
};

export const PortfolioDataProvider = ({ children }) => {
  const [data, setData] = useState({
    projects: fallbackProjects,
    clientCollaborations: fallbackClients,
    skills: fallbackSkills,
    journeyChapters: INITIAL_JOURNEY_CHAPTERS,
    siteConfig: INITIAL_SITE_CONFIG,
    mascotAtlasUrl: null,
    loadedFromDb: false,
  });

  const trackEvent = useCallback(({ type = 'click', label, projectId = null, projectName = null }) => {
    apiRequest('/analytics/event', {
      method: 'POST',
      body: {
        type,
        label,
        projectId,
        projectName,
        source: getSourceFromReferrer(),
      },
    }).catch(() => {});
  }, []);

  useEffect(() => {
    let active = true;

    apiRequest('/public/portfolio')
      .then((res) => {
        if (!active || !res) return;
        const cfg = res.siteConfig
          ? {
              ...INITIAL_SITE_CONFIG,
              ...res.siteConfig,
              personal: { ...INITIAL_SITE_CONFIG.personal, ...(res.siteConfig.personal || {}) },
              hero: { ...INITIAL_SITE_CONFIG.hero, ...(res.siteConfig.hero || {}) },
              marquee:
                Array.isArray(res.siteConfig.marquee) && res.siteConfig.marquee.length > 0
                  ? res.siteConfig.marquee
                  : INITIAL_SITE_CONFIG.marquee,
              about: {
                day: { ...INITIAL_SITE_CONFIG.about.day, ...(res.siteConfig.about?.day || {}) },
                heart: {
                  ...INITIAL_SITE_CONFIG.about.heart,
                  ...(res.siteConfig.about?.heart || {}),
                },
              },
              contact: { ...INITIAL_SITE_CONFIG.contact, ...(res.siteConfig.contact || {}) },
            }
          : INITIAL_SITE_CONFIG;

        setData({
          projects: Array.isArray(res.projects) ? res.projects : fallbackProjects,
          clientCollaborations: Array.isArray(res.clientCollaborations)
            ? res.clientCollaborations
            : fallbackClients,
          skills: Array.isArray(res.skills) ? res.skills : fallbackSkills,
          journeyChapters:
            Array.isArray(res.journeyChapters) && res.journeyChapters.length > 0
              ? res.journeyChapters
              : INITIAL_JOURNEY_CHAPTERS,
          siteConfig: cfg,
          mascotAtlasUrl: cfg.hero?.mascotAtlasUrl || null,
          loadedFromDb: true,
        });
      })
      .catch(() => {
        // Fallback keeps site working if API is offline
      });

    trackEvent({ type: 'view', label: 'Portfolio View' });

    const startedAt = Date.now();
    let sentDuration = false;
    const sendSessionMetric = () => {
      if (sentDuration) return;
      sentDuration = true;
      const elapsedSec = Math.min(7200, Math.max(1, Math.round((Date.now() - startedAt) / 1000)));
      const payload = JSON.stringify({
        type: 'view',
        label: 'Session End',
        source: getSourceFromReferrer(),
        sessionDurationSec: elapsedSec,
        bounced: elapsedSec < 10,
      });
      const base = (import.meta.env?.VITE_API_URL || '/api').replace(/\/$/, '');
      if (navigator.sendBeacon) {
        navigator.sendBeacon(
          `${base}/analytics/event`,
          new Blob([payload], { type: 'application/json' })
        );
      }
    };

    const onVisibility = () => {
      if (document.visibilityState === 'hidden') sendSessionMetric();
    };
    window.addEventListener('pagehide', sendSessionMetric);
    document.addEventListener('visibilitychange', onVisibility);

    return () => {
      active = false;
      window.removeEventListener('pagehide', sendSessionMetric);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [trackEvent]);

  return (
    <PortfolioDataContext.Provider value={{ ...data, trackEvent }}>
      {children}
    </PortfolioDataContext.Provider>
  );
};

// eslint-disable-next-line react-refresh/only-export-components
export const usePortfolioData = () => useContext(PortfolioDataContext);
