'use client';

import React, { useState, useEffect } from 'react';
import { Users, Plus, HardHat, AlertTriangle, Loader2 } from 'lucide-react';
import { apiClient } from '@/lib/api';
import { useI18n } from '@/lib/i18n';

export default function CrewsPage() {
  const { t } = useI18n();
  const [crews, setCrews] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchCrews = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await apiClient.get('/crews/');
      setCrews(res.data || []);
    } catch (err) {
      console.error(err);
      setError(t("Unable to fetch crews from the server."));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCrews();
  }, []);

  return (
    <div className="space-y-6 py-6">
      <div className="flex flex-wrap justify-between items-center gap-4">
        <div>
          <h1 className="text-4xl sm:text-5xl font-extrabold text-content-primary leading-[1.02]">{t("Crew & Resource Management")}</h1>
          <p className="text-content-secondary text-sm mt-1">{t("Manage field teams, equipment, and workloads")}</p>
        </div>
        <button className="min-h-touch shrink-0 whitespace-nowrap px-4 py-2 bg-action-primary hover:bg-action-primary-hover text-white rounded-xl font-semibold transition-colors flex items-center gap-2 text-sm">
          <Plus className="w-4 h-4" /> {t("Add Crew")}
        </button>
      </div>

      {/* Error state */}
      {error && (
        <div className="flex items-center justify-between p-4 rounded-2xl bg-md-red-subtle border border-status-danger-border text-md-red text-sm">
          <div className="flex items-center gap-3">
            <AlertTriangle className="w-5 h-5 flex-shrink-0" />
            <span>{error}</span>
          </div>
          <button 
            onClick={fetchCrews} 
            className="px-3 py-1.5 text-xs font-semibold bg-md-red-subtle hover:bg-md-red-subtle rounded-lg transition-colors"
          >
            {t("Try Again")}
          </button>
        </div>
      )}

      {loading ? (
        <div className="p-12 flex justify-center"><Loader2 className="w-6 h-6 animate-spin text-content-primary" /></div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {crews.map(crew => (
            <div key={crew.id} className="glass-panel p-6 rounded-2xl border border-surface-border space-y-4 relative overflow-hidden">
              <div className="absolute top-0 right-0 p-4">
                <span className={`px-2 py-1 text-[10px] font-bold rounded-full uppercase tracking-wider ${crew.status === 'ACTIVE' ? 'bg-neutral-black-06 text-content-primary' : 'bg-surface-card-muted text-content-secondary'}`}>
                  {crew.status}
                </span>
              </div>
              
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <HardHat className="w-5 h-5 text-content-primary" />
                  <h3 className="text-xl font-bold text-content-primary">{crew.name}</h3>
                </div>
                <div className="text-xs font-mono text-content-muted">{crew.crew_code} • {crew.department_name}</div>
              </div>

              <div className="space-y-3 pt-2">
                <div className="flex justify-between text-sm">
                  <span className="text-content-secondary">{t("Supervisor")}</span>
                  <span className="text-content-primary">{crew.supervisor_name || 'N/A'}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-content-secondary">{t("Base")}</span>
                  <span className="text-content-primary">{crew.home_base_address || t("Unassigned")}</span>
                </div>
                <div className="flex justify-between items-center text-sm">
                  <span className="text-content-secondary">{t("Members")}</span>
                  <div className="flex -space-x-2">
                    {Array.from({length: Math.min(crew.member_count || 0, 4)}).map((_, i) => (
                      <div key={i} className="w-7 h-7 rounded-full bg-surface-card-muted border-2 border-surface-border flex items-center justify-center text-[10px] font-bold text-content-primary">
                        U
                      </div>
                    ))}
                    {(crew.member_count || 0) > 4 && (
                      <div className="w-7 h-7 rounded-full bg-surface-card-subtle border-2 border-surface-border flex items-center justify-center text-[10px] font-bold text-content-secondary">
                        +{(crew.member_count || 0) - 4}
                      </div>
                    )}
                  </div>
                </div>
              </div>

              <div className="pt-4 border-t border-surface-border">
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-content-secondary">{t("Job Utilization")}</span>
                  <span className="text-content-primary font-medium">{crew.active_jobs} / {crew.max_concurrent_jobs}</span>
                </div>
                <div className="w-full bg-surface-card-subtle rounded-full h-1.5 overflow-hidden">
                  <div 
                    className={`h-full rounded-full ${crew.active_jobs >= crew.max_concurrent_jobs ? 'bg-md-red' : 'bg-md-gold'}`}
                    style={{ width: `${Math.min(100, ((crew.active_jobs || 0) / (crew.max_concurrent_jobs || 1)) * 100)}%` }}
                  />
                </div>
              </div>

              <button className="w-full py-2 bg-surface-card-subtle hover:bg-surface-card-hover border border-surface-border-strong rounded-xl text-sm font-semibold text-content-primary transition-colors mt-2">
                {t("View Details")}
              </button>
            </div>
          ))}
          {crews.length === 0 && (
            <div className="col-span-full p-12 text-center text-content-muted border border-dashed border-surface-border-strong rounded-2xl">
              {t("No crews defined. Create your first crew to start assigning work orders.")}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
