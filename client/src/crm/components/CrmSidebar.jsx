import { Link } from 'react-router-dom';
import {
  PanelLeftClose,
  PanelLeftOpen,
  Search,
  Sun,
  Moon,
  LogOut,
  ExternalLink,
  Shield,
  X,
} from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';
import { useCrm } from '../context/CrmContext';
import { NAV_ITEMS } from '../utils/crmConstants';

export const CrmSidebar = ({
  activeView,
  onSelectView,
  collapsed,
  onToggleCollapse,
  mobileOpen,
  onCloseMobile,
  onOpenCommand,
  onLogout,
  session,
}) => {
  const { theme, toggleTheme } = useTheme();
  const { store } = useCrm();

  const unreadMailsCount = (store.mails || []).filter((m) => !m.read).length;

  const badgeFor = (id) => {
    if (id === 'inbox' && unreadMailsCount > 0) return unreadMailsCount;
    return null;
  };

  const railContent = (isMobile = false) => {
    const isCollapsed = isMobile ? false : collapsed;

    return (
      <div className="flex flex-col h-full bg-bg-secondary border-r border-border select-none">
        {/* Top Wordmark */}
        <div
          className={`flex items-center ${
            isCollapsed ? 'justify-center px-2' : 'justify-between px-4'
          } h-16 border-b border-border shrink-0`}
        >
          {!isCollapsed && (
            <div className="min-w-0">
              <div className="font-editorial-headline italic text-lg leading-none text-text truncate">
                {store.siteConfig?.personal?.firstName || 'Sumit'}{' '}
                {store.siteConfig?.personal?.lastName
                  ? store.siteConfig.personal.lastName.charAt(0) +
                    store.siteConfig.personal.lastName.slice(1).toLowerCase()
                  : 'Dhande'}
              </div>
              <div className="font-mono text-[10px] tracking-[0.16em] uppercase text-accent-blue mt-1">
                Studio CRM
              </div>
            </div>
          )}

          {isMobile ? (
            <button
              type="button"
              onClick={onCloseMobile}
              className="p-1.5 rounded-lg text-text-secondary hover:text-text hover:bg-bg-tertiary"
              aria-label="Close navigation"
            >
              <X size={17} />
            </button>
          ) : (
            <button
              type="button"
              onClick={onToggleCollapse}
              className="p-1.5 rounded-lg text-text-secondary hover:text-text hover:bg-bg-tertiary transition-colors"
              title={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
              aria-label={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            >
              {isCollapsed ? <PanelLeftOpen size={17} /> : <PanelLeftClose size={17} />}
            </button>
          )}
        </div>

        {/* Quick Search Trigger */}
        <div className={`${isCollapsed ? 'px-2' : 'px-3'} pt-3 pb-2`}>
          <button
            type="button"
            onClick={onOpenCommand}
            title="Quick search (Ctrl+K)"
            className={`w-full flex items-center ${
              isCollapsed ? 'justify-center px-0' : 'justify-between px-3'
            } py-2 rounded-xl bg-bg border border-border text-xs text-text-secondary hover:border-accent-blue hover:text-text transition-colors`}
          >
            <span className="flex items-center gap-2">
              <Search size={14} />
              {!isCollapsed && <span>Quick jump...</span>}
            </span>
            {!isCollapsed && (
              <kbd className="font-mono text-[10px] px-1.5 py-0.5 rounded bg-bg-tertiary border border-border text-text-muted">
                Ctrl K
              </kbd>
            )}
          </button>
        </div>

        {/* 4 Main Navigation Links */}
        <nav className={`flex-1 overflow-y-auto py-2 ${isCollapsed ? 'px-2' : 'px-3'} space-y-1`}>
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeView === item.id;
            const count = badgeFor(item.id);
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  onSelectView(item.id);
                  if (isMobile) onCloseMobile();
                }}
                title={isCollapsed ? item.label : undefined}
                className={`w-full flex items-center ${
                  isCollapsed ? 'justify-center px-0' : 'justify-between px-3'
                } py-2.5 rounded-xl text-xs font-medium transition-colors ${
                  active
                    ? 'bg-accent-blue text-white shadow-sm'
                    : 'text-text-secondary hover:text-text hover:bg-bg-tertiary/80'
                }`}
              >
                <span className="flex items-center gap-2.5 min-w-0">
                  <Icon size={16} className="shrink-0" />
                  {!isCollapsed && <span className="truncate">{item.label}</span>}
                </span>
                {!isCollapsed && count !== null && (
                  <span
                    className={`font-mono text-[10px] tabular-nums px-1.5 py-0.5 rounded-full ${
                      active
                        ? 'bg-white/20 text-white'
                        : 'bg-accent-blue/15 text-accent-blue'
                    }`}
                  >
                    {count}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Quiet Bottom Utilities */}
        <div className={`border-t border-border ${isCollapsed ? 'p-2' : 'p-3'} space-y-1`}>
          <button
            type="button"
            onClick={() => {
              onSelectView('settings');
              if (isMobile) onCloseMobile();
            }}
            title="Security & Backup"
            className={`w-full flex items-center ${
              isCollapsed ? 'justify-center px-0' : 'gap-2.5 px-3'
            } py-2 rounded-xl text-xs transition-colors ${
              activeView === 'settings'
                ? 'bg-bg-tertiary text-text font-medium'
                : 'text-text-secondary hover:text-text hover:bg-bg-tertiary/70'
            }`}
          >
            <Shield size={15} />
            {!isCollapsed && <span>Security &amp; Backup</span>}
          </button>

          <Link
            to="/"
            target="_blank"
            rel="noopener noreferrer"
            title="View public portfolio"
            className={`w-full flex items-center ${
              isCollapsed ? 'justify-center px-0' : 'gap-2.5 px-3'
            } py-2 rounded-xl text-xs text-text-secondary hover:text-text hover:bg-bg-tertiary/70 transition-colors`}
          >
            <ExternalLink size={15} />
            {!isCollapsed && <span>View Public Site</span>}
          </Link>

          <button
            type="button"
            onClick={(e) => toggleTheme(e.currentTarget.getBoundingClientRect())}
            title="Switch Light / Dark Theme"
            className={`w-full flex items-center ${
              isCollapsed ? 'justify-center px-0' : 'gap-2.5 px-3'
            } py-2 rounded-xl text-xs text-text-secondary hover:text-text hover:bg-bg-tertiary/70 transition-colors`}
          >
            {theme === 'dark' ? <Sun size={15} /> : <Moon size={15} />}
            {!isCollapsed && <span>{theme === 'dark' ? 'Light Paper' : 'Obsidian Dark'}</span>}
          </button>

          <div className="pt-1.5 border-t border-border/70">
            {!isCollapsed && session?.ownerEmail && (
              <div className="px-3 pb-1 text-[10px] font-mono text-text-muted truncate">
                {session.ownerEmail}
              </div>
            )}
            <button
              type="button"
              onClick={onLogout}
              title="Lock & Sign Out"
              className={`w-full flex items-center ${
                isCollapsed ? 'justify-center px-0' : 'gap-2.5 px-3'
              } py-2 rounded-xl text-xs text-red-600 dark:text-red-400 hover:bg-red-500/10 transition-colors`}
            >
              <LogOut size={15} />
              {!isCollapsed && <span>Lock Workspace</span>}
            </button>
          </div>
        </div>
      </div>
    );
  };

  return (
    <>
      {/* Desktop Rail */}
      <aside
        className={`hidden lg:block shrink-0 h-screen sticky top-0 transition-[width] duration-200 ${
          collapsed ? 'w-16' : 'w-60'
        }`}
      >
        {railContent(false)}
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/50 backdrop-blur-xs"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <div className="relative w-64 max-w-[82vw] h-full z-10">{railContent(true)}</div>
        </div>
      )}

      {/* Mobile Bottom Tab Bar for effortless thumb navigation */}
      <nav
        aria-label="Mobile CRM navigation"
        className="lg:hidden fixed bottom-0 inset-x-0 z-40 h-16 px-2 border-t border-border bg-bg-secondary/95 backdrop-blur-md flex items-center justify-around"
      >
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = activeView === item.id;
          const count = badgeFor(item.id);
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectView(item.id)}
              className={`relative flex flex-col items-center justify-center gap-1 px-3 py-1.5 rounded-xl text-[10px] font-mono transition-colors ${
                active ? 'text-accent-blue font-semibold' : 'text-text-secondary'
              }`}
            >
              <Icon size={18} />
              <span className="truncate max-w-[72px]">
                {item.label.split(' ')[0]}
              </span>
              {count !== null && (
                <span className="absolute top-0.5 right-1.5 min-w-[16px] h-4 px-1 rounded-full bg-accent-blue text-white text-[9px] flex items-center justify-center tabular-nums">
                  {count}
                </span>
              )}
            </button>
          );
        })}
      </nav>
    </>
  );
};
