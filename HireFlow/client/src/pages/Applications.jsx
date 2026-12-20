import React, { useCallback, useEffect, useState } from 'react';
import { Search, LayoutGrid, Table2, MessageSquarePlus, FileSpreadsheet } from 'lucide-react';
import { applicationService } from '../services/applicationService';
import { jobService } from '../services/jobService';
import { useToast } from '../context/ToastContext';
import useDebounce from '../hooks/useDebounce';
import Badge from '../components/Badge';
import Modal from '../components/Modal';
import { SkeletonTable } from '../components/Skeleton';
import EmptyState from '../components/EmptyState';
import ErrorState from '../components/ErrorState';
import { APPLICATION_STATUSES } from '../utils/constants';
import { formatDate, formatDateTime, getErrorMessage } from '../utils/formatters';

export default function Applications() {
  const { addToast } = useToast();
  const [applications, setApplications] = useState([]);
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [view, setView] = useState('table');
  const [search, setSearch] = useState('');
  const [jobFilter, setJobFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');

  const [selectedApp, setSelectedApp] = useState(null);
  const [noteText, setNoteText] = useState('');
  const [savingNote, setSavingNote] = useState(false);

  const debouncedSearch = useDebounce(search, 300);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [appsRes, jobsRes] = await Promise.all([
        applicationService.list({
          search: debouncedSearch,
          job: jobFilter,
          status: statusFilter,
          limit: 100,
        }),
        jobService.list({ limit: 50 }),
      ]);
      setApplications(appsRes.data.applications);
      setJobs(jobsRes.data.jobs);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [debouncedSearch, jobFilter, statusFilter]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleStatusChange = async (appId, status) => {
    try {
      const res = await applicationService.updateStatus(appId, status);
      const updated = res.data.application;
      setApplications((prev) => prev.map((a) => (a._id === appId ? updated : a)));
      if (selectedApp?._id === appId) setSelectedApp(updated);
      addToast(`Moved to ${status}.`);
    } catch (err) {
      addToast(getErrorMessage(err), 'error');
    }
  };

  const handleAddNote = async (e) => {
    e.preventDefault();
    if (!noteText.trim() || !selectedApp) return;
    setSavingNote(true);
    try {
      const res = await applicationService.addNote(selectedApp._id, noteText.trim());
      const updated = res.data.application;
      setApplications((prev) => prev.map((a) => (a._id === updated._id ? updated : a)));
      setSelectedApp(updated);
      setNoteText('');
      addToast('Note added.');
    } catch (err) {
      addToast(getErrorMessage(err), 'error');
    } finally {
      setSavingNote(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">Applications ATS</h1>
          <p className="mt-1 text-sm text-slate-500">Track candidates across table and Kanban pipeline views.</p>
        </div>
        <div className="inline-flex rounded-lg border border-slate-200 bg-white p-1">
          <button
            type="button"
            onClick={() => setView('table')}
            className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium ${
              view === 'table' ? 'bg-indigo-600 text-white' : 'text-slate-600 hover:bg-slate-50'
            }`}
          >
            <Table2 className="h-3.5 w-3.5" /> Table
          </button>
          <button
            type="button"
            onClick={() => setView('kanban')}
            className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium ${
              view === 'kanban' ? 'bg-indigo-600 text-white' : 'text-slate-600 hover:bg-slate-50'
            }`}
          >
            <LayoutGrid className="h-3.5 w-3.5" /> Kanban
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="card grid grid-cols-1 gap-3 p-4 sm:grid-cols-3">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            className="input pl-9"
            placeholder="Search candidate or job..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <select className="input" value={jobFilter} onChange={(e) => setJobFilter(e.target.value)}>
          <option value="all">All Jobs</option>
          {jobs.map((j) => <option key={j._id} value={j._id}>{j.title}</option>)}
        </select>
        <select className="input" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
          <option value="all">All Statuses</option>
          {APPLICATION_STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
        </select>
      </div>

      {loading ? (
        <SkeletonTable rows={6} />
      ) : error ? (
        <ErrorState message={error} onRetry={loadData} />
      ) : applications.length === 0 ? (
        <EmptyState
          icon={FileSpreadsheet}
          title="No applications match your filters"
          description="Try clearing search or filter dropdowns to see all candidate records."
        />
      ) : view === 'table' ? (
        <div className="card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                <tr>
                  <th className="px-5 py-3">Candidate</th>
                  <th className="px-5 py-3">Job Opening</th>
                  <th className="px-5 py-3">Skill Match</th>
                  <th className="px-5 py-3">Applied</th>
                  <th className="px-5 py-3">Status</th>
                  <th className="px-5 py-3 text-right">Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {applications.map((app) => (
                  <tr key={app._id} className="hover:bg-slate-50">
                    <td className="px-5 py-3.5">
                      <p className="font-semibold text-slate-900">{app.candidate?.fullName || 'Candidate'}</p>
                      <p className="text-xs text-slate-500">{app.candidate?.email}</p>
                    </td>
                    <td className="px-5 py-3.5">
                      <p className="text-sm font-medium text-slate-800">{app.job?.title || 'Archived Role'}</p>
                      <p className="text-xs text-slate-500">{app.job?.department}</p>
                    </td>
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-2">
                        <div className="h-1.5 w-16 rounded-full bg-slate-200">
                          <div className="h-1.5 rounded-full bg-indigo-600" style={{ width: `${app.matchScore || 0}%` }} />
                        </div>
                        <span className="text-xs font-medium text-slate-700">{app.matchScore || 0}%</span>
                      </div>
                    </td>
                    <td className="px-5 py-3.5 text-xs text-slate-500">{formatDate(app.appliedAt)}</td>
                    <td className="px-5 py-3.5">
                      <select
                        value={app.status}
                        onChange={(e) => handleStatusChange(app._id, e.target.value)}
                        className="rounded-full border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 focus:border-indigo-500 focus:outline-none"
                      >
                        {APPLICATION_STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
                      </select>
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <button
                        type="button"
                        onClick={() => setSelectedApp(app)}
                        className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100"
                      >
                        <MessageSquarePlus className="h-3.5 w-3.5" /> Review ({app.notes?.length || 0})
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className="flex gap-4 overflow-x-auto pb-4">
          {APPLICATION_STATUSES.map((col) => {
            const colItems = applications.filter((a) => a.status === col);
            return (
              <div key={col} className="w-72 shrink-0 rounded-xl border border-slate-200 bg-slate-100/70 p-3">
                <div className="mb-3 flex items-center justify-between px-1">
                  <Badge label={col} />
                  <span className="text-xs font-semibold text-slate-500">{colItems.length}</span>
                </div>
                <div className="space-y-2.5">
                  {colItems.length === 0 ? (
                    <div className="rounded-lg border border-dashed border-slate-300 px-3 py-6 text-center text-xs text-slate-400">
                      Empty stage
                    </div>
                  ) : (
                    colItems.map((app) => (
                      <div key={app._id} className="card p-3.5">
                        <button
                          type="button"
                          onClick={() => setSelectedApp(app)}
                          className="text-left"
                        >
                          <p className="text-sm font-semibold text-slate-900 hover:text-indigo-600">
                            {app.candidate?.fullName}
                          </p>
                          <p className="mt-0.5 text-xs text-slate-500">{app.job?.title}</p>
                        </button>
                        <div className="mt-3 flex items-center justify-between gap-2">
                          <span className="text-[11px] font-medium text-indigo-600">{app.matchScore || 0}% match</span>
                          <select
                            value={app.status}
                            onChange={(e) => handleStatusChange(app._id, e.target.value)}
                            className="rounded border border-slate-200 bg-slate-50 px-1.5 py-0.5 text-[11px] text-slate-700"
                          >
                            {APPLICATION_STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
                          </select>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Application Detail & Recruiter Notes Modal */}
      <Modal
        open={Boolean(selectedApp)}
        onClose={() => setSelectedApp(null)}
        title={selectedApp ? `${selectedApp.candidate?.fullName} — ${selectedApp.job?.title}` : ''}
        subtitle="Update pipeline stage, view history, and leave internal recruiter notes."
      >
        {selectedApp && (
          <div className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg bg-slate-50 p-3.5">
              <div>
                <p className="text-xs text-slate-500">Current Stage</p>
                <div className="mt-1"><Badge label={selectedApp.status} /></div>
              </div>
              <select
                value={selectedApp.status}
                onChange={(e) => handleStatusChange(selectedApp._id, e.target.value)}
                className="input w-48"
              >
                {APPLICATION_STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>

            {selectedApp.coverNote && (
              <div>
                <h4 className="text-xs font-semibold uppercase tracking-wide text-slate-500">Cover Note</h4>
                <p className="mt-1 text-sm text-slate-700">{selectedApp.coverNote}</p>
              </div>
            )}

            <div>
              <h4 className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500">Recruiter Notes</h4>
              <form onSubmit={handleAddNote} className="mb-3 flex gap-2">
                <input
                  className="input flex-1"
                  placeholder="Write feedback or screening note..."
                  value={noteText}
                  onChange={(e) => setNoteText(e.target.value)}
                />
                <button type="submit" className="btn-primary" disabled={savingNote}>
                  {savingNote ? 'Adding...' : 'Add'}
                </button>
              </form>
              <div className="space-y-2">
                {(selectedApp.notes || []).length === 0 ? (
                  <p className="text-xs text-slate-400">No internal notes yet.</p>
                ) : (
                  selectedApp.notes.map((n, idx) => (
                    <div key={n._id || idx} className="rounded-lg border border-slate-100 bg-slate-50 px-3 py-2 text-xs">
                      <p className="text-slate-800">{n.text}</p>
                      <p className="mt-1 text-[11px] text-slate-400">
                        {n.author?.name || 'Recruiter'} • {formatDateTime(n.createdAt)}
                      </p>
                    </div>
                  ))
                )}
              </div>
            </div>

            <div>
              <h4 className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500">Status History</h4>
              <div className="space-y-2">
                {(selectedApp.statusHistory || []).map((h, i) => (
                  <div key={i} className="flex items-center justify-between border-l-2 border-indigo-200 pl-3 text-xs">
                    <div>
                      <span className="font-semibold text-slate-800">{h.status}</span>
                      <span className="ml-2 text-slate-500">{h.note}</span>
                    </div>
                    <span className="text-[11px] text-slate-400">{formatDateTime(h.changedAt)}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
