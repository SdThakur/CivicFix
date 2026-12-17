'use client';

import { useI18n } from '@/lib/i18n';

/** Keyboard "skip to content" link (WCAG 2.4.1), translated with the rest of the UI. */
export default function SkipLink() {
  const { t } = useI18n();
  return (
    <a
      href="#main-content"
      className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-50 focus:px-4 focus:py-2 focus:bg-md-black focus:text-white focus:rounded-xl focus:font-bold focus:shadow-xl focus:ring-2 focus:ring-md-gold"
    >
      {t('Skip to main content')}
    </a>
  );
}
