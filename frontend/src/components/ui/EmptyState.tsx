'use client';

import React from 'react';
import Link from 'next/link';
import { LucideIcon, MapPin, RefreshCw, AlertCircle } from 'lucide-react';
import { MarylandOutline, MdIllustration, type MarylandIllustration } from '@/components/maryland';

interface EmptyStateProps {
  icon?: LucideIcon;
  title: string;
  description: string;
  actionLabel?: string;
  actionHref?: string;
  onAction?: () => void;
  isError?: boolean;
  /** Optional Maryland illustration shown instead of the icon (crab, oriole, skipjack…). */
  illustration?: MarylandIllustration;
}

export default function EmptyState({
  icon: Icon = MapPin,
  title,
  description,
  actionLabel,
  actionHref,
  onAction,
  isError = false,
  illustration,
}: EmptyStateProps) {
  return (
    <div className="surface-card-solid p-10 sm:p-14 rounded-3xl text-center relative overflow-hidden border border-surface-border shadow-card space-y-4">
      {/* Faint Maryland outline watermark */}
      <MarylandOutline
        className="absolute -bottom-6 -right-6 w-64 text-bay-500 opacity-[0.07] pointer-events-none z-0"
        strokeWidth={3}
      />

      {/* Content */}
      <div className="relative z-10 space-y-3 max-w-md mx-auto">
        {illustration && !isError ? (
          <MdIllustration name={illustration} width={88} height={88} className="mx-auto" />
        ) : (
          <div className={`w-14 h-14 rounded-2xl flex items-center justify-center mx-auto shadow-sm ${
            isError ? 'bg-md-red-subtle border border-md-red/30 text-md-red' : 'bg-md-gold-subtle border border-md-gold/30 text-md-black'
          }`}>
            {isError ? <AlertCircle className="w-7 h-7 text-md-red" /> : <Icon className="w-7 h-7 text-md-black" />}
          </div>
        )}

        <h3 className="text-xl sm:text-2xl font-bold text-content-primary font-display">
          {title}
        </h3>
        
        <p className="text-xs sm:text-sm text-content-secondary leading-relaxed">
          {description}
        </p>

        {actionLabel && (
          <div className="pt-2">
            {actionHref ? (
              <Link
                href={actionHref}
                className="inline-flex items-center justify-center min-h-[44px] px-6 py-2.5 rounded-xl btn-md-red text-white text-xs font-bold shadow-sm hover:scale-105 active:scale-95 transition-all"
              >
                {actionLabel}
              </Link>
            ) : onAction ? (
              <button
                type="button"
                onClick={onAction}
                className="inline-flex items-center justify-center gap-2 min-h-[44px] px-6 py-2.5 rounded-xl btn-md-gold text-md-black text-xs font-bold shadow-sm hover:scale-105 active:scale-95 transition-all"
              >
                <RefreshCw className="w-3.5 h-3.5 text-md-black" />
                <span>{actionLabel}</span>
              </button>
            ) : null}
          </div>
        )}
      </div>
    </div>
  );
}

