import type { LucideIcon } from 'lucide-react';
import {
  Activity,
  AlertTriangle,
  BookOpenText,
  BrainCircuit,
  ChartColumnBig,
  ClipboardList,
  Compass,
  Gauge,
  LifeBuoy,
  Orbit,
  ShieldAlert,
  UsersRound,
} from 'lucide-react';

export interface NavItem {
  title: string;
  href: string;
  icon: LucideIcon;
}

export const navItems: NavItem[] = [
  { title: 'Dashboard', href: '/dashboard', icon: Gauge },
  { title: 'Crises', href: '/crises', icon: ShieldAlert },
  { title: 'Incidents', href: '/incidents', icon: AlertTriangle },
  { title: 'Resources', href: '/resources', icon: LifeBuoy },
  { title: 'Teams', href: '/teams', icon: UsersRound },
  { title: 'Objectives', href: '/objectives', icon: Compass },
  { title: 'Decisions', href: '/decisions', icon: ClipboardList },
  { title: 'Simulation', href: '/simulation', icon: BrainCircuit },
  { title: 'Scoring', href: '/scoring', icon: ChartColumnBig },
  { title: 'Journal', href: '/journal', icon: BookOpenText },
  { title: 'Replay', href: '/replay', icon: Orbit },
];

export const quickCommandItems: NavItem[] = [
  { title: 'Live Feed', href: '/dashboard/live-feed', icon: Activity },
  { title: 'Incident Drill', href: '/simulation/drill', icon: BrainCircuit },
  { title: 'Review Timeline', href: '/replay/timeline', icon: Orbit },
];
