'use client';

import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import { FlagBand, MarylandOutline } from '@/components/maryland';
import { useI18n } from '@/lib/i18n';

const LINKS = [
  { href: '/map', label: 'Public Map' },
  { href: '/report', label: 'Report a Hazard' },
  { href: '/transparency', label: 'Transparency' },
];

export default function Footer() {
  const { t } = useI18n();
  const pathname = usePathname();

  // Full-bleed interactive maps should never render a website footer
  if (pathname === '/map') {
    return null;
  }

  return (
    <footer className="relative z-10 mt-8 bg-md-black text-white">
      <FlagBand />
      <div className="relative overflow-hidden">
        {/* Faint state outline, anchored bottom-right */}
        <MarylandOutline
          className="pointer-events-none absolute -bottom-10 right-0 w-[420px] max-w-[70%] text-white/[0.07]"
          strokeWidth={3}
        />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-8 grid gap-8 md:grid-cols-[1.4fr_1fr_1fr]">
          <div className="space-y-3">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg overflow-hidden bg-white p-1 flex items-center justify-center">
                <Image src="/logo.webp" alt="" width={28} height={28} className="w-full h-full object-contain" />
              </div>
              <span className="text-lg font-extrabold tracking-tight">
                Civic<span className="text-md-gold">Fix</span>
              </span>
            </div>
            <p className="text-sm text-white/75 max-w-sm leading-relaxed">
              {t("Serving Maryland’s 24 jurisdictions, from Garrett County to Worcester County and Baltimore City.")}
            </p>
          </div>

          <nav aria-label={t("Footer")} className="space-y-2">
            <p className="text-[11px] font-bold uppercase tracking-wider text-md-gold">{t("Explore")}</p>
            <ul className="space-y-1.5">
              {LINKS.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className="text-sm text-white/80 hover:text-white underline-offset-4 hover:underline">
                    {t(link.label)}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <div className="space-y-2">
            <p className="text-[11px] font-bold uppercase tracking-wider text-md-gold">{t("About")}</p>
            <p className="text-xs text-white/70 leading-relaxed">
              {t("CivicFix is an independent civic platform. It is not an official website of the State of Maryland or any of its agencies.")}
            </p>
          </div>
        </div>

        <div className="relative border-t border-white/10">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 pb-28 md:pb-4 flex flex-col sm:flex-row gap-2 justify-between text-xs text-white/60">
            <span>&copy; {new Date().getFullYear()} CivicFix</span>
            <span>{t("Computer vision, PostGIS & transparent prioritization")}</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
