import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { crmStorage } from '../services/crmStorage';
import { toRoman } from '../utils/crmConstants';

const CrmContext = createContext(null);

const makeId = (prefix) =>
  `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;

const formatStamp = () => {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  const hh = String(now.getHours()).padStart(2, '0');
  const mm = String(now.getMinutes()).padStart(2, '0');
  return `${y}-${m}-${d} ${hh}:${mm}`;
};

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

  useEffect(() => {
    crmStorage.save(store);
  }, [store]);

  const notify = useCallback((message, tone = 'info') => {
    setToast({ id: Date.now(), message, tone });
  }, []);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 3200);
    return () => clearTimeout(t);
  }, [toast]);

  // ── Mails ──
  const addMail = useCallback((mail) => {
    const entry = {
      id: makeId('mail'),
      fromName: mail.fromName?.trim() || 'Unknown Sender',
      fromEmail: mail.fromEmail?.trim() || '',
      subject: mail.subject?.trim() || 'New Inquiry',
      preview: (mail.body || mail.preview || '').slice(0, 120),
      body: mail.body || '',
      date: formatStamp(),
      read: false,
      starred: false,
      tag: mail.tag || 'Inquiry',
      linkedLeadId: mail.linkedLeadId || null,
    };
    setStore((prev) => ({
      ...prev,
      mails: [entry, ...(prev.mails || [])],
    }));
    notify('Message saved to inbox');
  }, [notify]);

  const updateMail = useCallback((id, patch) => {
    setStore((prev) => ({
      ...prev,
      mails: (prev.mails || []).map((m) => (m.id === id ? { ...m, ...patch } : m)),
    }));
  }, []);

  const deleteMail = useCallback((id) => {
    setStore((prev) => ({
      ...prev,
      mails: (prev.mails || []).filter((m) => m.id !== id),
    }));
    notify('Message deleted');
  }, [notify]);

  // ── Leads ──
  const addLead = useCallback((lead) => {
    const entry = {
      id: makeId('lead'),
      title: lead.title?.trim() || 'New Project Inquiry',
      contactName: lead.contactName?.trim() || 'New Contact',
      company: lead.company?.trim() || '',
      email: lead.email?.trim() || '',
      phone: lead.phone?.trim() || '',
      source: lead.source || 'Portfolio Contact',
      stage: lead.stage || 'New',
      budget: Number(lead.budget) || 0,
      probability: Number(lead.probability ?? 30),
      nextFollowUp: lead.nextFollowUp || new Date().toISOString().slice(0, 10),
      notes: lead.notes || '',
      createdAt: new Date().toISOString().slice(0, 10),
    };
    setStore((prev) => ({
      ...prev,
      leads: [entry, ...(prev.leads || [])],
    }));
    notify('Lead added', 'success');
    return entry;
  }, [notify]);

  const updateLead = useCallback((id, patch) => {
    setStore((prev) => ({
      ...prev,
      leads: (prev.leads || []).map((l) => (l.id === id ? { ...l, ...patch } : l)),
    }));
  }, []);

  const deleteLead = useCallback((id) => {
    setStore((prev) => ({
      ...prev,
      leads: (prev.leads || []).filter((l) => l.id !== id),
    }));
    notify('Lead deleted');
  }, [notify]);

  const convertMailToLead = useCallback((mailId) => {
    let created = false;
    setStore((prev) => {
      const mail = (prev.mails || []).find((m) => m.id === mailId);
      if (!mail || mail.linkedLeadId) return prev;
      created = true;
      const newLead = {
        id: makeId('lead'),
        title: mail.subject || 'Website Inquiry',
        contactName: mail.fromName || 'Contact',
        company: '',
        email: mail.fromEmail || '',
        phone: '',
        source: 'Portfolio Contact',
        stage: 'New',
        budget: 0,
        probability: 30,
        nextFollowUp: new Date().toISOString().slice(0, 10),
        notes: mail.body || mail.preview || '',
        createdAt: new Date().toISOString().slice(0, 10),
      };
      return {
        ...prev,
        leads: [newLead, ...(prev.leads || [])],
        mails: (prev.mails || []).map((m) =>
          m.id === mailId ? { ...m, read: true, linkedLeadId: newLead.id } : m
        ),
      };
    });
    if (created) notify('Promoted email to Leads pipeline', 'success');
  }, [notify]);

  // ── Journey Book Chapters ──
  const addJourneyChapter = useCallback((chapter = {}) => {
    let newId = '';
    setStore((prev) => {
      newId = makeId('chapter');
      const next = [
        ...(prev.journeyChapters || []),
        {
          id: newId,
          roman: 'I',
          title: chapter.title?.trim() || 'Next Chapter Title',
          organization: chapter.organization?.trim() || 'Organization / Milestone',
          period: chapter.period?.trim() || '2026 – Present',
          location: chapter.location?.trim() || 'Amravati, MH',
          badge: chapter.badge?.trim() || 'New Chapter',
          narrative:
            chapter.narrative ||
            'Describe what defined this chapter of your engineering journey, what you built, and how it shaped your craft.',
          takeaways: chapter.takeaways || [
            'Key milestone or measurable outcome achieved in this chapter.',
            'Technical growth, leadership moment, or shipped product highlight.',
          ],
          stack: chapter.stack || ['React.js', 'Node.js'],
          leftPageNum: '01',
          rightPageNum: '02',
        },
      ];
      return {
        ...prev,
        journeyChapters: reindexChapters(next),
      };
    });
    notify('New Journey chapter added', 'success');
    return newId;
  }, [notify]);

  const updateJourneyChapter = useCallback((id, patch) => {
    setStore((prev) => ({
      ...prev,
      journeyChapters: (prev.journeyChapters || []).map((ch) =>
        ch.id === id ? { ...ch, ...patch } : ch
      ),
    }));
  }, []);

  const moveJourneyChapter = useCallback((id, direction) => {
    setStore((prev) => {
      const list = [...(prev.journeyChapters || [])];
      const idx = list.findIndex((c) => c.id === id);
      const target = idx + direction;
      if (idx < 0 || target < 0 || target >= list.length) return prev;
      [list[idx], list[target]] = [list[target], list[idx]];
      return {
        ...prev,
        journeyChapters: reindexChapters(list),
      };
    });
  }, []);

  const deleteJourneyChapter = useCallback((id) => {
    setStore((prev) => {
      const remaining = (prev.journeyChapters || []).filter((ch) => ch.id !== id);
      return {
        ...prev,
        journeyChapters: reindexChapters(remaining),
      };
    });
    notify('Chapter removed');
  }, [notify]);

  // ── Projects ──
  const addProject = useCallback((proj = {}) => {
    const id =
      proj.id?.trim() ||
      (proj.title || 'new-project')
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)/g, '') +
        '-' +
        Date.now().toString(36).slice(-3);

    const entry = {
      id,
      title: proj.title?.trim() || 'Untitled Project',
      tagline: proj.tagline?.trim() || 'Short sharp description of what you designed and shipped.',
      category: proj.category || 'Full-Stack Web App',
      status: proj.status || 'In Development',
      isFeatured: Boolean(proj.isFeatured),
      year: proj.year || String(new Date().getFullYear()),
      technologies: proj.technologies || ['React.js', 'Tailwind CSS', 'Node.js'],
      liveUrl: proj.liveUrl || null,
      githubUrl: proj.githubUrl || null,
      image: proj.image || '/projects/trimurti-jewellers.webp',
      aspect: proj.aspect || 'landscape',
      overview: proj.overview || '',
      highlights: proj.highlights || [],
      role: proj.role || 'Full-Stack Developer',
    };
    setStore((prev) => ({
      ...prev,
      projects: [entry, ...(prev.projects || [])],
    }));
    notify('Project added', 'success');
    return id;
  }, [notify]);

  const updateProject = useCallback((id, patch) => {
    setStore((prev) => ({
      ...prev,
      projects: (prev.projects || []).map((p) => (p.id === id ? { ...p, ...patch } : p)),
    }));
  }, []);

  const deleteProject = useCallback((id) => {
    setStore((prev) => ({
      ...prev,
      projects: (prev.projects || []).filter((p) => p.id !== id),
    }));
    notify('Project removed');
  }, [notify]);

  // ── Client Collaborations Showcase ──
  const addShowcaseClient = useCallback((item = {}) => {
    const entry = {
      id: makeId('showcase'),
      name: item.name?.trim() || 'New Client Partner',
      category: item.category || 'Web Application',
      deliverable: item.deliverable || '',
      link: item.link || null,
      year: item.year || String(new Date().getFullYear()),
      verified: item.verified ?? true,
    };
    setStore((prev) => ({
      ...prev,
      clientCollaborations: [entry, ...(prev.clientCollaborations || [])],
    }));
    notify('Client showcase added', 'success');
  }, [notify]);

  const updateShowcaseClient = useCallback((id, patch) => {
    setStore((prev) => ({
      ...prev,
      clientCollaborations: (prev.clientCollaborations || []).map((c) =>
        c.id === id ? { ...c, ...patch } : c
      ),
    }));
  }, []);

  const deleteShowcaseClient = useCallback((id) => {
    setStore((prev) => ({
      ...prev,
      clientCollaborations: (prev.clientCollaborations || []).filter((c) => c.id !== id),
    }));
    notify('Client showcase removed');
  }, [notify]);

  // ── Skills ──
  const addSkillCategory = useCallback((cat = {}) => {
    const entry = {
      id: makeId('skill-cat'),
      category: cat.category?.trim() || 'New Discipline',
      description: cat.description || '',
      skills: [],
    };
    setStore((prev) => ({
      ...prev,
      skills: [...(prev.skills || []), entry],
    }));
    notify('Skill category added', 'success');
  }, [notify]);

  const updateSkillCategory = useCallback((id, patch) => {
    setStore((prev) => ({
      ...prev,
      skills: (prev.skills || []).map((c) => (c.id === id ? { ...c, ...patch } : c)),
    }));
  }, []);

  const deleteSkillCategory = useCallback((id) => {
    setStore((prev) => ({
      ...prev,
      skills: (prev.skills || []).filter((c) => c.id !== id),
    }));
    notify('Skill category removed');
  }, [notify]);

  // ── Site Config & Personal Info ──
  const updateSiteConfig = useCallback((updater) => {
    setStore((prev) => ({
      ...prev,
      siteConfig:
        typeof updater === 'function' ? updater(prev.siteConfig) : { ...prev.siteConfig, ...updater },
    }));
  }, []);

  const updatePersonalInfo = useCallback((patch) => {
    setStore((prev) => {
      const nextPersonal = { ...prev.siteConfig.personal, ...patch };
      return {
        ...prev,
        siteConfig: {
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
        },
      };
    });
  }, []);

  // ── Backup / Restore ──
  const exportStore = useCallback(() => crmStorage.exportJson(store), [store]);

  const importStore = useCallback((jsonText) => {
    const next = crmStorage.validateAndImport(jsonText);
    setStore(next);
    notify('Backup imported', 'success');
  }, [notify]);

  const resetStore = useCallback(() => {
    const next = crmStorage.reset();
    setStore(next);
    notify('Restored to default portfolio data');
  }, [notify]);

  return (
    <CrmContext.Provider
      value={{
        store,
        toast,
        notify,
        addMail,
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
