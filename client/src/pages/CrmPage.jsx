import { useState, useEffect, useCallback } from 'react';
import { Menu, Search } from 'lucide-react';
import { CrmProvider, useCrm } from '../crm/context/CrmContext';
import { authService } from '../crm/services/authService';
import { CrmAuthGate } from '../crm/components/CrmAuthGate';
import { CrmSidebar } from '../crm/components/CrmSidebar';
import { CommandPalette } from '../crm/components/CommandPalette';
import { NAV_ITEMS } from '../crm/utils/crmConstants';
import { DashboardView } from '../crm/views/DashboardView';
import { ManageContentView } from '../crm/views/ManageContentView';
import { MailsLeadsView } from '../crm/views/MailsLeadsView';
import { PersonalInfoView } from '../crm/views/PersonalInfoView';
import { SettingsView } from '../crm/views/SettingsView';
import { useDocumentMeta } from '../hooks/useDocumentMeta';

const CrmWorkspace = ({ session, onSessionUpdated, onLogout }) => {
  const { toast, loading } = useCrm();
  const [activeView, setActiveView] = useState('dashboard');
  const [viewMeta, setViewMeta] = useState({});
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [commandOpen, setCommandOpen] = useState(false);

  const handleNavigate = useCallback((view, meta = {}) => {
    setActiveView(view);
    setViewMeta({ ...meta, navKey: Date.now() });
  }, []);

  useEffect(() => {
    const onKeyDown = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setCommandOpen((o) => !o);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const currentNav =
    NAV_ITEMS.find((n) => n.id === activeView) ||
    (activeView === 'settings' ? { label: 'Security & Backup' } : { label: 'Dashboard' });

  return (
    <div className="min-h-screen bg-bg text-text flex">
      <CrmSidebar
        activeView={activeView}
        onSelectView={(v) => handleNavigate(v)}
        collapsed={collapsed}
        onToggleCollapse={() => setCollapsed((c) => !c)}
        mobileOpen={mobileOpen}
        onCloseMobile={() => setMobileOpen(false)}
        onOpenCommand={() => setCommandOpen(true)}
        onLogout={onLogout}
        session={session}
      />

      <div className="flex-1 min-w-0 flex flex-col">
        {/* Mobile Top Bar */}
        <header className="lg:hidden sticky top-0 z-30 h-14 px-4 border-b border-border bg-bg-secondary/95 backdrop-blur-md flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="p-2 rounded-xl border border-border bg-bg text-text"
              aria-label="Open menu"
            >
              <Menu size={16} />
            </button>
            <span className="font-mono text-xs uppercase tracking-wider text-text truncate">
              {currentNav.label}
            </span>
          </div>
          <button
            type="button"
            onClick={() => setCommandOpen(true)}
            className="p-2 rounded-xl border border-border bg-bg text-text-secondary"
            aria-label="Quick search"
          >
            <Search size={16} />
          </button>
        </header>

        {/* Main Scrollable Content Canvas */}
        <main className="flex-1 px-4 sm:px-6 lg:px-8 py-6 sm:py-8 pb-24 lg:pb-10 max-w-[1440px] w-full mx-auto">
          {loading && activeView !== 'dashboard' ? (
            <div className="py-20 text-center font-mono text-xs uppercase tracking-widest text-text-secondary">
              Loading live MongoDB workspace...
            </div>
          ) : (
            <>
              {activeView === 'dashboard' && <DashboardView />}
              {activeView === 'content' && (
                <ManageContentView
                  key={`content-${viewMeta.navKey || 'init'}`}
                  initialTab={viewMeta.tab || 'projects'}
                  initialSelectId={viewMeta.selectId || null}
                />
              )}
              {activeView === 'inbox' && (
                <MailsLeadsView
                  key={`inbox-${viewMeta.navKey || 'init'}`}
                  initialMode={viewMeta.mode || 'mails'}
                  initialSelectId={viewMeta.selectId || null}
                  initialSearch={viewMeta.search || ''}
                />
              )}
              {activeView === 'personal' && <PersonalInfoView />}
              {activeView === 'settings' && (
                <SettingsView
                  session={session}
                  onSessionUpdated={onSessionUpdated}
                  onLogout={onLogout}
                />
              )}
            </>
          )}
        </main>
      </div>

      {commandOpen && (
        <CommandPalette
          onClose={() => setCommandOpen(false)}
          onNavigate={handleNavigate}
        />
      )}

      {toast && (
        <div
          role="status"
          className="fixed bottom-20 lg:bottom-5 right-5 z-50 px-4 py-2.5 rounded-xl border border-border bg-bg-secondary shadow-lg text-xs font-mono text-text flex items-center gap-2"
        >
          <span
            className={`w-2 h-2 rounded-full ${
              toast.tone === 'error'
                ? 'bg-red-500'
                : toast.tone === 'success'
                  ? 'bg-emerald-500'
                  : 'bg-accent-blue'
            }`}
          />
          <span>{toast.message}</span>
        </div>
      )}
    </div>
  );
};

export const CrmPage = () => {
  useDocumentMeta({
    title: 'Studio CRM | Sumit Dhande',
    description: 'Private owner workspace.',
    canonical: 'https://sumitdhande.tech/crm',
    robots: 'noindex, nofollow',
  });

  const [session, setSession] = useState(null);
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    let active = true;
    authService.checkSession().then((user) => {
      if (active) {
        setSession(user);
        setChecking(false);
      }
    });
    return () => {
      active = false;
    };
  }, []);

  const handleLogout = useCallback(async () => {
    await authService.logout();
    setSession(null);
  }, []);

  if (checking) {
    return (
      <div className="min-h-screen bg-bg text-text-secondary flex items-center justify-center font-mono text-xs uppercase tracking-widest">
        Verifying session...
      </div>
    );
  }

  if (!session) {
    return <CrmAuthGate onAuthenticated={setSession} />;
  }

  return (
    <CrmProvider>
      <CrmWorkspace
        session={session}
        onSessionUpdated={setSession}
        onLogout={handleLogout}
      />
    </CrmProvider>
  );
};

export default CrmPage;
