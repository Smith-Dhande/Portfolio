import {
  Activity,
  Layers,
  Mail,
  UserCircle2,
} from 'lucide-react';

export const NAV_ITEMS = [
  { id: 'dashboard', label: 'Dashboard', icon: Activity },
  { id: 'content', label: 'Manage Content', icon: Layers },
  { id: 'inbox', label: 'Mails & Leads', icon: Mail },
  { id: 'personal', label: 'Personal Info', icon: UserCircle2 },
];

export const LEAD_STAGES = [
  'New',
  'Discovery',
  'Proposal Sent',
  'Negotiating',
  'Won',
  'Lost',
];

export const ROMAN_NUMERALS = [
  'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X',
  'XI', 'XII', 'XIII', 'XIV', 'XV', 'XVI',
];

export const toRoman = (num) => ROMAN_NUMERALS[num - 1] || String(num);

export const formatINR = (amount) => {
  const num = Number(amount) || 0;
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(num);
};

export const formatCompact = (num) => {
  const n = Number(num) || 0;
  if (n >= 1000000) return `${(n / 1000000).toFixed(1)}M`;
  if (n >= 1000) return `${(n / 1000).toFixed(1)}k`;
  return String(n);
};
