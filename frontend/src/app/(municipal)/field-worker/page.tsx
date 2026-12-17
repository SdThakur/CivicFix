'use client';

import React, { useState, useEffect } from 'react';
import { MapPin, Navigation, Camera, CheckCircle2, AlertTriangle, Loader2, Upload, X } from 'lucide-react';
import { apiClient, workOrderApi } from '@/lib/api';
import { Skipjack, SusanSpinner } from '@/components/maryland';
import { useI18n } from '@/lib/i18n';

export default function FieldWorkerPage() {
  const { t } = useI18n();
  const [workOrders, setWorkOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeStep, setActiveStep] = useState(1);
  const [submitting, setSubmitting] = useState(false);
  const [beforePhoto, setBeforePhoto] = useState<string | null>(null);
  const [afterPhoto, setAfterPhoto] = useState<string | null>(null);
  const [isBlockedModalOpen, setIsBlockedModalOpen] = useState(false);
  const [blockedReason, setBlockedReason] = useState('Cannot access location');
  const [blockedNotes, setBlockedNotes] = useState('');

  useEffect(() => {
    const fetchWO = async () => {
      setLoading(true);
      try {
        const res = await apiClient.get('/work-orders/', { params: { assigned: 'me' } });
        setWorkOrders(res.data || []);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchWO();
  }, []);

  const activeJob = workOrders.length > 0 ? workOrders[0] : null;

  if (loading) {
    return (
      <div className="min-h-[50vh] flex items-center justify-center p-4">
        <SusanSpinner size={40} label={t("Loading your jobs")} />
      </div>
    );
  }

  if (!activeJob) {
    return (
      <div className="surface-card-solid mt-6 p-10 text-center flex flex-col items-center justify-center">
        <Skipjack width={104} height={104} className="mb-4" />
        <h2 className="text-2xl font-bold text-content-primary mb-2">{t("You’re all caught up")}</h2>
        <p className="text-content-secondary">{t("No active jobs assigned to you right now. Smooth sailing.")}</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-surface-card text-content-primary p-4 max-w-[480px] mx-auto pb-24">
      {/* Header */}
      <div className="mb-6 pt-2">
        <div className="text-content-secondary text-sm font-semibold uppercase tracking-wider mb-1">{t("Current Job")}</div>
        <h1 className="text-4xl sm:text-5xl font-extrabold text-content-primary leading-[1.02]">{activeJob.title || `Work Order #${activeJob.id}`}</h1>
      </div>

      {/* Main Card */}
      <div className="glass-panel p-5 rounded-3xl border border-surface-border space-y-6">
        <div className="flex items-start gap-3 p-3 bg-surface-card rounded-2xl border border-surface-border">
          <MapPin className="w-5 h-5 text-content-primary mt-0.5 flex-shrink-0" />
          <div>
            <div className="text-sm font-bold text-content-primary mb-1">{activeJob.address || t("Address not specified")}</div>
            <a href={`https://maps.google.com/?q=${activeJob.latitude},${activeJob.longitude}`} target="_blank" rel="noreferrer" className="text-xs text-content-primary font-semibold flex items-center gap-1">
              <Navigation className="w-3 h-3" /> {t("Open in Maps")}
            </a>
          </div>
        </div>

        {/* Workflow Steps */}
        <div className="space-y-0 relative before:absolute before:inset-0 before:ml-5 before:-translate-x-px md:before:mx-auto md:before:translate-x-0 before:h-full before:w-0.5 before:bg-gradient-to-b before:from-transparent before:via-surface-border before:to-transparent">
          
          {/* Step 1 */}
          <div className="relative flex items-center justify-between md:justify-normal md:odd:flex-row-reverse group is-active pb-6">
            <div className={`flex items-center justify-center w-10 h-10 rounded-full border-2 bg-surface-card shrink-0 md:order-1 md:group-odd:-translate-x-1/2 md:group-even:translate-x-1/2 shadow ${activeStep > 1 ? 'border-surface-border-strong text-content-primary' : activeStep === 1 ? 'border-md-black text-content-primary' : 'border-surface-border-strong text-content-muted'}`}>
              <Navigation className="w-4 h-4" />
            </div>
            <div className="w-[calc(100%-4rem)] md:w-[calc(50%-2.5rem)] p-4 rounded-2xl border border-surface-border bg-surface-card">
              <h3 className="font-bold text-content-primary text-base mb-2">{t("Navigate to Location")}</h3>
              {activeStep === 1 ? (
                <button 
                  onClick={async () => {
                    setSubmitting(true);
                    try {
                      await workOrderApi.updateStatus(activeJob.id, 'IN_PROGRESS');
                      setActiveStep(2);
                    } catch(e) { console.error(e); }
                    setSubmitting(false);
                  }} 
                  disabled={submitting}
                  className="w-full py-2 bg-action-primary hover:bg-action-primary-hover text-white rounded-xl text-xs font-semibold"
                >
                  {t("Start Work")}
                </button>
              ) : (
                <div className="text-xs text-content-secondary">{t("Work Started")}</div>
              )}
            </div>
          </div>

          {/* Step 2 */}
          <div className="relative flex items-center justify-between md:justify-normal md:odd:flex-row-reverse group pb-6">
            <div className={`flex items-center justify-center w-10 h-10 rounded-full border-2 bg-surface-card shrink-0 md:order-1 md:group-odd:-translate-x-1/2 md:group-even:translate-x-1/2 shadow ${activeStep > 2 ? 'border-surface-border-strong text-content-primary' : activeStep === 2 ? 'border-md-black text-content-primary' : 'border-surface-border-strong text-content-muted'}`}>
              <Camera className="w-4 h-4" />
            </div>
            <div className="w-[calc(100%-4rem)] md:w-[calc(50%-2.5rem)] p-4 rounded-2xl border border-surface-border bg-surface-card">
              <h3 className="font-bold text-content-primary text-base mb-2">{t("Before Photo")}</h3>
              {activeStep === 2 ? (
                <div>
                  <label className="w-full py-2 bg-surface-card-subtle hover:bg-surface-card-hover border border-surface-border-strong text-content-primary rounded-xl text-xs font-semibold flex items-center justify-center gap-2 cursor-pointer">
                    <Camera className="w-4 h-4" /> {t("Upload Before Photo")}
                    <input type="file" accept="image/*" className="hidden" onChange={async (e) => {
                      if (e.target.files && e.target.files[0]) {
                        setSubmitting(true);
                        try {
                          await workOrderApi.uploadBeforePhoto(activeJob.id, e.target.files[0]);
                          setBeforePhoto(URL.createObjectURL(e.target.files[0]));
                          setActiveStep(3);
                        } catch(e) { console.error(e); }
                        setSubmitting(false);
                      }
                    }} />
                  </label>
                  {submitting && <div className="text-xs text-content-secondary mt-2 text-center">{t("Uploading...")}</div>}
                </div>
              ) : beforePhoto ? (
                <img src={beforePhoto} className="w-full h-24 object-cover rounded-lg" alt={t("Before")} />
              ) : (
                <div className="text-xs text-content-muted">{t("Pending")}</div>
              )}
            </div>
          </div>

          {/* Step 3 */}
          <div className="relative flex items-center justify-between md:justify-normal md:odd:flex-row-reverse group pb-6">
            <div className={`flex items-center justify-center w-10 h-10 rounded-full border-2 bg-surface-card shrink-0 md:order-1 md:group-odd:-translate-x-1/2 md:group-even:translate-x-1/2 shadow ${activeStep > 3 ? 'border-surface-border-strong text-content-primary' : activeStep === 3 ? 'border-md-black text-content-primary' : 'border-surface-border-strong text-content-muted'}`}>
              <Camera className="w-4 h-4" />
            </div>
            <div className="w-[calc(100%-4rem)] md:w-[calc(50%-2.5rem)] p-4 rounded-2xl border border-surface-border bg-surface-card">
              <h3 className="font-bold text-content-primary text-base mb-2">{t("After Photo")}</h3>
              {activeStep === 3 ? (
                <div>
                  <label className="w-full py-2 bg-surface-card-subtle hover:bg-surface-card-hover border border-surface-border-strong text-content-primary rounded-xl text-xs font-semibold flex items-center justify-center gap-2 cursor-pointer">
                    <Camera className="w-4 h-4" /> {t("Upload After Photo")}
                    <input type="file" accept="image/*" className="hidden" onChange={async (e) => {
                      if (e.target.files && e.target.files[0]) {
                        setSubmitting(true);
                        try {
                          await workOrderApi.uploadAfterPhoto(activeJob.id, e.target.files[0]);
                          setAfterPhoto(URL.createObjectURL(e.target.files[0]));
                          setActiveStep(4);
                        } catch(e) { console.error(e); }
                        setSubmitting(false);
                      }
                    }} />
                  </label>
                  {submitting && <div className="text-xs text-content-secondary mt-2 text-center">{t("Uploading...")}</div>}
                </div>
              ) : afterPhoto ? (
                <img src={afterPhoto} className="w-full h-24 object-cover rounded-lg" alt={t("After")} />
              ) : (
                <div className="text-xs text-content-muted">{t("Pending")}</div>
              )}
            </div>
          </div>

          {/* Step 4 */}
          <div className="relative flex items-center justify-between md:justify-normal md:odd:flex-row-reverse group">
            <div className={`flex items-center justify-center w-10 h-10 rounded-full border-2 bg-surface-card shrink-0 md:order-1 md:group-odd:-translate-x-1/2 md:group-even:translate-x-1/2 shadow ${activeStep > 4 ? 'border-surface-border-strong text-content-primary' : activeStep === 4 ? 'border-md-black text-content-primary' : 'border-surface-border-strong text-content-muted'}`}>
              <CheckCircle2 className="w-4 h-4" />
            </div>
            <div className="w-[calc(100%-4rem)] md:w-[calc(50%-2.5rem)] p-4 rounded-2xl border border-surface-border bg-surface-card">
              <h3 className="font-bold text-content-primary text-base mb-2">{t("Complete Work")}</h3>
              {activeStep === 4 ? (
                <button 
                  onClick={async () => {
                    setSubmitting(true);
                    try {
                      await workOrderApi.updateStatus(activeJob.id, 'COMPLETED');
                      window.location.reload();
                    } catch(e) { console.error(e); }
                    setSubmitting(false);
                  }}
                  disabled={submitting} 
                  className="w-full py-2 bg-md-black hover:bg-neutral-black-88 text-white rounded-xl text-xs font-semibold"
                >
                  {t("Complete Repair")}
                </button>
              ) : (
                <div className="text-xs text-content-muted">{t("Pending")}</div>
              )}
            </div>
          </div>

        </div>

        <button 
          onClick={() => setIsBlockedModalOpen(true)}
          className="w-full py-3 bg-md-red-subtle hover:bg-md-red-subtle border border-status-danger-border text-md-red rounded-xl text-sm font-semibold flex items-center justify-center gap-2 transition-colors"
        >
          <AlertTriangle className="w-4 h-4" /> {t("Report Blocked Work")}
        </button>
      </div>
      
      {/* Queue */}
      {workOrders.length > 1 && (
        <div className="mt-8">
          <h3 className="text-xs font-bold text-content-secondary uppercase tracking-wider mb-3 px-2">{t("Up Next")}</h3>
          <div className="space-y-2">
            {workOrders.slice(1).map((wo: any) => (
              <div key={wo.id} className="p-3 rounded-xl bg-surface-card border border-surface-border flex justify-between items-center opacity-70">
                <div className="truncate pr-4 text-sm font-medium text-content-primary">{wo.title}</div>
                <div className="text-xs text-content-muted flex-shrink-0">{t("WO #")}{wo.id}</div>
              </div>
            ))}
          </div>
        </div>
      )}
      {/* Blocked Work Modal */}
      {isBlockedModalOpen && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-neutral-black-40 backdrop-blur-sm p-4">
          <div className="w-full max-w-md bg-surface-card border border-surface-border rounded-3xl p-6 relative">
            <button onClick={() => setIsBlockedModalOpen(false)} className="absolute top-4 right-4 text-content-secondary hover:text-content-primary">
              <X className="w-5 h-5" />
            </button>
            <h3 className="text-xl font-bold text-content-primary mb-4 flex items-center gap-2">
              <AlertTriangle className="w-5 h-5 text-md-red" /> {t("Report Blocked Work")}
            </h3>
            
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-content-secondary mb-1">{t("Reason")}</label>
                <select 
                  value={blockedReason}
                  onChange={e => setBlockedReason(e.target.value)}
                  className="w-full bg-surface-card border border-surface-border rounded-xl p-3 text-content-primary text-sm outline-none focus:border-md-black"
                >
                  <option>{t("Cannot access location")}</option>
                  <option>{t("Wrong issue description")}</option>
                  <option>{t("Missing equipment/materials")}</option>
                  <option>{t("Safety hazard")}</option>
                  <option>{t("Adverse weather")}</option>
                  <option>{t("Other")}</option>
                </select>
              </div>
              
              <div>
                <label className="block text-xs font-semibold text-content-secondary mb-1">{t("Notes")}</label>
                <textarea 
                  value={blockedNotes}
                  onChange={e => setBlockedNotes(e.target.value)}
                  rows={3} 
                  className="w-full bg-surface-card border border-surface-border rounded-xl p-3 text-content-primary text-sm outline-none focus:border-md-black"
                  placeholder={t("Describe the issue preventing work...")}
                />
              </div>
              
              <button 
                disabled={submitting}
                onClick={async () => {
                  setSubmitting(true);
                  try {
                    await workOrderApi.reportBlocked(activeJob.id, blockedReason, blockedNotes);
                    window.location.reload();
                  } catch (e) {
                    console.error(e);
                  }
                  setSubmitting(false);
                }}
                className="w-full py-3 bg-md-red hover:bg-md-red-hover text-white font-semibold rounded-xl mt-2 flex justify-center items-center gap-2"
              >
                {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : t("Submit Report")}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
