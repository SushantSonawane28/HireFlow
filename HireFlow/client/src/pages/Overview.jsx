import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Briefcase,
  CheckCircle2,
  Users,
  FileSpreadsheet,
  CalendarClock,
  Award,
  XCircle,
  ArrowRight,
  Activity,
} from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts';
import { dashboardService } from '../services/dashboardService';
import StatCard from '../components/StatCard';
import Badge from '../components/Badge';
import { SkeletonCard } from '../components/Skeleton';
import ErrorState from '../components/ErrorState';
import { formatDateTime, formatRelative, getErrorMessage } from '../utils/formatters';

export default function Overview() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadStats = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await dashboardService.getStats();
      setData(res.data);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadStats();
  }, [loadStats]);

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="h-7 w-48 animate-pulse rounded bg-slate-200" />
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {Array.from({ length: 7 }).map((_, i) => <SkeletonCard key={i} />)}
        </div>
      </div>
    );
  }

  if (error) return <ErrorState message={error} onRetry={loadStats} />;

  const k = data?.kpis || {};

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">Recruitment Overview</h1>
          <p className="mt-1 text-sm text-slate-500">
            Live metrics fetched directly from your MongoDB collections.
          </p>
        </div>
        <div className="flex gap-2">
          <Link to="/jobs" className="btn-secondary">Manage Jobs</Link>
          <Link to="/applications" className="btn-primary">
            Open Pipeline <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>

      {/* KPI Grid (All 7 required stats) */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Total Jobs" value={k.totalJobs} icon={Briefcase} tone="slate" helper="Non-archived requisitions" />
        <StatCard label="Active Jobs" value={k.activeJobs} icon={CheckCircle2} tone="emerald" helper="Published & open" />
        <StatCard label="Total Candidates" value={k.totalCandidates} icon={Users} tone="sky" helper="Active talent pool" />
        <StatCard label="Total Applications" value={k.totalApplications} icon={FileSpreadsheet} tone="indigo" helper="Across all stages" />
        <StatCard label="Interviews Scheduled" value={k.interviewsScheduled} icon={CalendarClock} tone="purple" helper="Upcoming & active" />
        <StatCard label="Selected Candidates" value={k.selectedCandidates} icon={Award} tone="emerald" helper="Final hires selected" />
        <StatCard label="Rejected Applications" value={k.rejectedApplications} icon={XCircle} tone="rose" helper="Closed applications" />
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        <div className="card p-5">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h3 className="text-sm font-semibold text-slate-900">Application Trends</h3>
              <p className="text-xs text-slate-500">Last 6 months volume</p>
            </div>
          </div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={data?.trends || []}>
                <defs>
                  <linearGradient id="appFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#4F46E5" stopOpacity={0.22} />
                    <stop offset="95%" stopColor="#4F46E5" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                <XAxis dataKey="month" tick={{ fontSize: 12, fill: '#64748B' }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: '#64748B' }} />
                <Tooltip contentStyle={{ borderRadius: 10, borderColor: '#E2E8F0', fontSize: 12 }} />
                <Area type="monotone" dataKey="applications" stroke="#4F46E5" strokeWidth={2} fill="url(#appFill)" name="Applications" />
                <Area type="monotone" dataKey="selected" stroke="#10B981" strokeWidth={2} fill="transparent" name="Selected" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card p-5">
          <div className="mb-4">
            <h3 className="text-sm font-semibold text-slate-900">Hiring Funnel</h3>
            <p className="text-xs text-slate-500">Distribution across ATS pipeline stages</p>
          </div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data?.funnel || []}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                <XAxis dataKey="stage" tick={{ fontSize: 11, fill: '#64748B' }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: '#64748B' }} />
                <Tooltip contentStyle={{ borderRadius: 10, borderColor: '#E2E8F0', fontSize: 12 }} />
                <Bar dataKey="count" fill="#4F46E5" radius={[6, 6, 0, 0]} name="Candidates" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Bottom 3 Panels */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Recent Applications */}
        <div className="card overflow-hidden lg:col-span-2">
          <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
            <h3 className="text-sm font-semibold text-slate-900">Recent Applications</h3>
            <Link to="/applications" className="text-xs font-medium text-indigo-600 hover:underline">
              View all
            </Link>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                <tr>
                  <th className="px-5 py-3">Candidate</th>
                  <th className="px-5 py-3">Role</th>
                  <th className="px-5 py-3">Stage</th>
                  <th className="px-5 py-3">Applied</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {(data?.recentApplications || []).length === 0 ? (
                  <tr>
                    <td colSpan={4} className="px-5 py-8 text-center text-xs text-slate-500">
                      No applications yet.
                    </td>
                  </tr>
                ) : (
                  data.recentApplications.map((app) => (
                    <tr key={app._id} className="hover:bg-slate-50">
                      <td className="px-5 py-3">
                        <p className="font-medium text-slate-900">{app.candidate?.fullName || 'Unknown'}</p>
                        <p className="text-xs text-slate-500">{app.candidate?.email}</p>
                      </td>
                      <td className="px-5 py-3 text-slate-700">{app.job?.title || '—'}</td>
                      <td className="px-5 py-3"><Badge label={app.status} /></td>
                      <td className="px-5 py-3 text-xs text-slate-500">{formatRelative(app.createdAt)}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Upcoming Interviews + Activity */}
        <div className="space-y-6">
          <div className="card p-5">
            <div className="mb-3 flex items-center justify-between">
              <h3 className="text-sm font-semibold text-slate-900">Upcoming Interviews</h3>
              <Link to="/interviews" className="text-xs font-medium text-indigo-600 hover:underline">
                View all
              </Link>
            </div>
            <div className="space-y-3">
              {(data?.upcomingInterviews || []).length === 0 ? (
                <p className="text-xs text-slate-500">No upcoming interviews scheduled.</p>
              ) : (
                data.upcomingInterviews.map((iv) => (
                  <div key={iv._id} className="rounded-lg border border-slate-100 bg-slate-50 p-3">
                    <div className="flex items-center justify-between gap-2">
                      <p className="truncate text-xs font-semibold text-slate-900">
                        {iv.candidate?.fullName || 'Candidate'}
                      </p>
                      <Badge label={iv.type} />
                    </div>
                    <p className="mt-0.5 truncate text-xs text-slate-600">{iv.job?.title}</p>
                    <p className="mt-1 text-[11px] text-slate-500">{formatDateTime(iv.scheduledAt)}</p>
                  </div>
                ))
              )}
            </div>
          </div>

          <div className="card p-5">
            <div className="mb-3 flex items-center gap-2">
              <Activity className="h-4 w-4 text-indigo-600" />
              <h3 className="text-sm font-semibold text-slate-900">Recent Activity</h3>
            </div>
            <div className="space-y-3">
              {(data?.recentActivity || []).map((item) => (
                <div key={item.id} className="border-l-2 border-indigo-200 pl-3">
                  <p className="text-xs font-medium text-slate-800">{item.title}</p>
                  <p className="text-[11px] text-slate-400">{formatRelative(item.timestamp)}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
