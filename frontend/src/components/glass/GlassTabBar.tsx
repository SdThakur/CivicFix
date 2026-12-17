'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Home, MapPin, Camera, Building2, User, Briefcase } from 'lucide-react';
import { homeForRole, isStaffRole, isWorkspaceRoute } from '@/config/navigation';
import { useStoredUser } from '@/lib/session';
import { useI18n } from '@/lib/i18n';

export default function GlassTabBar() {
  const { t } = useI18n();
  const pathname = usePathname();
  const { user } = useStoredUser();
  const staff = isStaffRole(user?.role);

  const dockItems = [
    { href: '/', label: 'Feed', icon: Home },
    { href: '/map', label: 'Map', icon: MapPin },
    { href: '/report', label: 'Instant Report', icon: Camera, isCta: true },
    { href: '/transparency', label: 'Directory', icon: Building2 },
    staff
      ? { href: homeForRole(user?.role), label: 'Workspace', icon: Briefcase, match: isWorkspaceRoute(pathname) }
      : { href: user ? '/dashboard' : '/login', label: 'Profile', icon: User, match: pathname === '/dashboard' },
  ];

  return (
    <nav 
      aria-label={t("Civic Navigation Island")}
      className="md:hidden fixed bottom-4 left-1/2 -translate-x-1/2 z-50 pointer-events-auto pb-[env(safe-area-inset-bottom)]"
    >
      <div className="civic-dock-island specular-edge px-3 py-2 flex items-center gap-1.5 sm:gap-2 shadow-2xl border border-black/[0.08] dark:border-white/[0.12]">
        {dockItems.map((item) => {
          const Icon = item.icon;
          const isActive = 'match' in item && item.match !== undefined ? item.match : pathname === item.href;

          if (item.isCta) {
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-label={t(item.label)}
                aria-current={isActive ? 'page' : undefined}
                className="group relative flex items-center justify-center mx-1"
              >
                <div className="w-12 h-12 rounded-full bg-action-primary text-white flex items-center justify-center shadow-floating group-hover:scale-105 active:scale-95 transition-all">
                  <Icon className="w-5 h-5 text-white" />
                  <span className="absolute -top-1 -right-1 flex h-3 w-3">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-md-gold opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-3 w-3 bg-md-gold"></span>
                  </span>
                </div>
                <span className="sr-only">{t(item.label)}</span>
              </Link>
            );
          }

          return (
            <Link
              key={item.href}
              href={item.href}
              aria-label={t(item.label)}
              aria-current={isActive ? 'page' : undefined}
              className={`relative min-h-touch min-w-touch px-3 sm:px-4 py-2 rounded-full justify-center flex flex-col sm:flex-row items-center gap-1 sm:gap-1.5 text-xs font-bold transition-all duration-200 ${
                isActive
                  ? 'bg-md-gold-subtle text-content-primary'
                  : 'text-content-secondary hover:text-content-primary hover:bg-neutral-black-06'
              }`}
            >
              <Icon className={`w-4 h-4 ${isActive ? 'text-content-primary' : 'text-content-muted'}`} />
              <span className="text-[11px] font-semibold tracking-tight hidden sm:inline">{t(item.label)}</span>
              {isActive && (
                <span className="absolute bottom-1 left-1/2 -translate-x-1/2 w-1 h-1 rounded-full bg-md-black sm:hidden" />
              )}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
