'use client';

import React from 'react';
import { MARYLAND_JURISDICTION_COUNT, MARYLAND_REGIONS } from '@/config/maryland';
import { MarylandOutline } from './Symbols';
import { useI18n } from '@/lib/i18n';

/**
 * Static directory of the jurisdictions CivicFix serves. Shows no per-jurisdiction
 * metrics: the jurisdictions API does not provide them yet.
 */
export default function JurisdictionDirectory() {
  const { t } = useI18n();
  return (
    <section aria-labelledby="md-jurisdictions" className="surface-card-solid relative overflow-hidden p-6 sm:p-8">
      <MarylandOutline
        className="pointer-events-none absolute -right-8 -top-6 w-80 text-bay-500 opacity-[0.10]"
        fill="var(--bay-100)"
        strokeWidth={2}
      />
      <div className="relative space-y-1 mb-6">
        <p className="text-[11px] font-bold uppercase tracking-wider text-bay-700">{t("Coverage")}</p>
        <h2 id="md-jurisdictions" className="text-xl sm:text-2xl font-black tracking-tight text-content-primary">
          {t("Serving all")}{' '}{MARYLAND_JURISDICTION_COUNT} {t("Maryland jurisdictions")}
        </h2>
        <p className="text-sm text-content-secondary max-w-2xl">
          {t("Reports can be filed anywhere in the state, from the Allegheny Mountains to the Atlantic shore. Per-jurisdiction metrics will appear here as local agencies come online.")}
        </p>
      </div>

      <div className="relative grid gap-5 sm:grid-cols-2 lg:grid-cols-5">
        {MARYLAND_REGIONS.map(({ region, jurisdictions }) => (
          <div key={region} className="space-y-2">
            <h3 className="text-xs font-bold uppercase tracking-wider text-content-muted">{region}</h3>
            <ul className="flex flex-wrap gap-1.5">
              {jurisdictions.map((name) => (
                <li
                  key={name}
                  className="rounded-pill border border-surface-border bg-surface-card-subtle px-2.5 py-1 text-xs font-semibold text-content-primary"
                >
                  {name}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </section>
  );
}
