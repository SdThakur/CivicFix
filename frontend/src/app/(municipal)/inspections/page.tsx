'use client';

import React, { useState, useEffect } from 'react';
import { 
  Search,
  Filter,
  CheckCircle,
  Clock,
  AlertTriangle,
  Camera,
  ClipboardCheck,
  ChevronRight,
  X,
  Loader2
} from 'lucide-react';
import { apiClient } from '@/lib/api';
import { useI18n } from '@/lib/i18n';

export default function InspectionsPage() {
  const { t } = useI18n();
  const [inspections, setInspections] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [selectedInspection, setSelectedInspection] = useState<any | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const [isScheduleOpen, setIsScheduleOpen] = useState(false);
  const [scheduleData, setScheduleData] = useState({
    issue_id: '',
    service_request_id: '',
    scheduled_at: '',
    notes: '',
  });

  // Form state for completing inspection
  const [formData, setFormData] = useState({
    confirmed_severity: 'LOW',
    safety_risk: 'LOW',
    lanes_affected: 0,
    estimated_area_sqm: 0,
    road_condition_rating: 5,
    recommended_repair: 'PATCH',
    estimated_repair_hours: 1,
    estimated_material_cost: 0,
    is_emergency: false,
    inspection_notes: ''
  });

  const fetchInspections = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await apiClient.get('/inspections/', {
        params: statusFilter !== 'ALL' ? { status: statusFilter } : {}
      });
      setInspections(res.data || []);
    } catch (err) {
      console.error(err);
      setError(t("Failed to fetch inspections."));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchInspections();
  }, [statusFilter]);

  const handleComplete = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedInspection) return;
    setSubmitting(true);
    try {
      await apiClient.post(`/inspections/${selectedInspection.id}/complete`, formData);
      setSelectedInspection(null);
      fetchInspections();
    } catch (err) {
      console.error(err);
    } finally {
      setSubmitting(false);
    }
  };

  const handleScheduleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await apiClient.post('/inspections/', {
        issue_id: scheduleData.issue_id ? parseInt(scheduleData.issue_id) : undefined,
        service_request_id: scheduleData.service_request_id ? parseInt(scheduleData.service_request_id) : undefined,
        scheduled_at: scheduleData.scheduled_at ? new Date(scheduleData.scheduled_at).toISOString() : new Date().toISOString(),
        inspection_notes: scheduleData.notes,
      });
      setIsScheduleOpen(false);
      setScheduleData({ issue_id: '', service_request_id: '', scheduled_at: '', notes: '' });
      fetchInspections();
    } catch (err) {
      console.error(err);
      alert(t("Failed to schedule inspection. Please ensure issue or service request ID is valid."));
    } finally {
      setSubmitting(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch(status) {
      case 'SCHEDULED': return 'bg-md-gold-subtle text-content-primary border-status-warning-border';
      case 'IN_PROGRESS': return 'bg-md-gold-subtle text-content-primary border-status-warning-border';
      case 'COMPLETED': return 'bg-neutral-black-06 text-content-primary border-surface-border-strong';
      default: return 'bg-surface-card-muted text-content-secondary border-surface-border-strong';
    }
  };

  return (
    <div className="space-y-6 py-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-4xl sm:text-5xl font-extrabold text-content-primary leading-[1.02]">{t("Infrastructure Inspections")}</h1>
          <p className="text-content-secondary text-sm mt-1">{t("Manage physical verification of reported issues")}</p>
        </div>
        <button 
          onClick={() => setIsScheduleOpen(true)}
          className="min-h-touch shrink-0 whitespace-nowrap px-4 py-2 bg-action-primary hover:bg-action-primary-hover text-white rounded-xl font-semibold transition-colors flex items-center gap-2 text-sm shadow-lg"
        >
          <ClipboardCheck className="w-4 h-4" /> {t("Schedule Inspection")}
        </button>
      </div>

      {/* Filters */}
      <div className="flex gap-2 mb-4">
        {['ALL', 'SCHEDULED', 'IN_PROGRESS', 'COMPLETED'].map(status => (
          <button
            key={status}
            onClick={() => setStatusFilter(status)}
            className={`px-4 py-1.5 rounded-full text-xs font-semibold border ${
              statusFilter === status 
                ? 'bg-md-gold text-md-black border-md-black font-bold' 
                : 'bg-surface-card-subtle text-content-secondary border-surface-border-strong hover:bg-surface-card-hover'
            }`}
          >
            {status.replace('_', ' ')}
          </button>
        ))}
      </div>

      {/* Table */}
      <div className="glass-panel border border-surface-border rounded-2xl overflow-hidden">
        {error && (
          <div className="flex flex-wrap items-center justify-between gap-4 p-4 bg-md-red-subtle border-b border-status-danger-border text-md-red text-sm">
            <div className="flex items-center gap-3">
              <AlertTriangle className="w-5 h-5 flex-shrink-0" />
              <span>{error}</span>
            </div>
            <button 
              onClick={fetchInspections} 
              className="px-3 py-1.5 text-xs font-semibold bg-md-red-subtle hover:bg-md-red-subtle rounded-lg transition-colors"
            >
              {t("Try Again")}
            </button>
          </div>
        )}
        {loading ? (
          <div className="p-12 flex justify-center"><Loader2 className="w-6 h-6 animate-spin text-content-primary" /></div>
        ) : inspections.length === 0 ? (
          <div className="p-12 text-center text-content-muted">{t("No inspections found matching criteria.")}</div>
        ) : (
          <>
            <div className="hidden md:block">
              <table className="w-full text-left text-sm">
                <thead className="bg-surface-card text-content-secondary border-b border-surface-border">
                  <tr>
                    <th className="p-4 font-semibold">{t("Inspection No.")}</th>
                    <th className="p-4 font-semibold">{t("Issue Title")}</th>
                    <th className="p-4 font-semibold">{t("Inspector")}</th>
                    <th className="p-4 font-semibold">{t("Status")}</th>
                    <th className="p-4 font-semibold">{t("Scheduled")}</th>
                    <th className="p-4 font-semibold text-right">{t("Actions")}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-surface-border">
                  {inspections.map((ins: any) => (
                    <tr key={ins.id} className="hover:bg-surface-card-hover transition-colors">
                      <td className="p-4 text-content-primary font-medium">{ins.inspection_number}</td>
                      <td className="p-4 text-content-primary">{t("Issue #")}{ins.issue_id}</td>
                      <td className="p-4 text-content-secondary">{ins.inspector_name || t("Unassigned")}</td>
                      <td className="p-4">
                        <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold border uppercase tracking-wider ${getStatusColor(ins.status)}`}>
                          {ins.status}
                        </span>
                      </td>
                      <td className="p-4 text-content-secondary">
                        {ins.scheduled_at ? new Date(ins.scheduled_at).toLocaleDateString() : 'N/A'}
                      </td>
                      <td className="p-4 text-right">
                        <button 
                          onClick={() => {
                            setSelectedInspection(ins);
                            setFormData(prev => ({ ...prev, inspection_notes: ins.notes || '' }));
                          }}
                          className="text-content-primary hover:text-content-primary font-semibold flex items-center justify-end gap-1 w-full"
                        >
                          {t("View")}{' '}<ChevronRight className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Mobile Stacked Cards */}
            <div className="block md:hidden space-y-3 p-4 bg-surface-card">
              {inspections.map((ins: any) => (
                <div key={ins.id} className="p-4 rounded-xl bg-surface-card border border-surface-border space-y-3">
                  <div className="flex justify-between items-start gap-2">
                    <div>
                      <div className="text-xs font-bold text-content-secondary mb-1">{ins.inspection_number}</div>
                      <h3 className="text-base font-semibold text-content-primary">{t("Issue #")}{ins.issue_id}</h3>
                    </div>
                    <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${getStatusColor(ins.status)}`}>
                      {ins.status}
                    </span>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-2 text-xs">
                    <div className="flex flex-col gap-1">
                      <span className="text-content-muted font-medium">{t("Inspector")}</span>
                      <span className="text-content-primary">{ins.inspector_name || t("Unassigned")}</span>
                    </div>
                    <div className="flex flex-col gap-1">
                      <span className="text-content-muted font-medium">{t("Scheduled")}</span>
                      <span className="text-content-primary">
                        {ins.scheduled_at ? new Date(ins.scheduled_at).toLocaleDateString() : 'N/A'}
                      </span>
                    </div>
                  </div>

                  <button 
                    onClick={() => {
                      setSelectedInspection(ins);
                      setFormData(prev => ({ ...prev, inspection_notes: ins.notes || '' }));
                    }}
                    className="w-full mt-2 py-2 text-center text-content-primary hover:text-content-primary text-sm font-semibold border border-surface-border rounded-lg bg-surface-card-subtle"
                  >
                    {t("View Details")}
                  </button>
                </div>
              ))}
            </div>
          </>
        )}
      </div>

      {/* Complete Inspection Detail Modal */}
      {selectedInspection && (
        <div className="fixed inset-0 z-50 flex justify-end bg-neutral-black-40 backdrop-blur-sm">
          <div className="w-full md:max-w-2xl bg-surface-card border-l border-surface-border h-full overflow-y-auto p-6 shadow-2xl animate-in slide-in-from-right">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold text-content-primary">{t("Complete Inspection")}</h2>
              <button onClick={() => setSelectedInspection(null)} className="p-2 text-content-secondary hover:text-content-primary rounded-full hover:bg-surface-card-hover">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-6">
              <div className="flex flex-col sm:flex-row gap-4">
                <div className="flex-1 p-4 rounded-xl bg-md-gold-subtle border border-status-warning-border space-y-2">
                  <div className="text-xs font-bold text-content-primary uppercase tracking-wider flex items-center gap-1">
                    <AlertTriangle className="w-3.5 h-3.5" /> {t("AI Recommendation")}
                  </div>
                  <div className="grid grid-cols-2 gap-2 text-sm">
                    <div className="text-content-secondary">{t("Category:")}{' '}<span className="text-content-primary">{t("Pothole")}</span></div>
                    <div className="text-content-secondary">{t("Severity:")}{' '}<span className="text-content-primary">{t("MEDIUM")}</span></div>
                    <div className="text-content-secondary col-span-2">{t("Priority Score:")}{' '}<span className="text-content-primary">72/100</span></div>
                  </div>
                </div>
              </div>

              <form onSubmit={handleComplete} className="space-y-4">
                <div className="text-xs font-bold text-content-secondary uppercase tracking-wider border-b border-surface-border pb-2">
                  {t("Inspector's Official Finding")}
                </div>
                
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-content-secondary mb-1">{t("Confirmed Severity")}</label>
                    <select 
                      value={formData.confirmed_severity} 
                      onChange={(e) => setFormData({...formData, confirmed_severity: e.target.value})}
                      className="w-full bg-surface-card-subtle border border-surface-border-strong rounded-lg p-2.5 text-content-primary text-sm"
                    >
                      <option value="LOW">{t("LOW")}</option>
                      <option value="MEDIUM">{t("MEDIUM")}</option>
                      <option value="HIGH">{t("HIGH")}</option>
                      <option value="CRITICAL">{t("CRITICAL")}</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-content-secondary mb-1">{t("Safety Risk")}</label>
                    <select 
                      value={formData.safety_risk} 
                      onChange={(e) => setFormData({...formData, safety_risk: e.target.value})}
                      className="w-full bg-surface-card-subtle border border-surface-border-strong rounded-lg p-2.5 text-content-primary text-sm"
                    >
                      <option value="LOW">{t("LOW")}</option>
                      <option value="MODERATE">{t("MODERATE")}</option>
                      <option value="HIGH">{t("HIGH")}</option>
                      <option value="IMMINENT">{t("IMMINENT")}</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-content-secondary mb-1">{t("Lanes Affected")}</label>
                    <input 
                      type="number" min="0" 
                      value={formData.lanes_affected} 
                      onChange={(e) => setFormData({...formData, lanes_affected: parseInt(e.target.value)})}
                      className="w-full bg-surface-card-subtle border border-surface-border-strong rounded-lg p-2.5 text-content-primary text-sm" 
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-content-secondary mb-1">{t("Est Area (sqm)")}</label>
                    <input 
                      type="number" min="0" step="0.1" 
                      value={formData.estimated_area_sqm} 
                      onChange={(e) => setFormData({...formData, estimated_area_sqm: parseFloat(e.target.value)})}
                      className="w-full bg-surface-card-subtle border border-surface-border-strong rounded-lg p-2.5 text-content-primary text-sm" 
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-content-secondary mb-1">{t("Road Condition Rating (1-10)")}</label>
                  <input 
                    type="range" min="1" max="10" 
                    value={formData.road_condition_rating} 
                    onChange={(e) => setFormData({...formData, road_condition_rating: parseInt(e.target.value)})}
                    className="w-full accent-blue-500" 
                  />
                  <div className="text-right text-xs text-content-secondary mt-1">{formData.road_condition_rating}/10</div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-content-secondary mb-1">{t("Recommended Repair")}</label>
                    <select 
                      value={formData.recommended_repair} 
                      onChange={(e) => setFormData({...formData, recommended_repair: e.target.value})}
                      className="w-full bg-surface-card-subtle border border-surface-border-strong rounded-lg p-2.5 text-content-primary text-sm"
                    >
                      <option value="PATCH">{t("COLD PATCH")}</option>
                      <option value="MILL_AND_FILL">{t("MILL AND FILL")}</option>
                      <option value="FULL_DEPTH">{t("FULL DEPTH REPAIR")}</option>
                      <option value="REPLACE">{t("REPLACE")}</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-content-secondary mb-1">{t("Est Hours")}</label>
                    <input 
                      type="number" min="0" 
                      value={formData.estimated_repair_hours} 
                      onChange={(e) => setFormData({...formData, estimated_repair_hours: parseInt(e.target.value)})}
                      className="w-full bg-surface-card-subtle border border-surface-border-strong rounded-lg p-2.5 text-content-primary text-sm" 
                    />
                  </div>
                </div>

                <div className="flex items-center gap-2 mt-4 p-3 rounded-lg bg-md-red-subtle border border-status-danger-border">
                  <input 
                    type="checkbox" id="emergency"
                    checked={formData.is_emergency}
                    onChange={(e) => setFormData({...formData, is_emergency: e.target.checked})}
                    className="w-4 h-4 rounded bg-surface-card-subtle border-surface-border-strong text-md-red focus:ring-md-gold focus:ring-offset-slate-900" 
                  />
                  <label htmlFor="emergency" className="text-sm font-bold text-md-red">{t("Mark as Emergency Hazard")}</label>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-content-secondary mb-1">{t("Inspection Notes")}</label>
                  <textarea 
                    rows={4}
                    value={formData.inspection_notes}
                    onChange={(e) => setFormData({...formData, inspection_notes: e.target.value})}
                    className="w-full bg-surface-card-subtle border border-surface-border-strong rounded-lg p-2.5 text-content-primary text-sm resize-none"
                    placeholder={t("Enter detailed findings...")}
                  />
                </div>

                <div className="pt-4 flex justify-end gap-3 border-t border-surface-border">
                  <button type="button" onClick={() => setSelectedInspection(null)} className="px-4 py-2 text-sm font-semibold text-content-primary hover:text-content-primary">
                    {t("Cancel")}
                  </button>
                  <button type="submit" disabled={submitting} className="px-6 py-2 bg-md-black hover:bg-neutral-black-88 text-white text-sm font-semibold rounded-xl transition-colors flex items-center gap-2">
                    {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <CheckCircle className="w-4 h-4" />}
                    {t("Mark Complete")}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Schedule Inspection Modal */}
      {isScheduleOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-neutral-black-40 backdrop-blur-sm">
          <div className="w-full max-w-lg bg-surface-card border border-surface-border rounded-2xl p-6 shadow-2xl space-y-6 animate-in zoom-in-95">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <ClipboardCheck className="w-5 h-5 text-content-primary" />
                <h2 className="text-xl font-bold text-content-primary">{t("Schedule New Inspection")}</h2>
              </div>
              <button 
                onClick={() => setIsScheduleOpen(false)}
                className="p-1 text-content-secondary hover:text-content-primary rounded-lg hover:bg-surface-card-hover"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleScheduleSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-content-secondary mb-1">{t("Issue ID")}</label>
                  <input
                    type="number"
                    placeholder="e.g. 1"
                    value={scheduleData.issue_id}
                    onChange={(e) => setScheduleData({ ...scheduleData, issue_id: e.target.value })}
                    className="w-full bg-surface-card-subtle border border-surface-border-strong rounded-xl p-3 text-content-primary text-sm focus:ring-2 focus:ring-md-gold outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-content-secondary mb-1">{t("Service Request ID")}</label>
                  <input
                    type="number"
                    placeholder="e.g. 1"
                    value={scheduleData.service_request_id}
                    onChange={(e) => setScheduleData({ ...scheduleData, service_request_id: e.target.value })}
                    className="w-full bg-surface-card-subtle border border-surface-border-strong rounded-xl p-3 text-content-primary text-sm focus:ring-2 focus:ring-md-gold outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-content-secondary mb-1">{t("Scheduled Date & Time")}</label>
                <input
                  type="datetime-local"
                  value={scheduleData.scheduled_at}
                  onChange={(e) => setScheduleData({ ...scheduleData, scheduled_at: e.target.value })}
                  className="w-full bg-surface-card-subtle border border-surface-border-strong rounded-xl p-3 text-content-primary text-sm focus:ring-2 focus:ring-md-gold outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-content-secondary mb-1">{t("Dispatch / Inspector Notes")}</label>
                <textarea
                  rows={3}
                  placeholder={t("Notes for field inspector...")}
                  value={scheduleData.notes}
                  onChange={(e) => setScheduleData({ ...scheduleData, notes: e.target.value })}
                  className="w-full bg-surface-card-subtle border border-surface-border-strong rounded-xl p-3 text-content-primary text-sm resize-none focus:ring-2 focus:ring-md-gold outline-none"
                />
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-surface-border">
                <button
                  type="button"
                  onClick={() => setIsScheduleOpen(false)}
                  className="px-4 py-2 text-sm font-semibold text-content-secondary hover:text-content-primary"
                >
                  {t("Cancel")}
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-6 py-2.5 bg-action-primary hover:bg-action-primary-hover text-white font-semibold text-sm rounded-xl transition-colors flex items-center gap-2"
                >
                  {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <ClipboardCheck className="w-4 h-4" />}
                  {t("Create Schedule")}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
