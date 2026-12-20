import { createContext, useContext, useEffect, useState } from 'react';
import { projectsData as fallbackProjects } from '../data/projectsData';
import { clientCollaborationsData as fallbackClients } from '../data/clientCollaborationsData';
import { skillsData as fallbackSkills } from '../data/skillsData';
import { apiRequest } from '../lib/apiClient';

const PortfolioDataContext = createContext({
  projects: fallbackProjects,
  clientCollaborations: fallbackClients,
  skills: fallbackSkills,
  journeyChapters: null,
  siteConfig: null,
  mascotAtlasUrl: null,
});

export const PortfolioDataProvider = ({ children }) => {
  const [data, setData] = useState({
    projects: fallbackProjects,
    clientCollaborations: fallbackClients,
    skills: fallbackSkills,
    journeyChapters: null,
    siteConfig: null,
    mascotAtlasUrl: null,
  });

  useEffect(() => {
    let active = true;

    apiRequest('/public/portfolio')
      .then((res) => {
        if (!active || !res) return;
        setData({
          projects:
            Array.isArray(res.projects) && res.projects.length > 0
              ? res.projects
              : fallbackProjects,
          clientCollaborations:
            Array.isArray(res.clientCollaborations) && res.clientCollaborations.length > 0
              ? res.clientCollaborations
              : fallbackClients,
          skills:
            Array.isArray(res.skills) && res.skills.length > 0
              ? res.skills
              : fallbackSkills,
          journeyChapters:
            Array.isArray(res.journeyChapters) && res.journeyChapters.length > 0
              ? res.journeyChapters
              : null,
          siteConfig: res.siteConfig || null,
          mascotAtlasUrl: res.siteConfig?.hero?.mascotAtlasUrl || null,
        });
      })
      .catch(() => {
        // Keep seamless local fallback when backend server is offline
      });

    // Fire lightweight page-view event
    const referrer = document.referrer || '';
    const source = referrer.includes('linkedin')
      ? 'LinkedIn'
      : referrer.includes('github')
        ? 'GitHub'
        : referrer.includes('google')
          ? 'Google Search'
          : 'Direct / Bio';

    apiRequest('/analytics/event', {
      method: 'POST',
      body: { type: 'view', label: 'Portfolio View', source },
    }).catch(() => {});

    return () => {
      active = false;
    };
  }, []);

  return (
    <PortfolioDataContext.Provider value={data}>
      {children}
    </PortfolioDataContext.Provider>
  );
};

// eslint-disable-next-line react-refresh/only-export-components
export const usePortfolioData = () => useContext(PortfolioDataContext);
