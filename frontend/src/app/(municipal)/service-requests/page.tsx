'use client';

import React, { useState, useEffect } from 'react';
import {
  AlertCircle,
  Clock,
  CheckCircle2,
  PhoneCall,
  MoreVertical,
  Loader2,
  ChevronDown,
  X,
  UserCheck,
  Zap,
  Eye,
  Calendar,
  Building,
  History,
  RefreshCw,
  Search,
  SlidersHorizontal,
  Activity,
  ShieldAlert,
  Radio,
  FileText
} from 'lucide-react';
import { apiClient } from '@/lib/api';
import { useI18n } from '@/lib/i18n';

export default function ServiceRequestsPage() {
  const { t } = useI18n();
  const [requests, setRequests] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [openMenuId, setOpenMenuId] = useState<string | number | null>(null);
  const [selectedSR, setSelectedSR] = useState<any | null>(null);
  const [assigningId, setAssigningId] = useState<string | number | null>(null);
  const [assignedStaffId, setAssignedStaffId] = useState<string>('');
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');

  const fetchRequests = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await apiClient.get('/service-requests/');
      setRequests(res.data || []);
    } catch (err) {
      console.error(err);
      setError(t("Unable to fetch service requests from municipal dispatch backend."));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRequests();
  }, []);

  // Close 3-dot dropdown when clicking outside
  useEffect(() => {
    const handleOutsideClick = (e: MouseEvent) => {
      if (!(e.target as HTMLElement).closest('.action-menu-container')) {
        setOpenMenuId(null);
      }
    };
    window.addEventListener('click', handleOutsideClick);
    return () => window.removeEventListener('click', handleOutsideClick);
  }, []);

  const updateStatus = async (id: string | number, status: string) => {
    try {
      await apiClient.post(`/service-requests/${id}/status`, { status });
      setOpenMenuId(null);
      fetchRequests();
    } catch (err) {
      console.error(err);
      alert(t("Failed to update service request status."));
    }
  };

  const assignStaff = async (srId: string | number) => {
    if (!assignedStaffId) return;
    try {
      await apiClient.patch(`/service-requests/${srId}`, {
        assigned_to_id: parseInt(assignedStaffId)
      });
      setAssigningId(null);
      setAssignedStaffId('');
      setOpenMenuId(null);
      fetchRequests();
    } catch (err) {
      console.error(err);
      alert(t("Failed to assign staff member."));
    }
  };

  const getSlaBadge = (status: string) => {
    if (status === 'BREACHED') return (
      <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded border border-status-danger-border bg-md-red-subtle text-md-red text-[11px] font-bold animate-pulse">
        <span className="w-1.5 h-1.5 rounded-full bg-md-red"></span>
        {t("BREACHED")}
      </span>
    );
    if (status === 'APPROACHING_BREACH' || status === 'APPROACHING') return (
      <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded border border-status-warning-border bg-md-gold-subtle text-content-primary text-[11px] font-bold">
        <span className="w-1.5 h-1.5 rounded-full bg-md-gold"></span>
        {t("APPROACHING")}
      </span>
    );
    return (
      <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded border border-surface-border-strong bg-neutral-black-06 text-content-primary text-[11px] font-medium">
        <span className="w-1.5 h-1.5 rounded-full bg-md-black"></span>
        {t("HEALTHY")}
      </span>
    );
  };

  const getPriorityBadge = (priority: string) => {
    const p = (priority || 'MEDIUM').toUpperCase();
    if (p === 'URGENT' || p === 'CRITICAL' || p === 'P1') return (
      <span className="px-2 py-0.5 rounded bg-md-red-subtle text-md-red border border-status-danger-border text-xs font-bold">{t("P1 CRITICAL")}</span>
    );
    if (p === 'HIGH' || p === 'P2') return (
      <span className="px-2 py-0.5 rounded bg-md-gold-subtle text-content-primary border border-status-warning-border text-xs font-semibold">{t("P2 HIGH")}</span>
    );
    if (p === 'MEDIUM' || p === 'P3') return (
      <span className="px-2 py-0.5 rounded bg-md-gold-subtle text-content-primary border border-status-warning-border text-xs">{t("P3 MEDIUM")}</span>
    );
    return (
      <span className="px-2 py-0.5 rounded bg-surface-card-subtle text-content-secondary border border-surface-border-strong text-xs">{t("P4 LOW")}</span>
    );
  };

  const breachedCount = requests.filter(r => r.sla_status === 'BREACHED').length;
  const healthyCount = requests.filter(r => r.sla_status === 'SLA_HEALTHY' || !r.sla_status).length;
  const approachingCount = requests.filter(r => r.sla_status === 'APPROACHING_BREACH' || r.sla_status === 'APPROACHING').length;
  const activeCount = requests.filter(r => r.status === 'IN_PROGRESS' || r.status === 'ASSIGNED' || r.status === 'UNDER_INSPECTION').length;

  const filteredRequests = requests.filter(req => {
    const matchesSearch = 
      (req.sr_number || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
      (req.issue_id ? `issue #${req.issue_id}` : '').toLowerCase().includes(searchQuery.toLowerCase()) ||
      (req.assigned_to_id ? `user #${req.assigned_to_id}` : '').toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter === 'ALL' || req.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  return (
    <div className="space-y-6 py-4">
      {/* SLA Alert Banner */}
      {breachedCount > 0 && (
        <div className="p-4 rounded-xl bg-md-red-subtle border border-status-danger-border flex items-center justify-between text-md-red animate-in fade-in">
          <div className="flex items-center gap-3">
            <ShieldAlert className="w-5 h-5 text-md-red flex-shrink-0 animate-pulse" />
            <span className="font-semibold text-sm">
              {t("Critical SLA Alert:")}{' '}<strong className="text-md-red">{breachedCount}</strong>{' '}
              {breachedCount > 1 ? t("service requests have breached target turnaround timelines.") : t("service request has breached target turnaround timelines.")}
            </span>
          </div>
          <button 
            onClick={() => setStatusFilter('ALL')}
            className="px-3 py-1 bg-md-red-subtle hover:bg-md-red-subtle text-md-red text-xs font-bold rounded-lg transition-colors border border-status-danger-border"
          >
            {t("Review SLA Breaches")}
          </button>
        </div>
      )}

      {/* Header & Control Bar */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-md-gold-subtle text-content-primary text-xs font-bold uppercase tracking-wider mb-2 border border-status-warning-border">
            <Radio className="w-3.5 h-3.5 text-content-primary animate-pulse" /> {t("Municipal Dispatch Telemetry")}
          </div>
          <h1 className="text-4xl font-extrabold text-content-primary flex items-center gap-3 font-display">
            {t("311 Service Request Center")}
          </h1>
          <p className="text-content-secondary text-sm mt-1">{t("Real-time municipal dispatching, response queue monitoring, and SLA health enforcement")}</p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={fetchRequests}
            disabled={loading}
            className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-surface-card border border-surface-border text-content-primary hover:text-content-primary hover:border-status-warning-border transition-all text-xs font-medium disabled:opacity-50"
          >
            <RefreshCw className={`w-3.5 h-3.5 text-content-primary ${loading ? 'animate-spin' : ''}`} />
            <span>{t("SYNC DATA")}</span>
          </button>
        </div>
      </div>

      {/* Stitch KPI Telemetry Section */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {/* KPI 1 */}
        <div className="glass-card rounded-2xl p-4 flex flex-col justify-between h-28 relative overflow-hidden group border border-surface-border hover:border-status-warning-border transition-all">
          <div className="flex justify-between items-start">
            <span className="text-xs font-medium text-content-secondary">{t("Total Logged Requests")}</span>
            <FileText className="w-4 h-4 text-content-primary" />
          </div>
          <div className="flex items-end justify-between">
            <span className="text-3xl font-extrabold text-content-primary">{loading ? '...' : requests.length}</span>
            <span className="text-[11px] text-content-primary bg-md-gold-subtle px-2 py-0.5 rounded border border-status-warning-border">{t("Telemetry Active")}</span>
          </div>
        </div>

        {/* KPI 2 */}
        <div className="glass-card rounded-2xl p-4 flex flex-col justify-between h-28 relative overflow-hidden group border border-status-danger-border">
          <div className="flex justify-between items-start">
            <span className="text-xs font-medium text-content-secondary">{t("SLA Breaches")}</span>
            <AlertCircle className="w-4 h-4 text-md-red" />
          </div>
          <div className="flex items-end justify-between">
            <span className="text-3xl font-extrabold text-md-red">
              {loading ? '...' : breachedCount}
            </span>
            <span className="text-[11px] text-md-red bg-md-red-subtle px-2 py-0.5 rounded border border-status-danger-border uppercase tracking-wider font-bold">
              {breachedCount > 0 ? 'CRITICAL' : 'NOMINAL'}
            </span>
          </div>
        </div>

        {/* KPI 3 */}
        <div className="glass-card rounded-2xl p-4 flex flex-col justify-between h-28 relative overflow-hidden group border border-status-warning-border">
          <div className="flex justify-between items-start">
            <span className="text-xs font-medium text-content-secondary">{t("Approaching SLA Deadline")}</span>
            <Clock className="w-4 h-4 text-content-primary" />
          </div>
          <div className="flex items-end justify-between">
            <span className="text-3xl font-extrabold text-content-primary">
              {loading ? '...' : approachingCount}
            </span>
            <span className="text-[11px] text-content-primary bg-md-gold-subtle px-2 py-0.5 rounded border border-status-warning-border">
              {t("Action Priority")}
            </span>
          </div>
        </div>

        {/* KPI 4 */}
        <div className="glass-card rounded-2xl p-4 flex flex-col justify-between h-28 relative overflow-hidden group border border-surface-border-strong">
          <div className="flex justify-between items-start">
            <span className="text-xs font-medium text-content-secondary">{t("Nominal SLA Healthy")}</span>
            <CheckCircle2 className="w-4 h-4 text-content-primary" />
          </div>
          <div className="flex items-end justify-between">
            <span className="text-3xl font-extrabold text-content-primary">
              {loading ? '...' : healthyCount}
            </span>
            <span className="text-[11px] text-content-primary bg-neutral-black-06 px-2 py-0.5 rounded border border-surface-border-strong">
              {t("On Schedule")}
            </span>
          </div>
        </div>
      </div>

      {/* Search & Filter Toolbar */}
      <div className="glass-panel p-4 rounded-2xl border border-surface-border flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-content-secondary" />
          <input
            type="text"
            placeholder={t("Search SR Number, Issue ID, Staff...")}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-surface-card border border-surface-border rounded-xl text-xs text-content-primary pl-10 pr-4 py-2 focus:ring-1 focus:ring-md-gold outline-none placeholder:text-content-muted"
          />
        </div>

        <div className="flex items-center gap-3 w-full sm:w-auto justify-between sm:justify-end">
          <div className="flex items-center gap-2">
            <SlidersHorizontal className="w-3.5 h-3.5 text-content-primary" />
            <span className="text-xs text-content-secondary uppercase">{t("Filter Status:")}</span>
          </div>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="bg-surface-card border border-surface-border text-xs text-content-primary rounded-xl px-3 py-2 outline-none focus:ring-1 focus:ring-md-gold"
          >
            <option value="ALL">{t("ALL STATUSES")}</option>
            <option value="SUBMITTED">{t("SUBMITTED")}</option>
            <option value="ACKNOWLEDGED">{t("ACKNOWLEDGED")}</option>
            <option value="UNDER_INSPECTION">{t("UNDER INSPECTION")}</option>
            <option value="ASSIGNED">{t("ASSIGNED")}</option>
            <option value="IN_PROGRESS">{t("IN PROGRESS")}</option>
            <option value="RESOLVED">{t("RESOLVED")}</option>
            <option value="CLOSED">{t("CLOSED")}</option>
            <option value="REJECTED">{t("REJECTED")}</option>
          </select>
        </div>
      </div>

      {/* Main SLA Health Telemetry Table Container */}
      <div className="glass-panel border border-surface-border rounded-2xl overflow-visible relative shadow-card">
        <div className="p-4 border-b border-surface-border flex justify-between items-center bg-surface-card">
          <div className="flex items-center gap-2">
            <Activity className="w-4 h-4 text-content-primary animate-pulse" />
            <h3 className="text-base text-content-primary font-bold uppercase tracking-wider">
              {t("SLA Health Telemetry Log")}
            </h3>
          </div>
          <span className="text-xs text-content-secondary">
            {t("Showing")}{' '}<strong className="text-content-primary">{filteredRequests.length}</strong> {t("entries")}
          </span>
        </div>

        {error && (
          <div className="flex items-center justify-between p-4 bg-md-red-subtle border-b border-status-danger-border text-md-red text-sm">
            <div className="flex items-center gap-3">
              <AlertCircle className="w-5 h-5 text-md-red flex-shrink-0" />
              <span>{error}</span>
            </div>
            <button
              onClick={fetchRequests}
              className="px-3 py-1.5 text-xs font-bold bg-md-red-subtle hover:bg-md-red-subtle rounded-lg transition-colors border border-status-danger-border"
            >
              {t("Retry Connection")}
            </button>
          </div>
        )}

        {loading ? (
          <div className="p-16 flex flex-col items-center justify-center gap-3">
            <Loader2 className="w-8 h-8 animate-spin text-content-primary" />
            <span className="text-xs text-content-secondary uppercase tracking-wider">{t("Retrieving Dispatch Stream...")}</span>
          </div>
        ) : (
          <>
            {/* Desktop Table */}
            <div className="hidden md:block overflow-x-auto min-h-[350px]">
              <table className="w-full text-left text-xs whitespace-nowrap">
                <thead className="bg-surface-card text-content-secondary border-b border-surface-border text-[11px] uppercase tracking-wider">
                  <tr>
                    <th className="p-4 font-bold">{t("SR Tracking ID")}</th>
                    <th className="p-4 font-bold">{t("Current Status")}</th>
                    <th className="p-4 font-bold">{t("SLA Health")}</th>
                    <th className="p-4 font-bold">{t("Priority")}</th>
                    <th className="p-4 font-bold">{t("Logged Date")}</th>
                    <th className="p-4 font-bold">{t("Assigned Dispatch")}</th>
                    <th className="p-4 font-bold text-right">{t("Actions")}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-surface-border font-mono">
                  {filteredRequests.map((req: any) => (
                    <tr 
                      key={req.id} 
                      className={`hover:bg-surface-card-hover transition-colors group ${
                        req.sla_status === 'BREACHED' ? 'bg-md-red-subtle' : ''
                      }`}
                    >
                      <td className="p-4">
                        <button 
                          onClick={() => setSelectedSR(req)}
                          className="font-bold text-content-primary hover:text-content-primary hover:underline flex items-center gap-1.5 group-hover:translate-x-0.5 transition-transform"
                        >
                          <span>{req.sr_number}</span>
                          <Eye className="w-3.5 h-3.5 opacity-0 group-hover:opacity-100 transition-opacity" />
                        </button>
                        <div className="text-[10px] text-content-muted mt-0.5">{t("Issue #")}{req.issue_id}</div>
                      </td>
                      <td className="p-4">
                        <select
                          value={req.status}
                          onChange={(e) => updateStatus(req.id, e.target.value)}
                          className="bg-surface-card border border-surface-border-strong text-xs font-bold rounded-lg px-2.5 py-1.5 text-content-primary focus:ring-1 focus:ring-md-gold outline-none"
                        >
                          <option value="SUBMITTED">{t("SUBMITTED")}</option>
                          <option value="ACKNOWLEDGED">{t("ACKNOWLEDGED")}</option>
                          <option value="UNDER_INSPECTION">{t("UNDER INSPECTION")}</option>
                          <option value="VERIFIED">{t("VERIFIED")}</option>
                          <option value="ASSIGNED">{t("ASSIGNED")}</option>
                          <option value="IN_PROGRESS">{t("IN PROGRESS")}</option>
                          <option value="RESOLVED">{t("RESOLVED")}</option>
                          <option value="CLOSED">{t("CLOSED")}</option>
                          <option value="REJECTED">{t("REJECTED")}</option>
                        </select>
                      </td>
                      <td className="p-4">
                        {getSlaBadge(req.sla_status)}
                      </td>
                      <td className="p-4">
                        {getPriorityBadge(req.priority_override)}
                      </td>
                      <td className="p-4 text-content-secondary">
                        {new Date(req.created_at).toLocaleDateString()}
                      </td>
                      <td className="p-4 text-content-primary">
                        {assigningId === req.id ? (
                          <div className="flex items-center gap-2">
                            <input
                              type="number"
                              placeholder={t("Staff ID")}
                              value={assignedStaffId}
                              onChange={(e) => setAssignedStaffId(e.target.value)}
                              className="w-20 bg-surface-card border border-status-warning-border rounded px-2 py-1 text-xs text-content-primary outline-none"
                            />
                            <button
                              onClick={() => assignStaff(req.id)}
                              className="px-2 py-1 bg-action-primary hover:bg-action-primary-hover text-md-black font-bold rounded text-xs transition-colors"
                            >
                              {t("Save")}
                            </button>
                            <button
                              onClick={() => setAssigningId(null)}
                              aria-label={t("Cancel")}
                              className="text-content-secondary hover:text-content-primary p-1 rounded-md"
                            >
                              <X className="w-3.5 h-3.5" aria-hidden="true" />
                            </button>
                          </div>
                        ) : (
                          <span className="inline-flex items-center gap-1.5 text-content-primary">
                            <UserCheck className="w-3.5 h-3.5 text-content-primary" />
                            {req.assigned_to_id ? `User #${req.assigned_to_id}` : <span className="text-content-muted italic">{t("Unassigned")}</span>}
                          </span>
                        )}
                      </td>
                      <td className="p-4 text-right relative action-menu-container">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            setOpenMenuId(openMenuId === req.id ? null : req.id);
                          }}
                          className="text-content-secondary hover:text-content-primary p-2 rounded-lg hover:bg-surface-card-hover transition-colors"
                        >
                          <MoreVertical className="w-4 h-4" />
                        </button>

                        {/* Dropdown Menu */}
                        {openMenuId === req.id && (
                          <div className="absolute right-4 top-12 z-50 w-56 bg-surface-card border border-status-warning-border rounded-xl shadow-card py-1.5 text-left animate-in fade-in slide-in-from-top-2">
                            <button
                              onClick={() => {
                                setSelectedSR(req);
                                setOpenMenuId(null);
                              }}
                              className="w-full px-4 py-2.5 text-xs text-content-primary hover:bg-md-gold-subtle hover:text-content-primary flex items-center gap-2 transition-colors"
                            >
                              <Eye className="w-4 h-4 text-content-primary" /> {t("Inspect Detailed Drawer")}
                            </button>
                            <button
                              onClick={() => {
                                setAssigningId(req.id);
                                setOpenMenuId(null);
                              }}
                              className="w-full px-4 py-2.5 text-xs text-content-primary hover:bg-md-gold-subtle hover:text-content-primary flex items-center gap-2 transition-colors"
                            >
                              <UserCheck className="w-4 h-4 text-content-primary" /> {t("Assign Dispatch Staff")}
                            </button>
                            <button
                              onClick={() => updateStatus(req.id, 'IN_PROGRESS')}
                              className="w-full px-4 py-2.5 text-xs text-content-primary hover:bg-md-gold-subtle hover:text-content-primary flex items-center gap-2 transition-colors"
                            >
                              <Zap className="w-4 h-4 text-content-primary" /> {t("Dispatch Crew (In Progress)")}
                            </button>
                            <button
                              onClick={() => updateStatus(req.id, 'RESOLVED')}
                              className="w-full px-4 py-2.5 text-xs text-content-primary hover:bg-neutral-black-06 flex items-center gap-2 border-t border-surface-border transition-colors mt-1 pt-2"
                            >
                              <CheckCircle2 className="w-4 h-4" /> {t("Mark Fully Resolved")}
                            </button>
                          </div>
                        )}
                      </td>
                    </tr>
                  ))}
                  {filteredRequests.length === 0 && (
                    <tr>
                      <td colSpan={7} className="p-12 text-center text-content-muted text-xs">
                        {t("No 311 service requests matched your search filters.")}
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            {/* Mobile Stacked Cards */}
            <div className="block md:hidden space-y-3 p-4 bg-surface-card">
              {filteredRequests.map((req: any) => (
                <div key={req.id} className="p-4 rounded-xl bg-surface-card border border-surface-border space-y-3 relative action-menu-container">
                  <div className="flex justify-between items-start gap-2 pr-6">
                    <div>
                      <div className="text-xs font-bold text-content-primary mb-1">{req.sr_number}</div>
                      <h3 className="text-base font-semibold text-content-primary leading-tight">{t("Linked Issue #")}{req.issue_id}</h3>
                    </div>
                    <button 
                      onClick={(e) => {
                        e.stopPropagation();
                        setOpenMenuId(openMenuId === req.id ? null : req.id);
                      }}
                      className="absolute top-4 right-4 text-content-secondary p-1 hover:text-content-primary rounded"
                    >
                      <MoreVertical className="w-4 h-4" />
                    </button>

                    {/* Mobile Menu */}
                    {openMenuId === req.id && (
                      <div className="absolute right-4 top-12 z-50 w-48 bg-surface-card border border-status-warning-border rounded-xl shadow-2xl py-1 text-left">
                        <button
                          onClick={() => {
                            setSelectedSR(req);
                            setOpenMenuId(null);
                          }}
                          className="w-full px-3 py-2 text-xs text-content-primary hover:bg-surface-card-hover flex items-center gap-2"
                        >
                          <Eye className="w-4 h-4 text-content-primary" /> {t("View Details")}
                        </button>
                        <button
                          onClick={() => updateStatus(req.id, 'RESOLVED')}
                          className="w-full px-3 py-2 text-xs text-content-primary hover:bg-surface-card-hover flex items-center gap-2 border-t border-surface-border"
                        >
                          <CheckCircle2 className="w-4 h-4" /> {t("Mark Resolved")}
                        </button>
                      </div>
                    )}
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-xs">
                    <div className="flex flex-col gap-1">
                      <span className="text-content-muted font-medium">{t("Status")}</span>
                      <select
                        value={req.status}
                        onChange={(e) => updateStatus(req.id, e.target.value)}
                        className="bg-surface-card-subtle border border-surface-border-strong font-bold rounded px-2 py-1 text-content-primary outline-none"
                      >
                        <option value="SUBMITTED">{t("SUBMITTED")}</option>
                        <option value="IN_PROGRESS">{t("IN PROGRESS")}</option>
                        <option value="RESOLVED">{t("RESOLVED")}</option>
                        <option value="CLOSED">{t("CLOSED")}</option>
                      </select>
                    </div>
                    <div className="flex flex-col gap-1">
                      <span className="text-content-muted font-medium">{t("Assigned To")}</span>
                      <span className="text-content-primary truncate">{t("User #")}{req.assigned_to_id || t("Unassigned")}</span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-3 border-t border-surface-border mt-1">
                    {getSlaBadge(req.sla_status)}
                    <button
                      onClick={() => setSelectedSR(req)}
                      className="text-xs text-content-primary font-bold hover:underline"
                    >
                      {t("Inspect Drawer →")}
                    </button>
                  </div>
                </div>
              ))}
              {filteredRequests.length === 0 && (
                <div className="text-center p-8 text-xs text-content-muted">{t("No requests found.")}</div>
              )}
            </div>
          </>
        )}
      </div>

      {/* Stitch-Inspired Slide-Over Incident Detail Drawer */}
      {selectedSR && (
        <div className="fixed inset-0 z-50 flex justify-end bg-neutral-black-40 backdrop-blur-sm transition-opacity">
          <div className="w-full md:max-w-2xl bg-surface-card border-l border-surface-border h-full overflow-y-auto p-6 shadow-[-20px_0_40px_rgba(0,0,0,0.8)] animate-in slide-in-from-right space-y-6 flex flex-col justify-between">
            <div className="space-y-6">
              {/* Drawer Top Header */}
              <div className="flex items-start justify-between border-b border-surface-border pb-4">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <span className="px-2 py-0.5 rounded bg-md-gold-subtle text-content-primary border border-status-warning-border text-[10px] font-bold uppercase tracking-wider">
                      {t("311 Service Ticket")}
                    </span>
                    {getSlaBadge(selectedSR.sla_status)}
                  </div>
                  <h2 className="text-4xl font-extrabold text-content-primary font-display mt-1">{selectedSR.sr_number}</h2>
                </div>
                <button 
                  onClick={() => setSelectedSR(null)}
                  className="p-2 text-content-secondary hover:text-content-primary rounded-full hover:bg-surface-card-hover border border-transparent hover:border-surface-border transition-all"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Grid Context Cards */}
              <div className="grid grid-cols-2 gap-4 text-xs">
                <div className="glass-card p-4 rounded-xl border border-surface-border">
                  <div className="text-content-secondary font-semibold mb-1 flex items-center gap-1.5 uppercase">
                    <Building className="w-3.5 h-3.5 text-content-primary" /> {t("Linked Issue ID")}
                  </div>
                  <div className="font-bold text-content-primary text-sm">{t("Issue #")}{selectedSR.issue_id}</div>
                </div>

                <div className="glass-card p-4 rounded-xl border border-surface-border">
                  <div className="text-content-secondary font-semibold mb-1 flex items-center gap-1.5 uppercase">
                    <UserCheck className="w-3.5 h-3.5 text-content-primary" /> {t("Assigned Dispatcher")}
                  </div>
                  <div className="font-bold text-content-primary text-sm">
                    {selectedSR.assigned_to_id ? `User #${selectedSR.assigned_to_id}` : t("Unassigned")}
                  </div>
                </div>
              </div>

              {/* Key SLA Deadlines */}
              <div className="space-y-3">
                <h3 className="text-xs font-bold text-content-secondary uppercase tracking-wider flex items-center gap-2">
                  <Calendar className="w-4 h-4 text-content-primary" /> {t("Key SLA Deadlines & Response Targets")}
                </h3>
                <div className="p-4 rounded-2xl bg-surface-card border border-surface-border space-y-3 text-xs">
                  <div className="flex justify-between items-center">
                    <span className="text-content-secondary">{t("Initial Response Due:")}</span>
                    <span className="text-content-primary font-bold">
                      {selectedSR.sla_response_due_at ? new Date(selectedSR.sla_response_due_at).toLocaleString() : t("Not Set")}
                    </span>
                  </div>
                  <div className="w-full bg-surface-card-subtle h-1.5 rounded-full overflow-hidden">
                    <div className="bg-md-gold h-full w-[65%]"></div>
                  </div>
                  <div className="flex justify-between items-center pt-1">
                    <span className="text-content-secondary">{t("Full Resolution Due:")}</span>
                    <span className="text-content-primary font-bold">
                      {selectedSR.sla_resolution_due_at ? new Date(selectedSR.sla_resolution_due_at).toLocaleString() : t("Not Set")}
                    </span>
                  </div>
                </div>
              </div>

              {/* Live Action Log Timeline */}
              <div className="space-y-3">
                <h3 className="text-xs font-bold text-content-secondary uppercase tracking-wider flex items-center justify-between border-b border-surface-border pb-2">
                  <span className="flex items-center gap-2"><History className="w-4 h-4 text-content-primary" /> {t("Status Transition Action Log")}</span>
                  <span className="text-content-primary text-[10px]">{t("LIVE SYNC")}</span>
                </h3>
                <div className="space-y-3">
                  {selectedSR.status_history && selectedSR.status_history.length > 0 ? (
                    selectedSR.status_history.map((hist: any, index: number) => (
                      <div key={hist.id || index} className="p-3.5 rounded-xl bg-surface-card border border-surface-border text-xs space-y-1">
                        <div className="flex justify-between text-content-secondary">
                          <span className="font-bold text-content-primary uppercase">{hist.to_status}</span>
                          <span className="text-[11px]">{new Date(hist.created_at).toLocaleString()}</span>
                        </div>
                        {hist.notes && <p className="text-content-primary italic pt-1">{hist.notes}</p>}
                      </div>
                    ))
                  ) : (
                    <div className="p-4 rounded-xl bg-surface-card border border-surface-border text-xs text-content-muted text-center">
                      {t("Initial status registered:")}{' '}<strong className="text-content-primary">{selectedSR.status}</strong>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Bottom Drawer Actions */}
            <div className="pt-4 border-t border-surface-border flex items-center justify-between gap-3">
              <button
                onClick={() => updateStatus(selectedSR.id, 'RESOLVED')}
                className="flex-1 py-2.5 px-4 bg-neutral-black-06 hover:bg-neutral-black-06 text-content-primary text-xs font-bold rounded-xl border border-surface-border-strong transition-all flex items-center justify-center gap-2"
              >
                <CheckCircle2 className="w-4 h-4" /> {t("Mark Fully Resolved")}
              </button>
              <button
                onClick={() => setSelectedSR(null)}
                className="py-2.5 px-5 bg-surface-card-subtle hover:bg-surface-card-hover text-content-primary text-xs font-bold rounded-xl border border-surface-border-strong transition-colors"
              >
                {t("Close Drawer")}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

