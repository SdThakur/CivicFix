'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { 
  BarChart3, 
  TrendingUp, 
  AlertTriangle, 
  Building2, 
  Clock, 
  CheckCircle2, 
  Flame,
  PieChart as PieIcon,
  Sparkles,
  MapPin,
  RefreshCw,
  Loader2,
  AlertCircle,
  Radio,
  ShieldCheck,
  Activity,
  ArrowUpRight,
  X
} from 'lucide-react';
import { 
  ResponsiveContainer, 
  PieChart, 
  Pie, 
  Cell, 
  XAxis, 
  YAxis, 
  Tooltip, 
  BarChart, 
  Bar 
} from 'recharts';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { analyticsApi, reportApi, issueApi, serviceRequestApi } from '@/lib/api';
import { useI18n } from '@/lib/i18n';

// Categorical series drawn only from the brand hues and their tints/shades (DESIGN.md §1).
const COLORS = ['var(--chart-ink)', '#ffc72c', 'var(--bay-500)', '#b61825', '#767475', 'var(--bay-300)'];

const TOOLTIP_STYLE: React.CSSProperties = {
  backgroundColor: 'var(--surface-card)',
  border: '1px solid var(--surface-border-strong)',
  borderRadius: '12px',
  color: 'var(--text-primary)',
  fontSize: '12px',
  boxShadow: 'var(--shadow-card)',
};
const TOOLTIP_ITEM_STYLE: React.CSSProperties = { color: 'var(--text-primary)' };
const AXIS_COLOR = 'var(--text-muted)';

export default function AdminAnalyticsPage() {
  const { t } = useI18n();
  const router = useRouter();
  const [stats, setStats] = useState<any>(null);
  const [resolutionTimes, setResolutionTimes] = useState<any[]>([]);
  const [reports, setReports] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [triagingId, setTriagingId] = useState<number | null>(null);
  const [triageError, setTriageError] = useState<string | null>(null);

  const triageReport = useCallback(async (report: any) => {
    setTriagingId(report.id);
    setTriageError(null);
    try {
      // Step 1: Create an Issue from the report
      const issue = await issueApi.create({
        title: report.title,
        description: report.description || `Triaged from report ${report.tracking_number || report.id}`,
        category: report.category || 'OTHER',
        latitude: report.latitude,
        longitude: report.longitude,
        address: report.address || '',
        neighborhood: report.neighborhood || '',
        priority: report.priority || 'MEDIUM',
      }, report.id);

      // Step 2: Create a ServiceRequest linked to the issue
      await serviceRequestApi.createFromIssue(issue.id);

      // Step 3: Navigate to the SR center
      router.push('/service-requests');
    } catch (err: any) {
      const msg = err?.response?.data?.detail || 'Triage failed. Please try again.';
      setTriageError(msg);
    } finally {
      setTriagingId(null);
    }
  }, [router]);

  const fetchAnalytics = async () => {
    setLoading(true);
    setError(null);
    try {
      const [dashboardData, resData, reportsData] = await Promise.all([
        analyticsApi.getDashboard(),
        analyticsApi.getResolutionTimes().catch(() => []),
        reportApi.list().catch(() => []),
      ]);
      setStats(dashboardData);
      setResolutionTimes(Array.isArray(resData) ? resData : []);
      setReports(Array.isArray(reportsData) ? reportsData : []);
    } catch (err: any) {
      setError(t("Unable to load analytics telemetry. Ensure the backend server is online."));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAnalytics();
  }, []);

  const categoryChartData = (stats?.category_breakdown || []).map((c: any, idx: number) => ({
    name: t(c.category || 'Other'),
    value: c.count || 0,
    color: COLORS[idx % COLORS.length],
  }));

  const resolutionChartData = (resolutionTimes || []).map((r: any) => ({
    category: r.category || 'General',
    hours: parseFloat((r.avg_resolution_hours || 0).toFixed(1)),
    resolved: r.total_resolved || 0,
  }));

  return (
    <div className="space-y-8 py-4">
      {/* Top Bar Header */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-md-gold-subtle text-content-primary text-xs font-bold uppercase tracking-wider mb-2 border border-status-warning-border">
            <Radio className="w-3.5 h-3.5 text-content-primary animate-pulse" /> {t("Municipal Infrastructure Analytics & Machine Intelligence")}
          </div>
          <h1 className="text-4xl font-extrabold text-content-primary font-display">{t("City Command Center")}</h1>
          <p className="text-content-secondary text-sm mt-1">{t("Live aggregated reporting telemetry, category distribution, and department SLAs")}</p>
        </div>

        <div className="flex items-center gap-3">
          <div className="hidden sm:flex px-3 py-1.5 rounded-xl bg-neutral-black-06 border border-surface-border-strong items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-md-black animate-pulse"></div>
            <span className="text-xs font-bold text-content-primary uppercase">{t("Telemetry: Active")}</span>
          </div>
          <button
            onClick={fetchAnalytics}
            disabled={loading}
            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-surface-card border border-surface-border text-content-primary hover:text-content-primary hover:border-status-warning-border transition-all disabled:opacity-50 text-xs font-medium"
          >
            <RefreshCw className={`w-3.5 h-3.5 text-content-primary ${loading ? 'animate-spin' : ''}`} />
            <span>{t("SYNC METRICS")}</span>
          </button>
        </div>
      </div>

      {/* Error Banner */}
      {error && (
        <div className="flex items-center justify-between p-4 rounded-2xl bg-md-red-subtle border border-status-danger-border text-md-red text-sm">
          <div className="flex items-center gap-3">
            <AlertCircle className="w-5 h-5 text-md-red flex-shrink-0" />
            <span>{error}</span>
          </div>
          <button 
            onClick={fetchAnalytics} 
            className="px-3 py-1.5 text-xs font-bold bg-md-red-subtle hover:bg-md-red-subtle rounded-lg transition-colors border border-status-danger-border"
          >
            {t("Retry Connection")}
          </button>
        </div>
      )}

      {/* Top Telemetry KPI Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {/* KPI 1 */}
        <div className="glass-card p-5 rounded-2xl border border-surface-border hover:border-status-warning-border transition-all group">
          <div className="flex justify-between items-start mb-2">
            <span className="text-content-secondary text-xs font-medium uppercase tracking-wider">{t("Total Reports")}</span>
            <Activity className="w-4 h-4 text-content-primary" />
          </div>
          <div className="text-3xl font-extrabold text-content-primary">
            {loading ? '...' : stats?.total_reports ?? 0}
          </div>
          <div className="text-[11px] text-content-primary mt-2 flex items-center gap-1">
            <TrendingUp className="w-3 h-3" /> {t("All logged incidents stream")}
          </div>
        </div>

        {/* KPI 2 */}
        <div className="glass-card p-5 rounded-2xl border border-status-warning-border hover:border-status-warning-border transition-all group">
          <div className="flex justify-between items-start mb-2">
            <span className="text-content-secondary text-xs font-medium uppercase tracking-wider">{t("Active Remediation")}</span>
            <AlertTriangle className="w-4 h-4 text-content-primary" />
          </div>
          <div className="text-3xl font-extrabold text-content-primary">
            {loading ? '...' : stats?.active_issues ?? 0}
          </div>
          <div className="text-[11px] text-content-primary mt-2">{t("Under active field remediation")}</div>
        </div>

        {/* KPI 3 */}
        <div className="glass-card p-5 rounded-2xl border border-status-danger-border hover:border-status-danger-border transition-all group">
          <div className="flex justify-between items-start mb-2">
            <span className="text-content-secondary text-xs font-medium uppercase tracking-wider">{t("Pending Work Orders")}</span>
            <Clock className="w-4 h-4 text-md-red" />
          </div>
          <div className="text-3xl font-extrabold text-md-red">
            {loading ? '...' : stats?.pending_work_orders ?? 0}
          </div>
          <div className="text-[11px] text-md-red mt-2">{t("Field crew dispatch queue")}</div>
        </div>

        {/* KPI 4 */}
        <div className="glass-card p-5 rounded-2xl border border-surface-border-strong hover:border-surface-border-strong transition-all group">
          <div className="flex justify-between items-start mb-2">
            <span className="text-content-secondary text-xs font-medium uppercase tracking-wider">{t("Avg Resolution SLA")}</span>
            <CheckCircle2 className="w-4 h-4 text-content-primary" />
          </div>
          <div className="text-3xl font-extrabold text-content-primary">
            {loading ? '...' : `${stats?.avg_resolution_time_days ?? 2.4}d`}
          </div>
          <div className="text-[11px] text-content-primary mt-2">{t("Mean turnaround timeframe")}</div>
        </div>
      </div>

      {/* Stitch Analytics Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Category Breakdown Pie Chart */}
        <div className="glass-panel p-6 rounded-3xl border border-surface-border space-y-4 shadow-card">
          <div className="flex items-center justify-between border-b border-surface-border pb-3">
            <h3 className="text-lg font-bold text-content-primary uppercase tracking-wider flex items-center gap-2">
              <PieIcon className="w-4 h-4 text-content-primary" /> {t("Infrastructure Category Telemetry")}
            </h3>
            <span className="text-xs text-content-secondary">{categoryChartData.length} {t("Categories")}</span>
          </div>

          {loading ? (
            <div className="h-64 flex flex-col items-center justify-center gap-2 text-content-muted text-xs">
              <Loader2 className="w-6 h-6 animate-spin text-content-primary" />
              <span>{t("Rendering Distribution...")}</span>
            </div>
          ) : categoryChartData.length === 0 ? (
            <div className="h-64 flex items-center justify-center text-content-muted text-xs">
              {t("No category telemetry available.")}
            </div>
          ) : (
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={categoryChartData}
                    cx="50%"
                    cy="50%"
                    innerRadius={65}
                    outerRadius={95}
                    paddingAngle={4}
                    dataKey="value"
                  >
                    {categoryChartData.map((entry: any, index: number) => (
                      <Cell key={`cell-${index}`} fill={entry.color} stroke="var(--surface-card)" strokeWidth={2} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={TOOLTIP_STYLE} itemStyle={TOOLTIP_ITEM_STYLE}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
          )}

          <div className="flex flex-wrap gap-3 pt-2 text-xs">
            {categoryChartData.map((cat: any) => (
              <div key={cat.name} className="flex items-center gap-2 px-2.5 py-1 rounded-lg bg-surface-card border border-surface-border text-content-primary">
                <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: cat.color }} />
                <span>{cat.name}: <strong className="text-content-primary">{cat.value}</strong></span>
              </div>
            ))}
          </div>
        </div>

        {/* Resolution Time per Category Bar Chart */}
        <div className="glass-panel p-6 rounded-3xl border border-surface-border space-y-4 shadow-card">
          <div className="flex items-center justify-between border-b border-surface-border pb-3">
            <h3 className="text-lg font-bold text-content-primary uppercase tracking-wider flex items-center gap-2">
              <Clock className="w-4 h-4 text-content-primary" /> {t("Mean Resolution Time (Hours)")}
            </h3>
            <span className="text-xs text-content-primary">{t("Target SLA")}</span>
          </div>

          {loading ? (
            <div className="h-64 flex flex-col items-center justify-center gap-2 text-content-muted text-xs">
              <Loader2 className="w-6 h-6 animate-spin text-content-primary" />
              <span>{t("Calculating SLA Averages...")}</span>
            </div>
          ) : resolutionChartData.length === 0 ? (
            <div className="h-64 flex items-center justify-center text-content-muted text-xs">
              {t("Resolution metrics will populate as work orders close.")}
            </div>
          ) : (
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={resolutionChartData}>
                  <XAxis dataKey="category" stroke={AXIS_COLOR} fontSize={11} tickFormatter={(v: string) => t(v)} />
                  <YAxis stroke={AXIS_COLOR} fontSize={11} />
                  <Tooltip
                    contentStyle={TOOLTIP_STYLE} itemStyle={TOOLTIP_ITEM_STYLE}
                  />
                  <Bar dataKey="hours" fill="var(--bay-500)" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>
      </div>

      {/* Top Neighborhood Hotspots Cluster */}
      <div className="glass-panel p-6 rounded-3xl border border-surface-border space-y-4 shadow-card">
        <div className="flex items-center justify-between border-b border-surface-border pb-3">
          <h3 className="text-lg font-bold text-content-primary uppercase tracking-wider flex items-center gap-2">
            <Flame className="w-4 h-4 text-md-red" /> {t("High-Activity Neighborhood Clusters (DBSCAN Spatial Analysis)")}
          </h3>
        </div>

        {loading ? (
          <div className="p-8 flex items-center justify-center text-content-muted text-xs">
            <Loader2 className="w-6 h-6 animate-spin text-md-red" />
          </div>
        ) : (stats?.top_neighborhoods || []).length === 0 ? (
          <div className="p-8 text-center text-content-muted text-xs">
            {t("No neighborhood hotspot clusters detected yet.")}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {stats.top_neighborhoods.map((n: any) => (
              <div key={n.neighborhood} className="p-4 rounded-2xl bg-surface-card border border-surface-border space-y-2 hover:border-status-danger-border transition-all">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-content-primary text-sm flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-md-red" /> {n.neighborhood}
                  </span>
                  <span className="text-[11px] px-2 py-0.5 rounded bg-md-red-subtle text-md-red font-bold border border-status-danger-border">
                    {n.total_reports} {t("Incidents")}
                  </span>
                </div>
                <div className="flex items-center justify-between text-xs text-content-secondary pt-2 border-t border-surface-border">
                  <span>{t("Resolved:")}{' '}<strong className="text-content-primary">{n.resolved_reports}</strong></span>
                  <span>{t("Active Open:")}{' '}<strong className="text-content-primary">{n.open_issues}</strong></span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Live Citizen Reports & Triage Feed Table */}
      <div className="glass-panel p-6 rounded-3xl border border-surface-border space-y-4 shadow-card">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-surface-border pb-3">
          <div>
            <h3 className="text-lg font-bold text-content-primary uppercase tracking-wider flex items-center gap-2">
              <Building2 className="w-4 h-4 text-content-primary" /> {t("Incoming Triage Tickets & Citizen Reports")}
            </h3>
            <p className="text-xs text-content-secondary mt-0.5">
              {t("Inspect citizen field reports and triage into dispatched service requests")}
            </p>
          </div>
          <Link
            href="/service-requests"
            className="px-4 py-2 rounded-xl bg-md-gold-subtle hover:bg-md-gold-subtle text-content-primary border border-status-warning-border text-xs font-bold transition-all flex items-center gap-1.5 self-start sm:self-auto"
          >
            <span>{t("DISPATCH CENTER")}</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {/* Triage error banner */}
        {triageError && (
          <div className="p-3 rounded-xl bg-md-red-subtle border border-status-danger-border flex items-center gap-2 text-md-red text-xs">
            <AlertCircle className="w-4 h-4 flex-shrink-0 text-md-red" />
            <span>{triageError}</span>
            <button onClick={() => setTriageError(null)} aria-label={t("Dismiss")} className="ml-auto p-1 rounded-md hover:bg-md-red-subtle"><X className="w-3.5 h-3.5" aria-hidden="true" /></button>
          </div>
        )}

        {loading ? (
          <div className="p-12 flex flex-col items-center justify-center gap-2 text-content-muted text-xs">
            <Loader2 className="w-6 h-6 animate-spin text-content-primary" />
            <span>{t("Streaming Incoming Reports...")}</span>
          </div>
        ) : reports.length === 0 ? (
          <div className="p-8 text-center text-content-muted text-xs">
            {t("No active citizen reports logged yet.")}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-surface-border text-content-secondary font-bold uppercase tracking-wider">
                  <th className="py-3 px-3">{t("Tracking ID")}</th>
                  <th className="py-3 px-3">{t("Category")}</th>
                  <th className="py-3 px-3">{t("Report Details")}</th>
                  <th className="py-3 px-3">{t("Location")}</th>
                  <th className="py-3 px-3">{t("Priority Score")}</th>
                  <th className="py-3 px-3">{t("Status")}</th>
                  <th className="py-3 px-3 text-right">{t("Action")}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-surface-border text-content-primary">
                {reports.map((r: any) => (
                  <tr key={r.id} className="hover:bg-surface-card-hover transition-colors">
                    <td className="py-3.5 px-3 font-bold text-content-primary">
                      {r.tracking_number || `REP-${r.id}`}
                    </td>
                    <td className="py-3.5 px-3">
                      <span className="px-2 py-0.5 rounded text-[11px] font-bold bg-surface-card text-content-primary border border-surface-border">
                        {t(r.category || 'Other')}
                      </span>
                    </td>
                    <td className="py-3.5 px-3 max-w-xs">
                      <div className="font-bold text-content-primary truncate">{r.title}</div>
                      <div className="text-[11px] text-content-secondary line-clamp-1 mt-0.5 font-sans">{r.description}</div>
                    </td>
                    <td className="py-3.5 px-3 text-content-secondary max-w-xs truncate">
                      <MapPin className="inline w-3 h-3 mr-1 -mt-0.5" aria-hidden="true" />{r.address || `${r.latitude?.toFixed(4)}, ${r.longitude?.toFixed(4)}`}
                    </td>
                    <td className="py-3.5 px-3 font-bold text-content-primary">
                      <span className={`px-2 py-0.5 rounded text-[11px] ${
                        (r.priority_score ?? 50) >= 75 ? 'bg-md-red-subtle text-md-red border border-status-danger-border' :
                        (r.priority_score ?? 50) >= 50 ? 'bg-md-gold-subtle text-content-primary border border-status-warning-border' :
                        'bg-md-gold-subtle text-content-primary border border-status-warning-border'
                      }`}>
                        {r.priority_score ?? 50}/100
                      </span>
                    </td>
                    <td className="py-3.5 px-3">
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                        r.status === 'RESOLVED'
                          ? 'bg-neutral-black-06 text-content-primary border border-surface-border-strong'
                          : r.status === 'IN_PROGRESS'
                          ? 'bg-md-gold-subtle text-content-primary border border-status-warning-border'
                          : 'bg-md-gold-subtle text-content-primary border border-status-warning-border'
                      }`}>
                        {r.status?.replace('_', ' ') || 'SUBMITTED'}
                      </span>
                    </td>
                    <td className="py-3.5 px-3 text-right">
                      <button
                        onClick={() => triageReport(r)}
                        disabled={triagingId === r.id}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-md-gold-subtle hover:bg-action-primary-hover text-content-primary hover:text-md-black font-bold transition-all text-xs border border-status-warning-border disabled:opacity-60 disabled:cursor-not-allowed"
                      >
                        {triagingId === r.id ? (
                          <><Loader2 className="w-3.5 h-3.5 animate-spin" /> {t("Triaging...")}</>
                        ) : (
                          t("Triage Ticket")
                        )}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
