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
      // Merge with defaults for any missing top-level keys across upgrades
      const base = createInitialCrmStore();
      return {
        ...base,
        ...parsed,
        siteConfig: {
          ...base.siteConfig,
          ...(parsed.siteConfig || {}),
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
      // Handle quota errors silently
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
    if (!Array.isArray(parsed.projects) || !Array.isArray(parsed.leads) || !Array.isArray(parsed.clients)) {
      throw new Error('Backup JSON must include projects, leads, and clients arrays.');
    }
    const base = createInitialCrmStore();
    const merged = { ...base, ...parsed };
    this.save(merged);
    return merged;
  },
};
