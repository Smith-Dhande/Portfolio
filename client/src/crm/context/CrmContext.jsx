import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { crmStorage } from '../services/crmStorage';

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

  const appendActivity = (prev, type, message) => [
    { id: makeId('act'), timestamp: formatStamp(), type, message },
    ...(prev.activities || []).slice(0, 29),
  ];

  // ── Tasks ──
  const addTask = useCallback((task) => {
    const entry = {
      id: makeId('task'),
      title: task.title?.trim() || 'Untitled follow-up',
      dueDate: task.dueDate || new Date().toISOString().slice(0, 10),
      priority: task.priority || 'Medium',
      linkedLabel: task.linkedLabel || 'Studio',
      done: false,
    };
    setStore((prev) => ({
      ...prev,
      tasks: [entry, ...prev.tasks],
      activities: appendActivity(prev, 'Task', `Added task: "${entry.title}"`),
    }));
    notify('Task added');
  }, [notify]);

  const updateTask = useCallback((id, patch) => {
    setStore((prev) => ({
      ...prev,
      tasks: prev.tasks.map((t) => (t.id === id ? { ...t, ...patch } : t)),
    }));
  }, []);

  const deleteTask = useCallback((id) => {
    setStore((prev) => ({
      ...prev,
      tasks: prev.tasks.filter((t) => t.id !== id),
    }));
    notify('Task removed');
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
      source: lead.source || 'Direct',
      stage: lead.stage || 'New',
      budget: Number(lead.budget) || 0,
      probability: Number(lead.probability ?? 30),
      nextFollowUp: lead.nextFollowUp || new Date().toISOString().slice(0, 10),
      notes: lead.notes || '',
      createdAt: new Date().toISOString().slice(0, 10),
    };
    setStore((prev) => ({
      ...prev,
      leads: [entry, ...prev.leads],
      activities: appendActivity(prev, 'Lead', `Logged inquiry "${entry.title}" (${entry.contactName})`),
    }));
    notify('Lead added to pipeline');
  }, [notify]);

  const updateLead = useCallback((id, patch) => {
    setStore((prev) => ({
      ...prev,
      leads: prev.leads.map((l) => (l.id === id ? { ...l, ...patch } : l)),
    }));
  }, []);

  const deleteLead = useCallback((id) => {
    setStore((prev) => ({
      ...prev,
      leads: prev.leads.filter((l) => l.id !== id),
    }));
    notify('Lead deleted');
  }, [notify]);

  const convertLeadToClient = useCallback((leadId) => {
    let createdClientName = '';
    setStore((prev) => {
      const lead = prev.leads.find((l) => l.id === leadId);
      if (!lead) return prev;
      const clientName = lead.company?.trim() || lead.contactName || lead.title;
      createdClientName = clientName;
      const newClient = {
        id: makeId('client'),
        name: clientName,
        contactPerson: lead.contactName || clientName,
        email: lead.email || '',
        phone: lead.phone || '',
        status: 'Active',
        contractValue: Number(lead.budget) || 0,
        website: '',
        linkedProjectId: '',
        joinedAt: new Date().toISOString().slice(0, 10),
        deliverables: [
          { id: makeId('del'), title: lead.title || 'Initial Build Scope', done: false },
        ],
        commsLog: [
          {
            id: makeId('comm'),
            channel: 'Note',
            date: new Date().toISOString().slice(0, 10),
            summary: `Converted from pipeline lead. ${lead.notes || ''}`.trim(),
          },
        ],
      };
      return {
        ...prev,
        leads: prev.leads.map((l) =>
          l.id === leadId ? { ...l, stage: 'Won', probability: 100 } : l
        ),
        clients: [newClient, ...prev.clients],
        activities: appendActivity(prev, 'Deal', `Converted "${clientName}" into an active client`),
      };
    });
    if (createdClientName) {
      notify(`${createdClientName} added to Clients Hub`, 'success');
    }
  }, [notify]);

  // ── Clients ──
  const addClient = useCallback((client) => {
    const entry = {
      id: makeId('client'),
      name: client.name?.trim() || 'New Client',
      contactPerson: client.contactPerson?.trim() || '',
      email: client.email?.trim() || '',
      phone: client.phone?.trim() || '',
      status: client.status || 'Active',
      contractValue: Number(client.contractValue) || 0,
      website: client.website?.trim() || '',
      linkedProjectId: client.linkedProjectId || '',
      joinedAt: new Date().toISOString().slice(0, 10),
      deliverables: [],
      commsLog: [],
    };
    setStore((prev) => ({
      ...prev,
      clients: [entry, ...prev.clients],
      activities: appendActivity(prev, 'Client', `Added client "${entry.name}"`),
    }));
    notify('Client created');
  }, [notify]);

  const updateClient = useCallback((id, patch) => {
    setStore((prev) => ({
      ...prev,
      clients: prev.clients.map((c) => (c.id === id ? { ...c, ...patch } : c)),
    }));
  }, []);

  const deleteClient = useCallback((id) => {
    setStore((prev) => ({
      ...prev,
      clients: prev.clients.filter((c) => c.id !== id),
    }));
    notify('Client removed');
  }, [notify]);

  // ── Revenue Ledger ──
  const addRevenueEntry = useCallback((entry) => {
    const item = {
      id: makeId('rev'),
      date: entry.date || new Date().toISOString().slice(0, 10),
      title: entry.title?.trim() || 'Project Milestone',
      clientName: entry.clientName?.trim() || 'Direct Client',
      category: entry.category || 'Full-Stack Web App',
      amount: Number(entry.amount) || 0,
      status: entry.status || 'Pending',
      method: entry.method || 'Bank Transfer',
    };
    setStore((prev) => ({
      ...prev,
      revenueEntries: [item, ...prev.revenueEntries],
      activities: appendActivity(
        prev,
        'Revenue',
        `Recorded ₹${item.amount.toLocaleString('en-IN')} (${item.status}) for ${item.clientName}`
      ),
    }));
    notify('Payment entry logged');
  }, [notify]);

  const updateRevenueEntry = useCallback((id, patch) => {
    setStore((prev) => ({
      ...prev,
      revenueEntries: prev.revenueEntries.map((r) => (r.id === id ? { ...r, ...patch } : r)),
    }));
  }, []);

  const deleteRevenueEntry = useCallback((id) => {
    setStore((prev) => ({
      ...prev,
      revenueEntries: prev.revenueEntries.filter((r) => r.id !== id),
    }));
    notify('Ledger entry deleted');
  }, [notify]);

  const updateMonthlyTarget = useCallback((monthlyTarget) => {
    setStore((prev) => ({ ...prev, monthlyTarget: Number(monthlyTarget) || 0 }));
  }, []);

  // ── Portfolio CMS: Projects ──
  const addProject = useCallback((proj) => {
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
      tagline: proj.tagline?.trim() || 'Project summary tagline.',
      category: proj.category || 'Full-Stack Web App',
      status: proj.status || 'In Development',
      isFeatured: Boolean(proj.isFeatured),
      year: proj.year || String(new Date().getFullYear()),
      technologies: proj.technologies || ['React.js', 'Tailwind CSS'],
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
      projects: [entry, ...prev.projects],
      activities: appendActivity(prev, 'CMS', `Created portfolio project "${entry.title}"`),
    }));
    notify('Project added to CMS');
  }, [notify]);

  const updateProject = useCallback((id, patch) => {
    setStore((prev) => ({
      ...prev,
      projects: prev.projects.map((p) => (p.id === id ? { ...p, ...patch } : p)),
    }));
  }, []);

  const deleteProject = useCallback((id) => {
    setStore((prev) => ({
      ...prev,
      projects: prev.projects.filter((p) => p.id !== id),
    }));
    notify('Project deleted from CMS');
  }, [notify]);

  // ── Portfolio CMS: Client Collaborations Showcase ──
  const addShowcaseClient = useCallback((item) => {
    const entry = {
      id: makeId('showcase'),
      name: item.name?.trim() || 'New Client Showcase',
      category: item.category || 'Web Application',
      deliverable: item.deliverable || '',
      link: item.link || null,
      year: item.year || String(new Date().getFullYear()),
      verified: item.verified ?? true,
    };
    setStore((prev) => ({
      ...prev,
      clientCollaborations: [entry, ...prev.clientCollaborations],
    }));
    notify('Showcase client added');
  }, [notify]);

  const updateShowcaseClient = useCallback((id, patch) => {
    setStore((prev) => ({
      ...prev,
      clientCollaborations: prev.clientCollaborations.map((c) =>
        c.id === id ? { ...c, ...patch } : c
      ),
    }));
  }, []);

  const deleteShowcaseClient = useCallback((id) => {
    setStore((prev) => ({
      ...prev,
      clientCollaborations: prev.clientCollaborations.filter((c) => c.id !== id),
    }));
    notify('Showcase client removed');
  }, [notify]);

  // ── Portfolio CMS: Experience ──
  const addExperience = useCallback((exp) => {
    const entry = {
      id: makeId('exp'),
      role: exp.role?.trim() || 'New Role / Milestone',
      organization: exp.organization?.trim() || 'Organization',
      location: exp.location || 'India',
      period: exp.period || '2026',
      badge: exp.badge || 'Milestone',
      description: exp.description || '',
      responsibilities: exp.responsibilities || [],
      technologies: exp.technologies || [],
    };
    setStore((prev) => ({
      ...prev,
      experience: [entry, ...prev.experience],
    }));
    notify('Experience entry added');
  }, [notify]);

  const updateExperience = useCallback((id, patch) => {
    setStore((prev) => ({
      ...prev,
      experience: prev.experience.map((e) => (e.id === id ? { ...e, ...patch } : e)),
    }));
  }, []);

  const deleteExperience = useCallback((id) => {
    setStore((prev) => ({
      ...prev,
      experience: prev.experience.filter((e) => e.id !== id),
    }));
    notify('Experience entry removed');
  }, [notify]);

  // ── Portfolio CMS: Skills ──
  const addSkillCategory = useCallback((cat) => {
    const entry = {
      id: makeId('skill-cat'),
      category: cat.category?.trim() || 'New Discipline',
      description: cat.description || '',
      skills: [],
    };
    setStore((prev) => ({
      ...prev,
      skills: [...prev.skills, entry],
    }));
    notify('Skill category created');
  }, [notify]);

  const updateSkillCategory = useCallback((id, patch) => {
    setStore((prev) => ({
      ...prev,
      skills: prev.skills.map((c) => (c.id === id ? { ...c, ...patch } : c)),
    }));
  }, []);

  const deleteSkillCategory = useCallback((id) => {
    setStore((prev) => ({
      ...prev,
      skills: prev.skills.filter((c) => c.id !== id),
    }));
    notify('Skill category removed');
  }, [notify]);

  // ── Portfolio CMS: Site Config ──
  const updateSiteConfig = useCallback((updater) => {
    setStore((prev) => ({
      ...prev,
      siteConfig:
        typeof updater === 'function' ? updater(prev.siteConfig) : { ...prev.siteConfig, ...updater },
    }));
  }, []);

  // ── Backup / Restore ──
  const exportStore = useCallback(() => crmStorage.exportJson(store), [store]);

  const importStore = useCallback((jsonText) => {
    const next = crmStorage.validateAndImport(jsonText);
    setStore(next);
    notify('CRM backup imported', 'success');
  }, [notify]);

  const resetStore = useCallback(() => {
    const next = crmStorage.reset();
    setStore(next);
    notify('CRM restored to initial portfolio defaults');
  }, [notify]);

  return (
    <CrmContext.Provider
      value={{
        store,
        toast,
        notify,
        addTask,
        updateTask,
        deleteTask,
        addLead,
        updateLead,
        deleteLead,
        convertLeadToClient,
        addClient,
        updateClient,
        deleteClient,
        addRevenueEntry,
        updateRevenueEntry,
        deleteRevenueEntry,
        updateMonthlyTarget,
        addProject,
        updateProject,
        deleteProject,
        addShowcaseClient,
        updateShowcaseClient,
        deleteShowcaseClient,
        addExperience,
        updateExperience,
        deleteExperience,
        addSkillCategory,
        updateSkillCategory,
        deleteSkillCategory,
        updateSiteConfig,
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
