'use client';

import React, { useState, useEffect } from 'react';
import { Search, Plus, MapPin, Activity, Loader2, Calendar, Construction, TrafficCone, Lightbulb, Signpost, Landmark, Building2, AlertTriangle, type LucideIcon } from 'lucide-react';
import { apiClient } from '@/lib/api';
import { useI18n } from '@/lib/i18n';

const ASSET_ICONS: Record<string, LucideIcon> = {
  ROAD: Construction,
  TRAFFIC_SIGNAL: TrafficCone,
  STREETLIGHT: Lightbulb,
  SIGN: Signpost,
  BRIDGE: Landmark,
  OTHER: Building2,
};

const CONDITION_COLORS: Record<string, string> = {
  'EXCELLENT': 'bg-neutral-black-06 text-content-primary border-surface-border-strong',
  'GOOD': 'bg-md-gold-subtle text-content-primary border-status-warning-border',
  'FAIR': 'bg-md-gold-subtle text-content-primary border-status-warning-border',
  'POOR': 'bg-md-gold-subtle text-content-primary border-status-warning-border',
  'CRITICAL': 'bg-md-red-subtle text-md-red border-status-danger-border'
};

export default function AssetsPage() {
  const { t } = useI18n();
  const [assets, setAssets] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filter, setFilter] = useState('ALL');

  const fetchAssets = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await apiClient.get('/assets/infrastructure', {
        params: filter !== 'ALL' ? { asset_type: filter } : {}
      });
      setAssets(res.data || []);
    } catch (err) {
      console.error(err);
      setError(t("Failed to fetch assets."));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAssets();
  }, [filter]);

  return (
    <div className="space-y-6 py-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-4xl sm:text-5xl font-extrabold text-content-primary leading-[1.02]">{t("Infrastructure Asset Registry")}</h1>
          <p className="text-content-secondary text-sm mt-1">{t("Geospatial inventory and condition tracking")}</p>
        </div>
        <button className="min-h-touch shrink-0 whitespace-nowrap px-4 py-2 bg-action-primary hover:bg-action-primary-hover text-white rounded-xl font-semibold transition-colors flex items-center gap-2 text-sm">
          <Plus className="w-4 h-4" /> {t("Register Asset")}
        </button>
      </div>

      {/* Error state */}
      {error && (
        <div className="flex flex-wrap items-center justify-between gap-4 p-4 rounded-2xl bg-md-red-subtle border border-status-danger-border text-md-red text-sm">
          <div className="flex items-center gap-3">
            <AlertTriangle className="w-4 h-4 flex-shrink-0" aria-hidden="true" />
            <span>{error}</span>
          </div>
          <button 
            onClick={fetchAssets} 
            className="px-3 py-1.5 text-xs font-semibold bg-md-red-subtle hover:bg-md-red-subtle rounded-lg transition-colors"
          >
            {t("Try Again")}
          </button>
        </div>
      )}

      <div className="flex items-center gap-2 overflow-x-auto pb-2 no-scrollbar flex-nowrap">
        {['ALL', 'ROAD', 'TRAFFIC_SIGNAL', 'STREETLIGHT', 'SIGN', 'BRIDGE'].map(type => (
          <button
            key={type}
            onClick={() => setFilter(type)}
            className={`px-4 py-1.5 rounded-full text-xs font-semibold border whitespace-nowrap ${
              filter === type 
                ? 'bg-md-gold text-md-black border-md-black font-bold' 
                : 'bg-surface-card-subtle text-content-secondary border-surface-border-strong hover:bg-surface-card-hover'
            }`}
          >
            {type === 'ALL' ? t("All Assets") : type.replace('_', ' ')}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
        {loading ? (
          <div className="col-span-full p-12 flex justify-center"><Loader2 className="w-6 h-6 animate-spin text-content-primary" /></div>
        ) : assets.length === 0 ? (
          <div className="col-span-full p-12 text-center text-content-muted glass-panel border border-surface-border rounded-2xl">
            {t("No assets found for this category.")}
          </div>
        ) : (
          assets.map((asset: any) => (
            <div key={asset.id} className="glass-panel p-5 rounded-2xl border border-surface-border hover:border-surface-border-strong transition-colors group cursor-pointer">
              <div className="flex justify-between items-start mb-3">
                {(() => {
                  const Icon = ASSET_ICONS[asset.type] ?? ASSET_ICONS.OTHER;
                  return (
                    <div className="w-11 h-11 rounded-xl bg-md-gold-subtle border border-surface-border flex items-center justify-center text-content-primary">
                      <Icon className="w-5 h-5" aria-hidden="true" />
                    </div>
                  );
                })()}
                <span className={`px-2 py-1 text-[10px] font-bold rounded-full border ${CONDITION_COLORS[asset.condition || 'FAIR']}`}>
                  {asset.condition || 'FAIR'}
                </span>
              </div>
              
              <h3 className="font-bold text-content-primary text-lg truncate">{asset.name}</h3>
              <div className="text-xs text-content-secondary font-mono mt-1 mb-4">{asset.asset_code}</div>

              <div className="space-y-2 text-xs text-content-secondary">
                <div className="flex items-center gap-2">
                  <MapPin className="w-3.5 h-3.5" />
                  <span className="truncate">{asset.address || t("Geo-coordinates only")}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Calendar className="w-3.5 h-3.5" />
                  <span>{t("Inspected:")}{' '}{asset.last_inspected ? new Date(asset.last_inspected).toLocaleDateString() : t("Never")}</span>
                </div>
              </div>

              <div className="mt-4 pt-4 border-t border-surface-border">
                <div className="flex justify-between text-[10px] font-semibold text-content-muted uppercase tracking-wider mb-1.5">
                  <span>{t("Risk Profile")}</span>
                  <span>{asset.risk_score || 0}/100</span>
                </div>
                <div className="w-full bg-surface-card-subtle rounded-full h-1.5 overflow-hidden">
                  <div 
                    className={`h-full rounded-full ${((asset.risk_score || 0) > 75) ? 'bg-md-red' : ((asset.risk_score || 0) > 50) ? 'bg-md-gold' : 'bg-md-black'}`}
                    style={{ width: `${Math.min(100, asset.risk_score || 0)}%` }}
                  />
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
