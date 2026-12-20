import {
  LayoutGrid,
  Kanban,
  Briefcase,
  Layers,
  BarChart3,
  Shield,
} from 'lucide-react';

export const NAV_ITEMS = [
  { id: 'overview', label: 'Overview & Tasks', icon: LayoutGrid },
  { id: 'leads', label: 'Leads Pipeline', icon: Kanban },
  { id: 'clients', label: 'Clients Hub', icon: Briefcase },
  { id: 'cms', label: 'Portfolio CMS', icon: Layers },
  { id: 'analytics', label: 'Revenue & Analytics', icon: BarChart3 },
  { id: 'settings', label: 'Security & Backup', icon: Shield },
];

export const LEAD_STAGES = [
  'New',
  'Discovery',
  'Proposal Sent',
  'Negotiating',
  'Won',
  'Lost',
];

export const formatINR = (amount) => {
  const num = Number(amount) || 0;
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(num);
};
