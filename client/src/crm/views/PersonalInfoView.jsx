import {
  Mail,
  Phone,
  MapPin,
  Github,
  Linkedin,
  Globe,
  FileText,
  CheckCircle2,
} from 'lucide-react';
import { useCrm } from '../context/CrmContext';

export const PersonalInfoView = () => {
  const { store, updatePersonalInfo, notify } = useCrm();
  const info = store.siteConfig?.personal || {};

  const updateField = (key, value) => {
    updatePersonalInfo({ [key]: value });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-5 border-b border-border">
        <div>
          <div className="text-[11px] font-mono uppercase tracking-[0.16em] text-accent-blue mb-1">
            04 // Global Identity
          </div>
          <h1 className="text-2xl sm:text-3xl font-editorial-headline text-text">
            Personal Info
          </h1>
          <p className="text-xs text-text-secondary mt-1">
            Edit your identity, contact details, and links once — synced across Hero, Contact, and
            Footer.
          </p>
        </div>

        <button
          type="button"
          onClick={() => notify('Personal info saved & synced across CMS', 'success')}
          className="px-4 py-2 rounded-xl bg-accent-blue text-white text-xs font-mono uppercase tracking-wider hover:bg-accent-blue-hover inline-flex items-center gap-1.5 self-start sm:self-auto"
        >
          <CheckCircle2 size={14} />
          <span>Save Changes</span>
        </button>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* Editable Form */}
        <div className="xl:col-span-7 space-y-5">
          <section className="rounded-2xl border border-border bg-bg-secondary p-5 sm:p-6 space-y-4">
            <h2 className="text-lg font-editorial-headline text-text pb-2 border-b border-border">
              Identity &amp; Headline
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div className="sm:col-span-2">
                <label className="block text-[10px] font-mono uppercase text-text-muted mb-1">
                  Full Name
                </label>
                <input
                  type="text"
                  value={info.fullName || ''}
                  onChange={(e) => updateField('fullName', e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-bg border border-border text-sm text-text focus:outline-none focus:border-accent-blue"
                />
              </div>
              <div>
                <label className="block text-[10px] font-mono uppercase text-text-muted mb-1">
                  Display First Name
                </label>
                <input
                  type="text"
                  value={info.firstName || ''}
                  onChange={(e) => updateField('firstName', e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl bg-bg border border-border text-sm text-text focus:outline-none focus:border-accent-blue"
                />
              </div>
              <div>
                <label className="block text-[10px] font-mono uppercase text-text-muted mb-1">
                  Display Last Name
                </label>
                <input
                  type="text"
                  value={info.lastName || ''}
                  onChange={(e) => updateField('lastName', e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl bg-bg border border-border text-sm text-text focus:outline-none focus:border-accent-blue"
                />
              </div>
              <div>
                <label className="block text-[10px] font-mono uppercase text-text-muted mb-1">
                  Primary Role Title
                </label>
                <input
                  type="text"
                  value={info.roleTitle || ''}
                  onChange={(e) => updateField('roleTitle', e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl bg-bg border border-border text-sm text-text focus:outline-none focus:border-accent-blue"
                />
              </div>
              <div>
                <label className="block text-[10px] font-mono uppercase text-text-muted mb-1">
                  Secondary Title
                </label>
                <input
                  type="text"
                  value={info.secondaryTitle || ''}
                  onChange={(e) => updateField('secondaryTitle', e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl bg-bg border border-border text-sm text-text focus:outline-none focus:border-accent-blue"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-[10px] font-mono uppercase text-text-muted mb-1">
                  Short Bio
                </label>
                <textarea
                  rows={3}
                  value={info.shortBio || ''}
                  onChange={(e) => updateField('shortBio', e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-bg border border-border text-sm text-text focus:outline-none focus:border-accent-blue"
                />
              </div>
            </div>
          </section>

          <section className="rounded-2xl border border-border bg-bg-secondary p-5 sm:p-6 space-y-4">
            <h2 className="text-lg font-editorial-headline text-text pb-2 border-b border-border">
              Contact &amp; Availability
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div>
                <label className="block text-[10px] font-mono uppercase text-text-muted mb-1">
                  Email Address
                </label>
                <input
                  type="email"
                  value={info.email || ''}
                  onChange={(e) => updateField('email', e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl bg-bg border border-border text-sm font-mono text-text focus:outline-none focus:border-accent-blue"
                />
              </div>
              <div>
                <label className="block text-[10px] font-mono uppercase text-text-muted mb-1">
                  Phone Number
                </label>
                <input
                  type="text"
                  value={info.phone || ''}
                  onChange={(e) => updateField('phone', e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl bg-bg border border-border text-sm font-mono text-text focus:outline-none focus:border-accent-blue"
                />
              </div>
              <div>
                <label className="block text-[10px] font-mono uppercase text-text-muted mb-1">
                  Full Location
                </label>
                <input
                  type="text"
                  value={info.location || ''}
                  onChange={(e) => updateField('location', e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl bg-bg border border-border text-sm text-text focus:outline-none focus:border-accent-blue"
                />
              </div>
              <div>
                <label className="block text-[10px] font-mono uppercase text-text-muted mb-1">
                  Short Location (Hero Bar)
                </label>
                <input
                  type="text"
                  value={info.locationShort || ''}
                  onChange={(e) => updateField('locationShort', e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl bg-bg border border-border text-sm font-mono text-text focus:outline-none focus:border-accent-blue"
                />
              </div>
              <div>
                <label className="block text-[10px] font-mono uppercase text-text-muted mb-1">
                  Availability Status
                </label>
                <input
                  type="text"
                  value={info.availabilityStatus || ''}
                  onChange={(e) => updateField('availabilityStatus', e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl bg-bg border border-border text-sm text-text focus:outline-none focus:border-accent-blue"
                />
              </div>
              <div>
                <label className="block text-[10px] font-mono uppercase text-text-muted mb-1">
                  Response Window
                </label>
                <input
                  type="text"
                  value={info.responseWindow || ''}
                  onChange={(e) => updateField('responseWindow', e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl bg-bg border border-border text-sm text-text focus:outline-none focus:border-accent-blue"
                />
              </div>
            </div>
          </section>

          <section className="rounded-2xl border border-border bg-bg-secondary p-5 sm:p-6 space-y-4">
            <h2 className="text-lg font-editorial-headline text-text pb-2 border-b border-border">
              Social Profiles &amp; Links
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div>
                <label className="block text-[10px] font-mono uppercase text-text-muted mb-1">
                  GitHub URL
                </label>
                <input
                  type="url"
                  value={info.githubUrl || ''}
                  onChange={(e) => updateField('githubUrl', e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl bg-bg border border-border text-xs font-mono text-text focus:outline-none focus:border-accent-blue"
                />
              </div>
              <div>
                <label className="block text-[10px] font-mono uppercase text-text-muted mb-1">
                  LinkedIn URL
                </label>
                <input
                  type="url"
                  value={info.linkedinUrl || ''}
                  onChange={(e) => updateField('linkedinUrl', e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl bg-bg border border-border text-xs font-mono text-text focus:outline-none focus:border-accent-blue"
                />
              </div>
              <div>
                <label className="block text-[10px] font-mono uppercase text-text-muted mb-1">
                  Portfolio Website
                </label>
                <input
                  type="url"
                  value={info.websiteUrl || ''}
                  onChange={(e) => updateField('websiteUrl', e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl bg-bg border border-border text-xs font-mono text-text focus:outline-none focus:border-accent-blue"
                />
              </div>
              <div>
                <label className="block text-[10px] font-mono uppercase text-text-muted mb-1">
                  Resume / CV Link
                </label>
                <input
                  type="url"
                  value={info.resumeUrl || ''}
                  onChange={(e) => updateField('resumeUrl', e.target.value)}
                  placeholder="https://.../resume.pdf"
                  className="w-full px-3.5 py-2 rounded-xl bg-bg border border-border text-xs font-mono text-text focus:outline-none focus:border-accent-blue"
                />
              </div>
            </div>
          </section>
        </div>

        {/* Live Identity Card Preview */}
        <aside className="xl:col-span-5 xl:sticky xl:top-6">
          <div className="rounded-2xl border border-dashed border-border bg-bg p-5 sm:p-7 space-y-5">
            <div className="flex items-center justify-between text-[10px] font-mono uppercase tracking-[0.16em] text-text-muted pb-3 border-b border-border">
              <span>Live Profile Preview</span>
              <span className="text-emerald-600 dark:text-emerald-400">
                {info.availabilityStatus || 'Available'}
              </span>
            </div>

            <div className="space-y-1">
              <div className="font-editorial-headline italic text-3xl sm:text-4xl text-text leading-none">
                {info.firstName || 'Sumit'}
              </div>
              <div className="font-editorial-impact uppercase text-4xl sm:text-5xl text-accent-blue leading-none">
                {info.lastName || 'DHANDE'}
              </div>
              <div className="text-xs font-mono uppercase tracking-wider text-text-secondary pt-2">
                {info.roleTitle} · {info.secondaryTitle}
              </div>
            </div>

            <p className="text-xs sm:text-sm text-text-secondary leading-relaxed">
              {info.shortBio}
            </p>

            <div className="space-y-2.5 pt-3 border-t border-border text-xs font-mono">
              <div className="flex items-center gap-2.5 text-text">
                <Mail size={13} className="text-accent-blue shrink-0" />
                <span className="truncate">{info.email}</span>
              </div>
              <div className="flex items-center gap-2.5 text-text">
                <Phone size={13} className="text-accent-blue shrink-0" />
                <span>{info.phone}</span>
              </div>
              <div className="flex items-center gap-2.5 text-text">
                <MapPin size={13} className="text-accent-blue shrink-0" />
                <span>
                  {info.location} ({info.timezone})
                </span>
              </div>
            </div>

            <div className="flex flex-wrap gap-2 pt-3 border-t border-border">
              {info.githubUrl && (
                <a
                  href={info.githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-3 py-1.5 rounded-xl bg-bg-secondary border border-border text-xs font-mono text-text inline-flex items-center gap-1.5 hover:border-accent-blue"
                >
                  <Github size={13} />
                  GitHub
                </a>
              )}
              {info.linkedinUrl && (
                <a
                  href={info.linkedinUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-3 py-1.5 rounded-xl bg-bg-secondary border border-border text-xs font-mono text-text inline-flex items-center gap-1.5 hover:border-accent-blue"
                >
                  <Linkedin size={13} />
                  LinkedIn
                </a>
              )}
              {info.websiteUrl && (
                <a
                  href={info.websiteUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-3 py-1.5 rounded-xl bg-bg-secondary border border-border text-xs font-mono text-text inline-flex items-center gap-1.5 hover:border-accent-blue"
                >
                  <Globe size={13} />
                  Website
                </a>
              )}
              {info.resumeUrl && (
                <a
                  href={info.resumeUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-3 py-1.5 rounded-xl bg-accent-blue text-white text-xs font-mono inline-flex items-center gap-1.5"
                >
                  <FileText size={13} />
                  Resume
                </a>
              )}
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
};
