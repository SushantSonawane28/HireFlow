import React, { useEffect, useState } from 'react';
import { Download, TrendingUp, Award, XCircle, Users } from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts';
import { dashboardService } from '../services/dashboardService';
import { useToast } from '../context/ToastContext';
import StatCard from '../components/StatCard';
import ErrorState from '../components/ErrorState';
import { SkeletonCard } from '../components/Skeleton';
import { downloadBlob } from '../utils/csvExport';
import { getErrorMessage } from '../utils/formatters';

const PIE_COLORS = ['#4F46E5', '#0EA5E9', '#10B981', '#F59E0B', '#8B5CF6', '#EC4899'];

export default function Analytics() {
  const { addToast } = useToast();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [exporting, setExporting] = useState(false);

  const loadAnalytics = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await dashboardService.getAnalytics();
      setData(res.data);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAnalytics();
  }, []);

  const handleExport = async () => {
    setExporting(true);
    try {
      const blob = await dashboardService.exportCSV();
      downloadBlob(blob, 'hireflow-recruitment-report.csv');
      addToast('CSV report downloaded.');
    } catch (err) {
      addToast(getErrorMessage(err, 'Failed to export CSV.'), 'error');
    } finally {
      setExporting(false);
    }
  };

  if (loading) {
    return (
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => <SkeletonCard key={i} />)}
      </div>
    );
  }
  if (error) return <ErrorState message={error} onRetry={loadAnalytics} />;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">Recruitment Analytics</h1>
          <p className="mt-1 text-sm text-slate-500">Conversion metrics, job performance, and real database CSV export.</p>
        </div>
        <button type="button" className="btn-primary" onClick={handleExport} disabled={exporting}>
          <Download className="h-4 w-4" /> {exporting ? 'Exporting...' : 'Export CSV'}
        </button>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Total Applications" value={data.kpis.totalApplications} icon={Users} tone="indigo" />
        <StatCard label="Interview Conversion" value={`${data.metrics.interviewConversionRate}%`} icon={TrendingUp} tone="purple" helper="Reached interview/selected" />
        <StatCard label="Selection Rate" value={`${data.metrics.selectionRate}%`} icon={Award} tone="emerald" helper={`${data.kpis.selectedCandidates} selected`} />
        <StatCard label="Rejection Rate" value={`${data.metrics.rejectionRate}%`} icon={XCircle} tone="rose" helper={`${data.kpis.rejectedApplications} rejected`} />
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        <div className="card p-5">
          <h3 className="mb-4 text-sm font-semibold text-slate-900">Applications by Job</h3>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data.applicationsByJob || []} layout="vertical" margin={{ left: 20 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                <XAxis type="number" allowDecimals={false} tick={{ fontSize: 11, fill: '#64748B' }} />
                <YAxis type="category" dataKey="jobTitle" width={140} tick={{ fontSize: 11, fill: '#475569' }} />
                <Tooltip contentStyle={{ borderRadius: 10, fontSize: 12 }} />
                <Legend />
                <Bar dataKey="applications" fill="#4F46E5" name="Total" radius={[0, 4, 4, 0]} />
                <Bar dataKey="selected" fill="#10B981" name="Selected" radius={[0, 4, 4, 0]} />
                <Bar dataKey="rejected" fill="#F43F5E" name="Rejected" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card p-5">
          <h3 className="mb-4 text-sm font-semibold text-slate-900">Monthly Trends</h3>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={data.trends || []}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                <XAxis dataKey="month" tick={{ fontSize: 12, fill: '#64748B' }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: '#64748B' }} />
                <Tooltip contentStyle={{ borderRadius: 10, fontSize: 12 }} />
                <Legend />
                <Line type="monotone" dataKey="applications" stroke="#4F46E5" strokeWidth={2} name="Applications" />
                <Line type="monotone" dataKey="interviewed" stroke="#8B5CF6" strokeWidth={2} name="Interview Stage" />
                <Line type="monotone" dataKey="selected" stroke="#10B981" strokeWidth={2} name="Selected" />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card p-5">
          <h3 className="mb-4 text-sm font-semibold text-slate-900">Hiring Funnel</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data.funnel || []}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                <XAxis dataKey="stage" tick={{ fontSize: 11, fill: '#64748B' }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: '#64748B' }} />
                <Tooltip contentStyle={{ borderRadius: 10, fontSize: 12 }} />
                <Bar dataKey="count" fill="#6366F1" radius={[6, 6, 0, 0]} name="Count" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card p-5">
          <h3 className="mb-4 text-sm font-semibold text-slate-900">Applications by Department</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={data.applicationsByDept || []}
                  dataKey="value"
                  nameKey="name"
                  innerRadius={55}
                  outerRadius={88}
                  paddingAngle={3}
                >
                  {(data.applicationsByDept || []).map((_entry, idx) => (
                    <Cell key={idx} fill={PIE_COLORS[idx % PIE_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip contentStyle={{ borderRadius: 10, fontSize: 12 }} />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
}
