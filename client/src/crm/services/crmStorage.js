import { createInitialCrmStore } from './crmSeedData';

const STORAGE_KEY = 'sumit_portfolio_crm_v1';

export const crmStorage = {
  load() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        const seeded = createInitialCrmStore();
        localStorage.setItem(STORAGE_KEY, JSON.stringify(seeded));
        return seeded;
      }
      const parsed = JSON.parse(raw);
      const base = createInitialCrmStore();
      return {
        ...base,
        ...parsed,
        journeyChapters:
          Array.isArray(parsed.journeyChapters) && parsed.journeyChapters.length > 0
            ? parsed.journeyChapters
            : base.journeyChapters,
        mails: Array.isArray(parsed.mails) ? parsed.mails : base.mails,
        siteConfig: {
          ...base.siteConfig,
          ...(parsed.siteConfig || {}),
          personal: {
            ...base.siteConfig.personal,
            ...(parsed.siteConfig?.personal || {}),
          },
          hero: { ...base.siteConfig.hero, ...(parsed.siteConfig?.hero || {}) },
          about: { ...base.siteConfig.about, ...(parsed.siteConfig?.about || {}) },
          contact: { ...base.siteConfig.contact, ...(parsed.siteConfig?.contact || {}) },
        },
      };
    } catch {
      return createInitialCrmStore();
    }
  },

  save(store) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
    } catch {
      // ignore storage errors
    }
  },

  reset() {
    const seeded = createInitialCrmStore();
    localStorage.setItem(STORAGE_KEY, JSON.stringify(seeded));
    return seeded;
  },

  exportJson(store) {
    return JSON.stringify(store, null, 2);
  },

  validateAndImport(jsonString) {
    const parsed = JSON.parse(jsonString);
    if (!parsed || typeof parsed !== 'object') {
      throw new Error('Invalid JSON structure.');
    }
    if (!Array.isArray(parsed.projects) || !Array.isArray(parsed.leads)) {
      throw new Error('Backup JSON must include projects and leads arrays.');
    }
    const base = createInitialCrmStore();
    const merged = { ...base, ...parsed };
    this.save(merged);
    return merged;
  },
};
