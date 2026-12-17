'use client';

import React, { useEffect, useRef } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { homeForRole, isStaffRole, roleLabel, workspaceSections } from '@/config/navigation';
import { useStoredUser } from '@/lib/session';
import { FlagQuarter, SusanSpinner } from '@/components/maryland';
import { useI18n } from '@/lib/i18n';

export default function MunicipalLayout({ children }: { children: React.ReactNode }) {
  const { t } = useI18n();
  const router = useRouter();
  const pathname = usePathname();
  const { user, ready } = useStoredUser();
  const switcherRef = useRef<HTMLElement>(null);
  const sections = workspaceSections(user?.role);
  const items = sections.flatMap((s) => s.items);
  const isActive = (href: string) => pathname === href || !!pathname?.startsWith(`${href}/`);
  const staff = isStaffRole(user?.role);
  // Staff can only open the workspace pages listed for their role; the API enforces the same.
  const allowedHere = items.some((item) => isActive(item.href));
  const authorized = ready && staff && allowedHere;

  useEffect(() => {
    if (!ready) return;
    if (!staff) {
      router.replace('/login');
    } else if (!allowedHere) {
      router.replace(homeForRole(user?.role));
    }
  }, [ready, staff, allowedHere, user, router]);

  // Keep the current section visible in the horizontally scrolling mobile switcher.
  useEffect(() => {
    const active = switcherRef.current?.querySelector<HTMLElement>('[aria-current="page"]');
    active?.scrollIntoView({ block: 'nearest', inline: 'center' });
  }, [pathname, authorized]);

  if (!authorized) {
    return (
      <div className="min-h-[50vh] flex flex-col items-center justify-center gap-3">
        <SusanSpinner size={40} label={t("Opening workspace")} />
        <span className="text-sm font-semibold text-content-secondary" aria-hidden="true">{t("Opening workspace…")}</span>
      </div>
    );
  }

  return (
    <div className="lg:grid lg:grid-cols-[232px_minmax(0,1fr)] lg:gap-8">
      {/* Desktop sidebar */}
      <aside className="hidden lg:block">
        <nav
          aria-label={t("Workspace")}
          className="sticky top-24 surface-card-solid p-3 space-y-5"
        >
          <div className="px-3 pt-2 pb-1">
            <div className="flex items-center gap-2">
              <FlagQuarter className="h-3.5 w-[21px] rounded-[2px]" />
              <FlagQuarter quarter="crossland" className="h-3.5 w-[21px] rounded-[2px]" />
            </div>
            <p className="mt-2 text-[11px] font-bold uppercase tracking-wider text-content-muted">{t("Municipal workspace")}</p>
            <p className="mt-1 text-sm font-bold text-content-primary truncate">{user?.full_name || user?.email}</p>
            <span className="mt-1.5 inline-flex items-center rounded-pill bg-md-gold px-2.5 py-0.5 text-[11px] font-bold text-md-black">
              {t(roleLabel(user?.role))}
            </span>
          </div>

          {sections.map((section) => (
            <div key={section.title} className="space-y-1">
              <p className="px-3 text-[11px] font-bold uppercase tracking-wider text-content-muted">{t(section.title)}</p>
              {section.items.map((item) => {
                const Icon = item.icon;
                const active = isActive(item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    aria-current={active ? 'page' : undefined}
                    className={`group flex min-h-touch items-center gap-3 rounded-md px-3 py-2 text-sm transition-colors duration-fast ${
                      active
                        ? 'bg-md-gold-subtle font-bold text-content-primary shadow-[inset_3px_0_0_var(--md-gold)]'
                        : 'font-semibold text-content-secondary hover:bg-surface-card-hover hover:text-content-primary'
                    }`}
                  >
                    <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span className="truncate">{t(item.label)}</span>
                  </Link>
                );
              })}
            </div>
          ))}
        </nav>
      </aside>

      <div className="min-w-0">
        {/* Mobile / tablet section switcher */}
        {items.length > 1 && (
          <nav ref={switcherRef} aria-label={t("Workspace")} className="lg:hidden -mx-4 sm:-mx-6 px-4 sm:px-6 mb-2 overflow-x-auto scroll-under-fade-bottom">
            <ul className="flex gap-2 pb-1 w-max">
              {items.map((item) => {
                const Icon = item.icon;
                const active = isActive(item.href);
                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      aria-current={active ? 'page' : undefined}
                      className={`flex min-h-touch items-center gap-2 whitespace-nowrap rounded-pill border px-4 text-xs transition-colors ${
                        active
                          ? 'border-md-black bg-md-gold font-bold text-md-black'
                          : 'border-surface-border-strong bg-surface-card font-semibold text-content-secondary hover:bg-surface-card-hover'
                      }`}
                    >
                      <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                      {t(item.label)}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>
        )}

        {children}
      </div>
    </div>
  );
}
