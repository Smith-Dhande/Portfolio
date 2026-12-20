import { useState, useEffect, useMemo, useRef } from 'react';
import { Search, ArrowRight, X } from 'lucide-react';
import { useCrm } from '../context/CrmContext';
import { NAV_ITEMS } from '../utils/crmConstants';

export const CommandPalette = ({ onClose, onNavigate }) => {
  const { store } = useCrm();
  const [query, setQuery] = useState('');
  const inputRef = useRef(null);

  useEffect(() => {
    inputRef.current?.focus();
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    const items = [];

    NAV_ITEMS.forEach((nav) => {
      if (!q || nav.label.toLowerCase().includes(q)) {
        items.push({
          id: `nav-${nav.id}`,
          group: 'Workspace',
          title: nav.label,
          subtitle: 'Jump to section',
          action: () => onNavigate(nav.id),
        });
      }
    });

    store.leads.forEach((lead) => {
      if (
        !q ||
        lead.title.toLowerCase().includes(q) ||
        lead.contactName.toLowerCase().includes(q) ||
        (lead.company || '').toLowerCase().includes(q)
      ) {
        items.push({
          id: `lead-${lead.id}`,
          group: 'Leads',
          title: lead.title,
          subtitle: `${lead.contactName} · ${lead.stage}`,
          action: () => onNavigate('leads', { search: lead.title }),
        });
      }
    });

    store.clients.forEach((client) => {
      if (
        !q ||
        client.name.toLowerCase().includes(q) ||
        (client.contactPerson || '').toLowerCase().includes(q)
      ) {
        items.push({
          id: `client-${client.id}`,
          group: 'Clients',
          title: client.name,
          subtitle: `${client.contactPerson || 'Client'} · ${client.status}`,
          action: () => onNavigate('clients', { search: client.name }),
        });
      }
    });

    store.projects.forEach((proj) => {
      if (
        !q ||
        proj.title.toLowerCase().includes(q) ||
        proj.category.toLowerCase().includes(q)
      ) {
        items.push({
          id: `proj-${proj.id}`,
          group: 'Portfolio CMS',
          title: proj.title,
          subtitle: `${proj.category} · ${proj.year}`,
          action: () => onNavigate('cms', { tab: 'projects', search: proj.title }),
        });
      }
    });

    return items.slice(0, 14);
  }, [query, store, onNavigate]);

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-[12vh] px-4">
      <div className="fixed inset-0 bg-black/50 backdrop-blur-xs" onClick={onClose} />
      <div className="relative w-full max-w-xl rounded-2xl border border-border bg-bg-secondary shadow-2xl overflow-hidden z-10">
        <div className="flex items-center gap-3 px-4 py-3 border-b border-border">
          <Search size={16} className="text-text-muted shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search leads, clients, portfolio projects, or sections..."
            className="w-full bg-transparent text-sm text-text placeholder:text-text-muted focus:outline-none"
          />
          <button
            type="button"
            onClick={onClose}
            className="p-1 rounded-md text-text-muted hover:text-text"
            aria-label="Close search"
          >
            <X size={15} />
          </button>
        </div>

        <div className="max-h-80 overflow-y-auto p-2 space-y-1">
          {results.length === 0 ? (
            <div className="py-10 text-center text-xs font-mono text-text-muted">
              No matching records found.
            </div>
          ) : (
            results.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  item.action();
                  onClose();
                }}
                className="w-full flex items-center justify-between gap-3 px-3 py-2.5 rounded-xl text-left hover:bg-bg-tertiary transition-colors group"
              >
                <div className="min-w-0">
                  <div className="text-sm font-medium text-text truncate">{item.title}</div>
                  <div className="text-xs text-text-secondary truncate">{item.subtitle}</div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <span className="text-[10px] font-mono uppercase tracking-wider px-2 py-0.5 rounded-full bg-bg border border-border text-text-muted">
                    {item.group}
                  </span>
                  <ArrowRight
                    size={13}
                    className="text-text-muted group-hover:text-accent-blue transition-colors"
                  />
                </div>
              </button>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
