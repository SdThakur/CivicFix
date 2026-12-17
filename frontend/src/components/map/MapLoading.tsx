'use client';

import React from 'react';
import { MapPin } from 'lucide-react';
import { useI18n } from '@/lib/i18n';

/** Placeholder shown while the map bundle loads. */
export default function MapLoading() {
  const { t } = useI18n();
  return (
    <div className="w-full h-full flex flex-col items-center justify-center bg-surface-canvas p-6 text-center space-y-2" role="status">
      <div className="w-8 h-8 rounded-full bg-md-gold-subtle flex items-center justify-center animate-pulse">
        <MapPin className="w-4 h-4 text-md-red" aria-hidden="true" />
      </div>
      <p className="text-xs font-bold text-content-primary">{t('Interactive map')}</p>
      <p className="text-[11px] text-content-secondary">{t('Loading map…')}</p>
    </div>
  );
}
