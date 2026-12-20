import { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';
import { crmStorage } from '../services/crmStorage';
import { apiRequest } from '../../lib/apiClient';
import { toRoman } from '../utils/crmConstants';

const CrmContext = createContext(null);

const reindexChapters = (chapters) =>
  chapters.map((ch, idx) => ({
    ...ch,
    roman: toRoman(idx + 1),
    leftPageNum: String(idx * 2 + 1).padStart(2, '0'),
    rightPageNum: String(idx * 2 + 2).padStart(2, '0'),
  }));

export const CrmProvider = ({ children }) => {
  const [store, setStore] = useState(() => crmStorage.load());
  const [toast, setToast] = useState(null);
  const [dbConnected, setDbConnected] = useState(false);
  const timersRef = useRef({});

  const notify = useCallback((message, tone = 'info') => {
    setToast({ id: Date.now(), message, tone });
  }, []);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 3200);
    return () => clearTimeout(t);
  }, [toast]);

  // Debounced PATCH helper so inline typing stays silky smooth without hammering MongoDB
  const debounceApi = useCallback((key, fn, delay = 450) => {
    if (timersRef.current[key]) clearTimeout(timersRef.current[key]);
    timersRef.current[key] = setTimeout(() => {
      fn().catch((err) => notify(err.message || 'Sync failed', 'error'));
    }, delay);
  }, [notify]);

  // Load live data from MongoDB on mount
  useEffect(() => {
    let active = true;
    apiRequest('/admin/bootstrap')
      .then((data) => {
        if (!active || !data) return;
        setDbConnected(true);
        setStore((prev) => ({
          ...prev,
          siteConfig: data.siteConfig
            ? {
                ...prev.siteConfig,
                ...data.siteConfig,
                personal: { ...prev.siteConfig.personal, ...(data.siteConfig.personal || {}) },
                hero: { ...prev.siteConfig.hero, ...(data.siteConfig.hero || {}) },
                about: { ...prev.siteConfig.about, ...(data.siteConfig.about || {}) },
                contact: { ...prev.siteConfig.contact, ...(data.siteConfig.contact || {}) },
              }
            : prev.siteConfig,
          projects: Array.isArray(data.projects) ? data.projects : prev.projects,
          journeyChapters: Array.isArray(data.journeyChapters)
            ? data.journeyChapters
            : prev.journeyChapters,
          clientCollaborations: Array.isArray(data.clientCollaborations)
            ? data.clientCollaborations
            : prev.clientCollaborations,
          skills: Array.isArray(data.skills) ? data.skills : prev.skills,
          mails: Array.isArray(data.mails) ? data.mails : prev.mails,
          leads: Array.isArray(data.leads) ? data.leads : prev.leads,
        }));
      })
      .catch(() => {
        if (active) setDbConnected(false);
      });
    return () => {
      active = false;
    };
  }, []);

  // Persist local mirror for instant load
  useEffect(() => {
    crmStorage.save(store);
  }, [store]);

  // ── Mails ──
  const updateMail = useCallback(
    (id, patch) => {
      setStore((prev) => ({
        ...prev,
        mails: (prev.mails || []).map((m) => (m.id === id ? { ...m, ...patch } : m)),
      }));
      apiRequest(`/admin/mails/${id}`, { method: 'PATCH', body: patch }).catch((err) =>
        notify(err.message, 'error')
      );
    },
    [notify]
  );

  const deleteMail = useCallback(
    (id) => {
      setStore((prev) => ({
        ...prev,
        mails: (prev.mails || []).filter((m) => m.id !== id),
      }));
      apiRequest(`/admin/mails/${id}`, { method: 'DELETE' }).catch((err) =>
        notify(err.message, 'error')
      );
      notify('Message deleted');
    },
    [notify]
  );

  const convertMailToLead = useCallback(
    async (mailId) => {
      try {
        const { mail, lead } = await apiRequest(`/admin/mails/${mailId}/promote`, {
          method: 'POST',
        });
        setStore((prev) => ({
          ...prev,
          mails: prev.mails.map((m) => (m.id === mailId ? mail : m)),
          leads: [lead, ...(prev.leads || []).filter((l) => l.id !== lead.id)],
        }));
        notify('Promoted email to Leads pipeline', 'success');
      } catch (err) {
        notify(err.message || 'Could not promote mail', 'error');
      }
    },
    [notify]
  );

  // ── Leads ──
  const addLead = useCallback(
    async (lead) => {
      try {
        const created = await apiRequest('/admin/leads', { method: 'POST', body: lead });
        setStore((prev) => ({ ...prev, leads: [created, ...(prev.leads || [])] }));
        notify('Lead saved to MongoDB', 'success');
        return created;
      } catch (err) {
        notify(err.message, 'error');
        return null;
      }
    },
    [notify]
  );

  const updateLead = useCallback(
    (id, patch) => {
      setStore((prev) => ({
        ...prev,
        leads: (prev.leads || []).map((l) => (l.id === id ? { ...l, ...patch } : l)),
      }));
      debounceApi(`lead-${id}`, () =>
        apiRequest(`/admin/leads/${id}`, { method: 'PATCH', body: patch })
      );
    },
    [debounceApi]
  );

  const deleteLead = useCallback(
    (id) => {
      setStore((prev) => ({
        ...prev,
        leads: (prev.leads || []).filter((l) => l.id !== id),
      }));
      apiRequest(`/admin/leads/${id}`, { method: 'DELETE' }).catch((err) =>
        notify(err.message, 'error')
      );
      notify('Lead deleted');
    },
    [notify]
  );

  // ── Journey Chapters ──
  const addJourneyChapter = useCallback(
    async (chapter = {}) => {
      try {
        const list = await apiRequest('/admin/journey', { method: 'POST', body: chapter });
        setStore((prev) => ({ ...prev, journeyChapters: list }));
        notify('Chapter added to MongoDB', 'success');
        return list[list.length - 1]?.id || '';
      } catch (err) {
        notify(err.message, 'error');
        return '';
      }
    },
    [notify]
  );

  const updateJourneyChapter = useCallback(
    (id, patch) => {
      setStore((prev) => ({
        ...prev,
        journeyChapters: (prev.journeyChapters || []).map((ch) =>
          ch.id === id ? { ...ch, ...patch } : ch
        ),
      }));
      debounceApi(`chapter-${id}`, () =>
        apiRequest(`/admin/journey/${id}`, { method: 'PATCH', body: patch })
      );
    },
    [debounceApi]
  );

  const moveJourneyChapter = useCallback(
    async (id, direction) => {
      setStore((prev) => {
        const list = [...(prev.journeyChapters || [])];
        const idx = list.findIndex((c) => c.id === id);
        const target = idx + direction;
        if (idx < 0 || target < 0 || target >= list.length) return prev;
        [list[idx], list[target]] = [list[target], list[idx]];
        return { ...prev, journeyChapters: reindexChapters(list) };
      });
      try {
        const list = await apiRequest(`/admin/journey/${id}/move`, {
          method: 'POST',
          body: { direction },
        });
        setStore((prev) => ({ ...prev, journeyChapters: list }));
      } catch (err) {
        notify(err.message, 'error');
      }
    },
    [notify]
  );

  const deleteJourneyChapter = useCallback(
    async (id) => {
      try {
        const list = await apiRequest(`/admin/journey/${id}`, { method: 'DELETE' });
        setStore((prev) => ({ ...prev, journeyChapters: list }));
        notify('Chapter removed');
      } catch (err) {
        notify(err.message, 'error');
      }
    },
    [notify]
  );

  // ── Projects ──
  const addProject = useCallback(
    async (proj = {}) => {
      try {
        const created = await apiRequest('/admin/projects', { method: 'POST', body: proj });
        setStore((prev) => ({ ...prev, projects: [created, ...(prev.projects || [])] }));
        notify('Project created in MongoDB', 'success');
        return created.id;
      } catch (err) {
        notify(err.message, 'error');
        return null;
      }
    },
    [notify]
  );

  const updateProject = useCallback(
    (id, patch) => {
      setStore((prev) => ({
        ...prev,
        projects: (prev.projects || []).map((p) => (p.id === id ? { ...p, ...patch } : p)),
      }));
      debounceApi(`proj-${id}`, () =>
        apiRequest(`/admin/projects/${id}`, { method: 'PATCH', body: patch })
      );
    },
    [debounceApi]
  );

  const deleteProject = useCallback(
    (id) => {
      setStore((prev) => ({
        ...prev,
        projects: (prev.projects || []).filter((p) => p.id !== id),
      }));
      apiRequest(`/admin/projects/${id}`, { method: 'DELETE' }).catch((err) =>
        notify(err.message, 'error')
      );
      notify('Project deleted');
    },
    [notify]
  );

  // ── Clients Showcase ──
  const addShowcaseClient = useCallback(
    async (item = {}) => {
      try {
        const created = await apiRequest('/admin/clients', { method: 'POST', body: item });
        setStore((prev) => ({
          ...prev,
          clientCollaborations: [created, ...(prev.clientCollaborations || [])],
        }));
        notify('Client showcase added', 'success');
      } catch (err) {
        notify(err.message, 'error');
      }
    },
    [notify]
  );

  const updateShowcaseClient = useCallback(
    (id, patch) => {
      setStore((prev) => ({
        ...prev,
        clientCollaborations: (prev.clientCollaborations || []).map((c) =>
          c.id === id ? { ...c, ...patch } : c
        ),
      }));
      debounceApi(`client-${id}`, () =>
        apiRequest(`/admin/clients/${id}`, { method: 'PATCH', body: patch })
      );
    },
    [debounceApi]
  );

  const deleteShowcaseClient = useCallback(
    (id) => {
      setStore((prev) => ({
        ...prev,
        clientCollaborations: (prev.clientCollaborations || []).filter((c) => c.id !== id),
      }));
      apiRequest(`/admin/clients/${id}`, { method: 'DELETE' }).catch((err) =>
        notify(err.message, 'error')
      );
      notify('Client showcase removed');
    },
    [notify]
  );

  // ── Skills ──
  const addSkillCategory = useCallback(
    async (cat = {}) => {
      try {
        const created = await apiRequest('/admin/skills', { method: 'POST', body: cat });
        setStore((prev) => ({ ...prev, skills: [...(prev.skills || []), created] }));
        notify('Skill category added', 'success');
      } catch (err) {
        notify(err.message, 'error');
      }
    },
    [notify]
  );

  const updateSkillCategory = useCallback(
    (id, patch) => {
      setStore((prev) => ({
        ...prev,
        skills: (prev.skills || []).map((c) => (c.id === id ? { ...c, ...patch } : c)),
      }));
      debounceApi(`skill-${id}`, () =>
        apiRequest(`/admin/skills/${id}`, { method: 'PATCH', body: patch })
      );
    },
    [debounceApi]
  );

  const deleteSkillCategory = useCallback(
    (id) => {
      setStore((prev) => ({
        ...prev,
        skills: (prev.skills || []).filter((c) => c.id !== id),
      }));
      apiRequest(`/admin/skills/${id}`, { method: 'DELETE' }).catch((err) =>
        notify(err.message, 'error')
      );
      notify('Skill category removed');
    },
    [notify]
  );

  // ── Site Config & Personal Info ──
  const updateSiteConfig = useCallback(
    (updater) => {
      setStore((prev) => {
        const nextCfg =
          typeof updater === 'function' ? updater(prev.siteConfig) : { ...prev.siteConfig, ...updater };
        debounceApi('site-config', () =>
          apiRequest('/admin/site-config', { method: 'PUT', body: nextCfg })
        );
        return { ...prev, siteConfig: nextCfg };
      });
    },
    [debounceApi]
  );

  const updatePersonalInfo = useCallback(
    (patch) => {
      setStore((prev) => {
        const nextPersonal = { ...prev.siteConfig.personal, ...patch };
        const nextCfg = {
          ...prev.siteConfig,
          personal: nextPersonal,
          hero: {
            ...prev.siteConfig.hero,
            firstName: nextPersonal.firstName,
            lastName: nextPersonal.lastName,
            roleTitle: nextPersonal.roleTitle,
            locationLabel: nextPersonal.locationShort,
            availabilityStatus: nextPersonal.availabilityStatus,
          },
          contact: {
            ...prev.siteConfig.contact,
            email: nextPersonal.email,
            phone: nextPersonal.phone,
            location: nextPersonal.location,
            githubUrl: nextPersonal.githubUrl,
            linkedinUrl: nextPersonal.linkedinUrl,
            responseWindow: nextPersonal.responseWindow,
          },
        };
        debounceApi('site-config', () =>
          apiRequest('/admin/site-config', { method: 'PUT', body: nextCfg })
        );
        return { ...prev, siteConfig: nextCfg };
      });
    },
    [debounceApi]
  );

  const exportStore = useCallback(() => crmStorage.exportJson(store), [store]);
  const importStore = useCallback((jsonText) => {
    const next = crmStorage.validateAndImport(jsonText);
    setStore(next);
    notify('Backup imported locally', 'success');
  }, [notify]);
  const resetStore = useCallback(() => {
    const next = crmStorage.reset();
    setStore(next);
    notify('Reset local preview cache');
  }, [notify]);

  return (
    <CrmContext.Provider
      value={{
        store,
        dbConnected,
        toast,
        notify,
        updateMail,
        deleteMail,
        convertMailToLead,
        addLead,
        updateLead,
        deleteLead,
        addJourneyChapter,
        updateJourneyChapter,
        moveJourneyChapter,
        deleteJourneyChapter,
        addProject,
        updateProject,
        deleteProject,
        addShowcaseClient,
        updateShowcaseClient,
        deleteShowcaseClient,
        addSkillCategory,
        updateSkillCategory,
        deleteSkillCategory,
        updateSiteConfig,
        updatePersonalInfo,
        exportStore,
        importStore,
        resetStore,
      }}
    >
      {children}
    </CrmContext.Provider>
  );
};

// eslint-disable-next-line react-refresh/only-export-components
export const useCrm = () => {
  const ctx = useContext(CrmContext);
  if (!ctx) throw new Error('useCrm must be used inside CrmProvider');
  return ctx;
};
