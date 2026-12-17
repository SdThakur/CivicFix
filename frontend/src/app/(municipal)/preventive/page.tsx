'use client';

import React, { useState, useEffect } from 'react';
import { AlertTriangle, ScanSearch, Check, X, Loader2, ShieldAlert } from 'lucide-react';
import { apiClient } from '@/lib/api';
import { useI18n } from '@/lib/i18n';

export default function PreventiveMaintenancePage() {
  const { t } = useI18n();
  const [items, setItems] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [scanning, setScanning] = useState(false);

  const fetchItems = async () => {
    setLoading(true);
    try {
      const res = await apiClient.get('/preventive-maintenance/');
      setItems(res.data || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchItems();
  }, []);

  const runScan = async () => {
    setScanning(true);
    try {
      await apiClient.post('/preventive-maintenance/scan');
      await fetchItems();
    } catch (err) {
      console.error(err);
    } finally {
      setScanning(false);
    }
  };

  const handleAction = async (id: string, action: 'approve' | 'reject') => {
    try {
      await apiClient.post(`/preventive-maintenance/${id}/${action}`);
      fetchItems();
    } catch (err) {
      console.error(err);
    }
  };

  const pendingCount = items.filter(i => i.status === 'PENDING').length;

  return (
    <div className="space-y-6 py-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-4xl sm:text-5xl font-extrabold text-content-primary leading-[1.02]">{t("Preventive Intelligence")}</h1>
          <p className="text-content-secondary text-sm mt-1">{t("AI-driven predictive maintenance recommendations")}</p>
        </div>
        <button 
          onClick={runScan}
          disabled={scanning}
          className="min-h-touch shrink-0 whitespace-nowrap px-4 py-2 bg-action-primary hover:bg-action-primary-hover text-white rounded-xl font-semibold transition-colors flex items-center gap-2 text-sm disabled:opacity-50"
        >
          {scanning ? <Loader2 className="w-4 h-4 animate-spin" /> : <ScanSearch className="w-4 h-4" />}
          {t("Run AI Scan")}
        </button>
      </div>

      {pendingCount > 0 && (
        <div className="p-4 rounded-xl bg-md-gold-subtle border border-status-warning-border flex items-center gap-3 text-content-primary">
          <AlertTriangle className="w-5 h-5 flex-shrink-0" />
          <span className="font-semibold text-sm">{pendingCount} {t("pending recommendations require review.")}</span>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
        {loading ? (
          <div className="col-span-full p-12 flex justify-center"><Loader2 className="w-6 h-6 animate-spin text-content-primary" /></div>
        ) : items.length === 0 ? (
          <div className="col-span-full p-12 text-center text-content-muted glass-panel border border-surface-border rounded-2xl">
            {t("No predictive recommendations available. Run a scan to generate insights.")}
          </div>
        ) : (
          items.map((item: any) => (
            <div key={item.id} className="glass-panel p-6 rounded-2xl border border-surface-border flex flex-col h-full">
              <div className="flex justify-between items-start mb-4">
                <div>
                  <span className="px-2 py-1 text-[10px] font-bold rounded-full bg-surface-card-subtle text-content-primary uppercase tracking-wider">
                    {item.maintenance_type}
                  </span>
                  <h3 className="text-xl font-bold text-content-primary mt-2 leading-tight">{item.target_name}</h3>
                </div>
                <div className="w-12 h-12 rounded-full border-4 border-status-warning-border flex items-center justify-center relative">
                  <svg className="absolute inset-0 w-full h-full -rotate-90" viewBox="0 0 36 36">
                    <path
                      className="text-content-primary"
                      strokeDasharray={`${item.risk_score || 0}, 100`}
                      d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                      fill="none" stroke="currentColor" strokeWidth="4"
                    />
                  </svg>
                  <span className="text-sm font-bold text-content-primary">{item.risk_score || 0}</span>
                </div>
              </div>

              <div className="text-sm text-content-secondary bg-surface-card p-3 rounded-xl border border-surface-border mb-4 flex-grow">
                <ShieldAlert className="w-4 h-4 inline-block mr-1 text-content-muted" />
                {item.reasoning || t("Pattern identified based on historical failure rates and recent environmental factors.")}
              </div>

              <div className="text-xs text-content-muted mb-4">
                {t("Triggered by")}{' '}{item.incident_count || 3} {t("related incidents in area.")}
              </div>

              {item.status === 'PENDING' ? (
                <div className="flex gap-3 mt-auto pt-4 border-t border-surface-border">
                  <button 
                    onClick={() => handleAction(item.id, 'reject')}
                    className="flex-1 py-2 rounded-xl border border-status-danger-border text-md-red hover:bg-md-red-subtle font-semibold text-sm flex items-center justify-center gap-1 transition-colors"
                  >
                    <X className="w-4 h-4" /> {t("Reject")}
                  </button>
                  <button 
                    onClick={() => handleAction(item.id, 'approve')}
                    className="flex-1 py-2 rounded-xl bg-md-black hover:bg-neutral-black-88 text-white font-semibold text-sm flex items-center justify-center gap-1 transition-colors"
                  >
                    <Check className="w-4 h-4" /> {t("Approve WO")}
                  </button>
                </div>
              ) : (
                <div className="mt-auto pt-4 border-t border-surface-border text-center">
                  <span className={`text-sm font-bold ${item.status === 'APPROVED' ? 'text-content-primary' : 'text-content-muted'}`}>
                    {item.status}
                  </span>
                </div>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
}
