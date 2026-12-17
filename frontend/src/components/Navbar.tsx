'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname, useRouter } from 'next/navigation';
import {
  MapPin,
  PlusCircle,
  LayoutDashboard,
  Briefcase,
  LogOut,
  Menu,
  X,
  Eye,
} from 'lucide-react';
import TranslucencyPicker from '@/components/glass/TranslucencyPicker';
import LanguagePicker from '@/components/ui/LanguagePicker';
import { useI18n } from '@/lib/i18n';
import { homeForRole, isStaffRole, isWorkspaceRoute, roleLabel } from '@/config/navigation';
import { useStoredUser } from '@/lib/session';
import { BlackEyedSusan, FlagBand } from '@/components/maryland';

export default function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const { t } = useI18n();
  const { user: currentUser, signOut } = useStoredUser();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleLogout = () => {
    signOut();
    setMobileMenuOpen(false);
    router.push('/login');
  };

  const navLinks: { href: string; label: string; icon?: React.ComponentType<{ className?: string }>; isCta?: boolean; isActive?: boolean }[] = [
    { href: '/', label: t('nav.home') },
    { href: '/map', label: t('nav.map'), icon: MapPin },
    { href: '/report', label: t('nav.report'), icon: PlusCircle, isCta: true },
  ];

  if (currentUser?.role) {
    if (isStaffRole(currentUser.role)) {
      // Staff sections live in the workspace sidebar; the top bar links to it once.
      navLinks.push({
        href: homeForRole(currentUser.role),
        label: 'Workspace',
        icon: Briefcase,
        isActive: isWorkspaceRoute(pathname),
      });
    } else {
      navLinks.push({ href: '/dashboard', label: t('nav.dashboard'), icon: LayoutDashboard });
    }
  }

  navLinks.push({ href: '/transparency', label: t('nav.transparency'), icon: Eye });

  return (
    <header className="sticky top-0 z-50 liquid-glass-surface specular-edge border-b border-surface-border backdrop-blur-[24px]">
      <FlagBand />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 sm:h-20">
          
          {/* Logo with Brand Emblem */}
          <Link href="/" className="flex items-center gap-3 group">
            <div className="w-10 h-10 rounded-xl overflow-hidden bg-white/95 border border-surface-border p-1 flex items-center justify-center shadow-md group-hover:scale-105 transition-transform">
              <Image
                src="/logo.webp"
                alt={t("CivicFix Logo")}
                width={36}
                height={36}
                className="w-full h-full object-contain"
                priority
              />
            </div>
            <div className="flex flex-col">
              <div className="flex items-center gap-1">
                <span className="font-extrabold text-2xl text-content-primary font-display">
                  Civic<span className="text-md-red">Fix</span>
                </span>
                <BlackEyedSusan width={14} height={14} className="inline-block" />
              </div>
              <span className="text-[10px] text-content-secondary font-semibold tracking-wider uppercase">
                {t("Maryland Public Infrastructure")}
              </span>
            </div>
          </Link>

          {/* Desktop Grouped Glass Navigation Bar */}
          <nav className="hidden md:flex items-center gap-1.5 p-1 rounded-2xl bg-neutral-black-03 border border-surface-border">
            {navLinks.map((link) => {
              const Icon = link.icon;
              const isActive = link.isActive ?? pathname === link.href;

              if (link.isCta) {
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    aria-current={isActive ? 'page' : undefined}
                    className="min-h-[44px] ml-1 px-4 py-2 rounded-xl btn-md-red text-xs font-bold flex items-center gap-2 shadow-sm"
                  >
                    {Icon && <Icon className="w-4 h-4 text-white" />}
                    <span>{t(link.label)}</span>
                  </Link>
                );
              }

              return (
                <Link
                  key={link.href}
                  href={link.href}
                  aria-current={isActive ? 'page' : undefined}
                  className={`min-h-[44px] px-3.5 py-2 rounded-xl text-xs font-semibold transition-all flex items-center gap-1.5 ${
                    isActive
                      ? 'liquid-glass-gold shadow-sm font-bold'
                      : 'text-content-secondary hover:text-content-primary hover:bg-neutral-black-06'
                  }`}
                >
                  {Icon && <Icon className="w-3.5 h-3.5 text-content-primary" />}
                  <span>{t(link.label)}</span>
                </Link>
              );
            })}
          </nav>

          {/* Right Action Items & Preferences */}
          <div className="hidden md:flex items-center gap-2.5">
            <LanguagePicker />
            <TranslucencyPicker />

            {currentUser ? (
              <div className="flex items-center gap-3 border-l border-surface-border pl-3">
                <div className="flex flex-col text-right">
                  <span className="text-xs font-bold text-content-primary">{currentUser.full_name || currentUser.email}</span>
                  <span className="text-[10px] text-content-muted font-bold tracking-wider uppercase">
                    {t(roleLabel(currentUser.role))}
                  </span>
                </div>
                <button
                  onClick={handleLogout}
                  title={t("Log out")}
                  aria-label={t("Log out")}
                  className="min-h-[44px] min-w-[44px] p-2.5 rounded-xl text-content-secondary hover:text-md-red hover:bg-neutral-black-06 transition-colors flex items-center justify-center"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <Link
                  href="/login"
                  className="min-h-[44px] px-4 py-2 rounded-xl text-xs font-bold text-content-primary hover:bg-neutral-black-06 transition-colors flex items-center justify-center"
                >
                  {t("Sign In")}
                </Link>
                <Link
                  href="/register"
                  className="min-h-[44px] px-4 py-2 rounded-xl btn-md-gold text-xs font-bold flex items-center justify-center shadow-sm"
                >
                  {t("Register")}
                </Link>
              </div>
            )}
          </div>

          {/* Mobile Menu & Settings Button */}
          <div className="flex md:hidden items-center gap-2">
            <TranslucencyPicker />
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="min-h-[44px] min-w-[44px] p-2.5 rounded-xl text-content-primary hover:bg-neutral-black-06 active:scale-95 transition-all flex items-center justify-center"
              aria-label={mobileMenuOpen ? t("Close menu") : t("Open menu")}
              aria-expanded={mobileMenuOpen}
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer Sheet */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-surface-border bg-surface-card px-4 pt-3 pb-6 space-y-3 animate-in slide-in-from-top-4 duration-fast">
          <nav className="flex flex-col gap-1.5">
            {navLinks.map((link) => {
              const Icon = link.icon;
              const isActive = link.isActive ?? pathname === link.href;

              return (
                <Link
                  key={link.href}
                  href={link.href}
                  aria-current={isActive ? 'page' : undefined}
                  onClick={() => setMobileMenuOpen(false)}
                  className={`min-h-[44px] px-4 py-2.5 rounded-xl text-sm font-semibold flex items-center gap-2.5 ${
                    link.isCta
                      ? 'btn-md-red text-white'
                      : isActive
                      ? 'liquid-glass-gold font-bold'
                      : 'text-content-secondary hover:text-content-primary hover:bg-neutral-black-06'
                  }`}
                >
                  {Icon && <Icon className="w-4 h-4" />}
                  <span>{t(link.label)}</span>
                </Link>
              );
            })}
          </nav>

          <div className="pt-3 border-t border-surface-border space-y-3">
            <div className="flex items-center justify-between px-1">
              <span className="text-xs font-bold text-content-secondary">{t("Language:")}</span>
              <LanguagePicker />
            </div>

            {currentUser ? (
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-sm font-bold text-content-primary">{currentUser.full_name}</div>
                  <div className="text-xs text-content-muted font-semibold">{t(roleLabel(currentUser.role))}</div>
                </div>
                <button
                  onClick={handleLogout}
                  className="min-h-[44px] px-4 py-2 rounded-xl text-xs font-bold text-md-red hover:bg-neutral-black-06"
                >
                  {t("Log Out")}
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-2">
                <Link
                  href="/login"
                  onClick={() => setMobileMenuOpen(false)}
                  className="min-h-[44px] py-2 rounded-xl text-center text-xs font-bold text-content-primary bg-neutral-black-06 flex items-center justify-center"
                >
                  {t("Sign In")}
                </Link>
                <Link
                  href="/register"
                  onClick={() => setMobileMenuOpen(false)}
                  className="min-h-[44px] py-2 rounded-xl text-center text-xs font-bold btn-md-gold flex items-center justify-center shadow-sm"
                >
                  {t("Register")}
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
