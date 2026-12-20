import { useState } from 'react';
import { Download, Upload, RotateCcw, Shield, LogOut, CheckCircle2, AlertCircle } from 'lucide-react';
import { useCrm } from '../context/CrmContext';
import { authService } from '../services/authService';

export const SettingsView = ({ session, onSessionUpdated, onLogout }) => {
  const { exportStore, importStore, resetStore, notify } = useCrm();

  const [currentPassword, setCurrentPassword] = useState('');
  const [newEmail, setNewEmail] = useState(session?.ownerEmail || '');
  const [newPassword, setNewPassword] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');
  const [authStatus, setAuthStatus] = useState(null);
  const [savingAuth, setSavingAuth] = useState(false);

  const [importText, setImportText] = useState('');
  const [confirmReset, setConfirmReset] = useState(false);

  const handleUpdateCredentials = async (e) => {
    e.preventDefault();
    setAuthStatus(null);
    if (newPassword && newPassword !== confirmNewPassword) {
      setAuthStatus({ type: 'error', text: 'New passphrases do not match.' });
      return;
    }

    setSavingAuth(true);
    try {
      const nextSession = await authService.updateCredentials({
        currentPassword,
        newEmail,
        newPassword: newPassword || undefined,
      });
      onSessionUpdated(nextSession);
      setCurrentPassword('');
      setNewPassword('');
      setConfirmNewPassword('');
      setAuthStatus({ type: 'ok', text: 'Owner credentials updated.' });
      notify('Owner security updated', 'success');
    } catch (err) {
      setAuthStatus({ type: 'error', text: err.message || 'Update failed.' });
    } finally {
      setSavingAuth(false);
    }
  };

  const handleDownloadBackup = () => {
    const json = exportStore();
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `sumit-crm-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    notify('Full CRM backup downloaded', 'success');
  };

  const handleFileUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        importStore(String(reader.result || ''));
      } catch (err) {
        notify(err.message || 'Invalid backup file', 'error');
      }
    };
    reader.readAsText(file);
  };

  const handlePasteImport = () => {
    if (!importText.trim()) return;
    try {
      importStore(importText);
      setImportText('');
    } catch (err) {
      notify(err.message || 'Invalid JSON backup', 'error');
    }
  };

  return (
    <div className="space-y-6">
      <div className="pb-5 border-b border-border">
        <div className="text-[11px] font-mono uppercase tracking-[0.16em] text-accent-blue mb-1">
          06 // Access &amp; Portability
        </div>
        <h1 className="text-2xl sm:text-3xl font-editorial-headline text-text">
          Security &amp; Data Backup
        </h1>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
        {/* Owner Authentication Settings */}
        <section className="rounded-2xl border border-border bg-bg-secondary p-5 sm:p-6 space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-border">
            <div className="flex items-center gap-2">
              <Shield size={16} className="text-accent-blue" />
              <h2 className="text-lg font-editorial-headline text-text">Owner Access Control</h2>
            </div>
            <button
              type="button"
              onClick={onLogout}
              className="text-xs font-mono text-red-600 dark:text-red-400 hover:underline inline-flex items-center gap-1"
            >
              <LogOut size={13} />
              <span>Lock Now</span>
            </button>
          </div>

          <p className="text-xs text-text-secondary leading-relaxed">
            Single-owner access lock. Passphrase is salted and SHA-256 hashed locally in this
            browser. When you add the backend server later, swap{' '}
            <code className="font-mono text-text">authService.js</code> to verify against your
            server-side JWT endpoint.
          </p>

          {authStatus && (
            <div
              className={`p-3 rounded-xl border text-xs font-mono flex items-center gap-2 ${
                authStatus.type === 'ok'
                  ? 'bg-emerald-500/12 border-emerald-500/30 text-emerald-700 dark:text-emerald-300'
                  : 'bg-red-500/10 border-red-500/30 text-red-600 dark:text-red-400'
              }`}
            >
              {authStatus.type === 'ok' ? <CheckCircle2 size={14} /> : <AlertCircle size={14} />}
              <span>{authStatus.text}</span>
            </div>
          )}

          <form onSubmit={handleUpdateCredentials} className="space-y-3">
            <div>
              <label className="block text-[10px] font-mono uppercase text-text-muted mb-1">
                Owner Email
              </label>
              <input
                type="email"
                required
                value={newEmail}
                onChange={(e) => setNewEmail(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-bg border border-border text-sm text-text focus:outline-none focus:border-accent-blue"
              />
            </div>

            <div>
              <label className="block text-[10px] font-mono uppercase text-text-muted mb-1">
                Current Passphrase *
              </label>
              <input
                type="password"
                required
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-bg border border-border text-sm text-text focus:outline-none focus:border-accent-blue"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[10px] font-mono uppercase text-text-muted mb-1">
                  New Passphrase (optional)
                </label>
                <input
                  type="password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="Min 8 characters"
                  className="w-full px-3 py-2 rounded-xl bg-bg border border-border text-sm text-text focus:outline-none focus:border-accent-blue"
                />
              </div>
              <div>
                <label className="block text-[10px] font-mono uppercase text-text-muted mb-1">
                  Confirm New Passphrase
                </label>
                <input
                  type="password"
                  value={confirmNewPassword}
                  onChange={(e) => setConfirmNewPassword(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-bg border border-border text-sm text-text focus:outline-none focus:border-accent-blue"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={savingAuth}
              className="px-4 py-2.5 rounded-xl bg-accent-blue text-white text-xs font-mono uppercase tracking-wider hover:bg-accent-blue-hover disabled:opacity-50"
            >
              {savingAuth ? 'Updating...' : 'Update Owner Credentials'}
            </button>
          </form>
        </section>

        {/* Data Backup & Reset */}
        <section className="rounded-2xl border border-border bg-bg-secondary p-5 sm:p-6 space-y-5">
          <div className="pb-3 border-b border-border">
            <h2 className="text-lg font-editorial-headline text-text">
              JSON Backup &amp; Restore
            </h2>
            <p className="text-xs text-text-secondary mt-1">
              Export your entire CRM + Portfolio CMS database before migrating to MongoDB/Node.js,
              or restore from a previous JSON snapshot.
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={handleDownloadBackup}
              className="px-4 py-2.5 rounded-xl bg-accent-blue text-white text-xs font-mono uppercase tracking-wider hover:bg-accent-blue-hover inline-flex items-center gap-2"
            >
              <Download size={14} />
              <span>Download Full Backup (.json)</span>
            </button>

            <label className="px-4 py-2.5 rounded-xl border border-border bg-bg text-xs font-mono uppercase tracking-wider text-text hover:border-accent-blue cursor-pointer inline-flex items-center gap-2">
              <Upload size={14} />
              <span>Import Backup File</span>
              <input type="file" accept="application/json" onChange={handleFileUpload} className="hidden" />
            </label>
          </div>

          <div className="space-y-2">
            <label className="block text-[10px] font-mono uppercase text-text-muted">
              Or Paste Backup JSON
            </label>
            <textarea
              rows={4}
              value={importText}
              onChange={(e) => setImportText(e.target.value)}
              placeholder='{"projects": [...], "leads": [...], "clients": [...]}'
              className="w-full px-3 py-2 rounded-xl bg-bg border border-border text-xs font-mono text-text placeholder:text-text-muted focus:outline-none focus:border-accent-blue"
            />
            <button
              type="button"
              onClick={handlePasteImport}
              disabled={!importText.trim()}
              className="px-3.5 py-2 rounded-xl border border-border bg-bg text-xs font-mono text-text hover:border-accent-blue disabled:opacity-40"
            >
              Restore Pasted JSON
            </button>
          </div>

          <div className="pt-4 border-t border-border flex flex-wrap items-center justify-between gap-3">
            <div className="text-xs text-text-secondary">
              Reset local workspace to the original seeded portfolio data.
            </div>
            {confirmReset ? (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    resetStore();
                    setConfirmReset(false);
                  }}
                  className="px-3 py-1.5 rounded-xl bg-red-600 text-white text-xs font-mono uppercase"
                >
                  Confirm Reset
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmReset(false)}
                  className="px-3 py-1.5 rounded-xl border border-border text-xs font-mono text-text-secondary"
                >
                  Cancel
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmReset(true)}
                className="px-3.5 py-2 rounded-xl border border-red-500/40 text-red-600 dark:text-red-400 text-xs font-mono uppercase inline-flex items-center gap-1.5 hover:bg-red-500/10"
              >
                <RotateCcw size={13} />
                <span>Reset to Defaults</span>
              </button>
            )}
          </div>
        </section>
      </div>
    </div>
  );
};
