import type { LucideIcon } from 'lucide-react';
import type { UserRole } from '@/types';
import {
  BarChart3,
  Bot,
  ClipboardList,
  Database,
  HardHat,
  LayoutDashboard,
  Shield,
  Users,
  Wrench,
} from 'lucide-react';

/**
 * Single source of truth for role-based navigation.
 * Used by the top Navbar, the municipal workspace sidebar and the mobile tab bar.
 */

const FIELD_ROLES: UserRole[] = ['FIELD_WORKER', 'CREW_LEAD', 'CONTRACTOR'];
const MANAGER_ROLES: UserRole[] = ['ADMIN', 'MANAGER', 'DEPARTMENT_MANAGER'];

export interface NavItem {
  href: string;
  label: string;
  icon: LucideIcon;
  description?: string;
}

export interface NavSection {
  title: string;
  items: NavItem[];
}

const OPERATIONS: NavItem[] = [
  { href: '/employee', label: 'Operations Queue', icon: LayoutDashboard, description: 'Triage incoming reports' },
  { href: '/service-requests', label: '311 Dispatch', icon: Shield, description: 'Service requests & SLAs' },
  { href: '/inspections', label: 'Inspections', icon: ClipboardList, description: 'Scheduled site checks' },
];

const RESOURCES: NavItem[] = [
  { href: '/crews', label: 'Crews', icon: Users, description: 'Field teams & workload' },
  { href: '/assets', label: 'Assets', icon: Database, description: 'Infrastructure inventory' },
  { href: '/preventive', label: 'Preventive', icon: Wrench, description: 'Maintenance schedules' },
];

const INSIGHTS: NavItem[] = [
  { href: '/admin', label: 'Analytics', icon: BarChart3, description: 'Citywide metrics' },
  { href: '/assistant', label: 'AI Assistant', icon: Bot, description: 'Ask about operations' },
];

/** Sections shown in the municipal workspace sidebar for a given role. */
export function workspaceSections(role?: UserRole | null): NavSection[] {
  if (!role || role === 'CITIZEN') return [];
  if (FIELD_ROLES.includes(role)) {
    return [{ title: 'My Work', items: [{ href: '/field-worker', label: 'My Jobs', icon: HardHat, description: 'Assigned work orders' }] }];
  }
  if (role === 'INSPECTOR') {
    return [{ title: 'Operations', items: [OPERATIONS[0], OPERATIONS[2]] }];
  }
  return [
    { title: 'Operations', items: OPERATIONS },
    { title: 'Resources', items: RESOURCES },
    { title: 'Insights', items: INSIGHTS },
  ];
}

/** The landing page for a signed-in user's own area. */
export function homeForRole(role?: UserRole | null): string {
  if (!role) return '/login';
  if (role === 'CITIZEN') return '/dashboard';
  if (FIELD_ROLES.includes(role)) return '/field-worker';
  if (MANAGER_ROLES.includes(role)) return '/admin';
  return '/employee';
}

export function isStaffRole(role?: UserRole | null): boolean {
  return !!role && role !== 'CITIZEN';
}

/** All municipal workspace routes, used to detect when the staff shell is active. */
export const WORKSPACE_ROUTES = [
  '/field-worker',
  ...OPERATIONS.map((i) => i.href),
  ...RESOURCES.map((i) => i.href),
  ...INSIGHTS.map((i) => i.href),
];

export function isWorkspaceRoute(pathname: string | null): boolean {
  if (!pathname) return false;
  return WORKSPACE_ROUTES.some((r) => pathname === r || pathname.startsWith(`${r}/`));
}

const ROLE_LABELS: Record<UserRole, string> = {
  CITIZEN: 'Resident',
  STAFF: 'Staff',
  MANAGER: 'Manager',
  SUPERVISOR: 'Supervisor',
  CONTRACTOR: 'Contractor',
  ADMIN: 'Administrator',
  DISPATCHER_311: '311 Dispatcher',
  INSPECTOR: 'Inspector',
  FIELD_WORKER: 'Field Crew',
  CREW_LEAD: 'Crew Lead',
  DEPARTMENT_MANAGER: 'Department Manager',
  GIS_ANALYST: 'GIS Analyst',
};

export function roleLabel(role?: string | null): string {
  if (!role) return '';
  return ROLE_LABELS[role as UserRole] ?? role.replace(/_/g, ' ').toLowerCase().replace(/^\w/, (c) => c.toUpperCase());
}
