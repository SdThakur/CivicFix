'use client';

import Link from 'next/link';
import { BlueCrab } from '@/components/maryland';
import { useI18n } from '@/lib/i18n';

export default function NotFound() {
  const { t } = useI18n();
  return (
    <div className="max-w-lg mx-auto py-16 text-center space-y-4">
      <BlueCrab width={120} height={120} className="mx-auto" />
      <p className="text-xs font-bold uppercase tracking-wider text-content-muted">{t("404 · Page not found")}</p>
      <h1 className="text-4xl sm:text-5xl font-extrabold text-content-primary leading-[1.02]">{t("This page scuttled off")}</h1>
      <p className="text-content-secondary">
        {t("The link may be old, or the page has moved. Try the map or report a hazard instead.")}
      </p>
      <div className="flex flex-col sm:flex-row gap-3 justify-center pt-2">
        <Link href="/" className="min-h-touch inline-flex items-center justify-center rounded-xl px-6 btn-md-gold text-sm font-bold">
          {t("Back to home")}
        </Link>
        <Link href="/map" className="min-h-touch inline-flex items-center justify-center rounded-xl px-6 border border-surface-border-strong bg-surface-card text-sm font-bold text-content-primary hover:bg-surface-card-hover">
          {t("Open the map")}
        </Link>
      </div>
    </div>
  );
}
