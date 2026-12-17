'use client';

import React, { useState, useEffect } from 'react';
import { 
  Building2, 
  CheckCircle2, 
  Clock, 
  Upload, 
  AlertTriangle, 
  UserCheck, 
  FileText, 
  Camera, 
  ArrowRight, 
  ShieldCheck, 
  Check,
  RefreshCw,
  Loader2,
  AlertCircle,
  MapPin
} from 'lucide-react';
import { workOrderApi, authApi } from '@/lib/api';
import type { WorkOrder } from '@/types';
import { ScrewpileLighthouse, SusanSpinner } from '@/components/maryland';
import { useI18n } from '@/lib/i18n';

export default function EmployeeDashboard() {
  const { t } = useI18n();
  const [workOrders, setWorkOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [currentUser, setCurrentUser] = useState<any>(null);

  const [activeModal, setActiveModal] = useState<any>(null);
  const [repairNotes, setRepairNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const fetchWorkOrders = async () => {
    setLoading(true);
    setError(null);
    try {
      try {
        const user = await authApi.me();
        setCurrentUser(user);
      } catch {
        // Not authenticated
      }
      const data = await workOrderApi.list();
      setWorkOrders(Array.isArray(data) ? data : []);
    } catch (err: any) {
      setError(t("Unable to fetch work orders from the server. Ensure backend service is running."));
      setWorkOrders([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchWorkOrders();
  }, []);

  const handleStartWork = async (id: number | string) => {
    try {
      await workOrderApi.updateStatus(id, 'IN_PROGRESS');
      setWorkOrders((orders) =>
        orders.map((wo) => (wo.id === id ? { ...wo, status: 'IN_PROGRESS' } : wo))
      );
    } catch (err) {
      console.error('Error starting work order', err);
    }
  };

  const handleSubmitResolution = async (woId: number | string) => {
    setSubmitting(true);
    try {
      await workOrderApi.updateStatus(woId, 'COMPLETED');
      setWorkOrders((orders) =>
        orders.map((wo) => (wo.id === woId ? { ...wo, status: 'COMPLETED', notes: repairNotes } : wo))
      );
      setActiveModal(null);
      setRepairNotes('');
    } catch (err) {
      console.error('Error completing work order', err);
    } finally {
      setSubmitting(false);
    }
  };

  // Live KPI counts
  const totalAssigned = workOrders.length;
  const inProgressCount = workOrders.filter((w) => w.status === 'IN_PROGRESS').length;
  const completedCount = workOrders.filter((w) => w.status === 'COMPLETED').length;
  const pendingCount = workOrders.filter((w) => w.status === 'ASSIGNED' || w.status === 'PENDING').length;

  return (
    <div className="space-y-8 py-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-md-gold-subtle text-content-primary text-xs font-semibold uppercase tracking-wider mb-2">
            <Building2 className="w-3.5 h-3.5" /> {t("Department Operations & Dispatch")}
          </div>
          <h1 className="text-4xl sm:text-5xl font-extrabold text-content-primary leading-[1.02]">{t("Municipal Dispatch Queue")}</h1>
          <p className="text-content-secondary text-sm mt-1">{t("Manage field repairs, update status, and attach completion verification")}</p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={fetchWorkOrders}
            disabled={loading}
            className="p-2.5 rounded-xl bg-surface-card border border-surface-border text-content-primary hover:text-content-primary hover:border-md-black transition-colors disabled:opacity-50"
            title={t("Refresh work orders")}
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          </button>
          {currentUser && (
            <span className="text-xs text-content-secondary bg-surface-card px-3 py-2 rounded-xl border border-surface-border">
              {t("Staff:")}{' '}<strong className="text-content-primary">{currentUser.full_name}</strong>
            </span>
          )}
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="glass-panel p-5 rounded-2xl border border-surface-border">
          <div className="text-content-secondary text-xs font-semibold uppercase tracking-wider mb-1 flex items-center gap-2">
            <FileText className="w-4 h-4 text-content-primary" /> {t("Total Work Orders")}
          </div>
          <div className="text-2xl font-black text-content-primary">{loading ? '...' : totalAssigned}</div>
          <div className="text-[11px] text-content-muted mt-1">{t("Assigned to department")}</div>
        </div>

        <div className="glass-panel p-5 rounded-2xl border border-surface-border">
          <div className="text-content-secondary text-xs font-semibold uppercase tracking-wider mb-1 flex items-center gap-2">
            <Clock className="w-4 h-4 text-content-primary" /> {t("In Progress")}
          </div>
          <div className="text-2xl font-black text-content-primary">{loading ? '...' : inProgressCount}</div>
          <div className="text-[11px] text-content-primary mt-1">{t("Currently being repaired")}</div>
        </div>

        <div className="glass-panel p-5 rounded-2xl border border-surface-border">
          <div className="text-content-secondary text-xs font-semibold uppercase tracking-wider mb-1 flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-content-primary" /> {t("Completed")}
          </div>
          <div className="text-2xl font-black text-content-primary">{loading ? '...' : completedCount}</div>
          <div className="text-[11px] text-content-primary mt-1">{t("Repairs submitted")}</div>
        </div>

        <div className="glass-panel p-5 rounded-2xl border border-surface-border">
          <div className="text-content-secondary text-xs font-semibold uppercase tracking-wider mb-1 flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-md-red" /> {t("Pending Dispatch")}
          </div>
          <div className="text-2xl font-black text-md-red">{loading ? '...' : pendingCount}</div>
          <div className="text-[11px] text-md-red mt-1">{t("Awaiting field crew")}</div>
        </div>
      </div>

      {/* Error state */}
      {error && (
        <div className="flex items-center justify-between p-4 rounded-2xl bg-md-red-subtle border border-status-danger-border text-md-red text-sm">
          <div className="flex items-center gap-3">
            <AlertCircle className="w-5 h-5 flex-shrink-0" />
            <span>{error}</span>
          </div>
          <button 
            onClick={fetchWorkOrders} 
            className="px-3 py-1.5 text-xs font-semibold bg-md-red-subtle hover:bg-md-red-subtle rounded-lg transition-colors"
          >
            {t("Try Again")}
          </button>
        </div>
      )}

      {/* Work Orders List */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-bold text-content-primary tracking-tight">{t("Active Work Orders")}</h2>
          <span className="text-xs text-content-secondary">{t("Showing")}{' '}{workOrders.length} {t("records")}</span>
        </div>

        {loading ? (
          <div className="glass-panel p-12 rounded-2xl border border-surface-border flex flex-col items-center justify-center gap-3 text-content-secondary">
            <SusanSpinner size={40} label={t("Loading work orders")} />
            <span className="text-sm font-medium">{t("Loading work orders queue...")}</span>
          </div>
        ) : workOrders.length === 0 ? (
          <div className="glass-panel p-12 rounded-2xl border border-surface-border flex flex-col items-center justify-center text-center space-y-3">
            <ScrewpileLighthouse width={96} height={96} />
            <h3 className="text-xl font-bold text-content-primary">{t("No active work orders")}</h3>
            <p className="text-content-secondary text-sm max-w-sm">
              {t("All infrastructure work orders are currently fulfilled or awaiting new citizen reports.")}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {workOrders.map((wo) => (
              <div
                key={wo.id}
                className="glass-panel p-6 rounded-2xl border border-surface-border space-y-4 hover:border-surface-border-strong transition-all flex flex-col justify-between"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-mono px-2 py-0.5 rounded bg-surface-card text-content-secondary border border-surface-border">
                      {t("WO-")}{wo.id}
                    </span>
                    <span
                      className={`text-xs font-bold px-2.5 py-0.5 rounded-full ${
                        wo.priority === 'CRITICAL'
                          ? 'bg-md-red-subtle text-md-red border border-status-danger-border'
                          : wo.priority === 'HIGH'
                          ? 'bg-md-gold-subtle text-content-primary border border-status-warning-border'
                          : 'bg-md-gold-subtle text-content-primary border border-status-warning-border'
                      }`}
                    >
                      {wo.priority || 'MEDIUM'}
                    </span>
                  </div>

                  <h3 className="text-xl font-bold text-content-primary">{wo.title || `Work Order #${wo.id}`}</h3>
                  {wo.description && (
                    <p className="text-content-primary text-sm">{wo.description}</p>
                  )}

                  <div className="space-y-1 text-xs text-content-secondary pt-2 border-t border-surface-border">
                    <div className="flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5 text-content-muted" />
                      <span>{t("Status:")}{' '}<strong className="text-content-primary">{wo.status?.replace('_', ' ')}</strong></span>
                    </div>
                    {wo.estimated_hours && (
                      <div className="flex items-center gap-1.5">
                        <FileText className="w-3.5 h-3.5 text-content-muted" />
                        <span>{t("Estimated time:")}{' '}<strong className="text-content-primary">{wo.estimated_hours} {t("hrs")}</strong></span>
                      </div>
                    )}
                  </div>
                </div>

                {/* Actions */}
                <div className="pt-4 border-t border-surface-border flex items-center justify-between gap-3">
                  {wo.status === 'ASSIGNED' || wo.status === 'PENDING' ? (
                    <button
                      onClick={() => handleStartWork(wo.id)}
                      className="w-full py-2.5 rounded-xl bg-action-primary hover:bg-action-primary-hover text-white text-xs font-bold transition-colors flex items-center justify-center gap-2"
                    >
                      <Clock className="w-4 h-4" /> {t("Start Repair")}
                    </button>
                  ) : wo.status === 'IN_PROGRESS' ? (
                    <button
                      onClick={() => setActiveModal(wo)}
                      className="w-full py-2.5 rounded-xl bg-md-black hover:bg-neutral-black-88 text-white text-xs font-bold transition-colors flex items-center justify-center gap-2"
                    >
                      <CheckCircle2 className="w-4 h-4" /> {t("Submit Completion")}
                    </button>
                  ) : (
                    <div className="w-full py-2 rounded-xl bg-neutral-black-06 text-content-primary border border-surface-border-strong text-xs font-semibold text-center flex items-center justify-center gap-1.5">
                      <ShieldCheck className="w-4 h-4" /> {t("Completed & Verified")}
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Completion Modal */}
      {activeModal && (
        <div className="fixed inset-0 z-50 bg-neutral-black-40 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="glass-panel p-6 rounded-3xl border border-surface-border-strong max-w-lg w-full space-y-4 shadow-2xl">
            <h3 className="text-xl font-bold text-content-primary">{t("Complete Work Order #")}{activeModal.id}</h3>
            <p className="text-content-secondary text-xs">
              {t("Record repair details to resolve the issue and notify citizen reporters.")}
            </p>

            <div className="space-y-2">
              <label className="text-xs font-semibold text-content-primary">{t("Repair Action & Material Notes")}</label>
              <textarea
                value={repairNotes}
                onChange={(e) => setRepairNotes(e.target.value)}
                placeholder={t("e.g. Replaced LED luminaire fixture, repaired roadway with hot mix asphalt...")}
                rows={4}
                className="w-full p-3 rounded-xl bg-surface-card border border-surface-border text-content-primary text-sm focus:outline-none focus:border-md-black placeholder:text-content-muted"
              />
            </div>

            <div className="flex items-center justify-end gap-3 pt-4 border-t border-surface-border">
              <button
                onClick={() => setActiveModal(null)}
                disabled={submitting}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-content-secondary hover:text-content-primary"
              >
                {t("Cancel")}
              </button>
              <button
                onClick={() => handleSubmitResolution(activeModal.id)}
                disabled={submitting}
                className="px-5 py-2.5 rounded-xl bg-md-black hover:bg-neutral-black-88 text-white text-xs font-bold transition-colors flex items-center gap-2 disabled:opacity-50"
              >
                {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Check className="w-4 h-4" />}
                {t("Confirm Repair Completion")}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
