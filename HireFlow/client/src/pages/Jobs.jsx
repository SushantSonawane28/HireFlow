import React, { useCallback, useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Plus, Search, Pencil, Trash2, Eye, MapPin, Briefcase } from 'lucide-react';
import { jobService } from '../services/jobService';
import { useToast } from '../context/ToastContext';
import useDebounce from '../hooks/useDebounce';
import Badge from '../components/Badge';
import JobModal from '../components/JobModal';
import ConfirmDialog from '../components/ConfirmDialog';
import Pagination from '../components/Pagination';
import { SkeletonTable } from '../components/Skeleton';
import EmptyState from '../components/EmptyState';
import ErrorState from '../components/ErrorState';
import { DEPARTMENTS, JOB_STATUSES } from '../utils/constants';
import { formatDate, formatSalaryINR, getErrorMessage } from '../utils/formatters';

export default function Jobs() {
  const { addToast } = useToast();
  const [searchParams] = useSearchParams();

  const [jobs, setJobs] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1, total: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [department, setDepartment] = useState('all');
  const [location, setLocation] = useState('');
  const [status, setStatus] = useState('all');
  const [page, setPage] = useState(1);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingJob, setEditingJob] = useState(null);
  const [saving, setSaving] = useState(false);
  const [confirmJob, setConfirmJob] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const debouncedSearch = useDebounce(search, 300);
  const debouncedLoc = useDebounce(location, 300);

  const loadJobs = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await jobService.list({
        search: debouncedSearch,
        department,
        location: debouncedLoc,
        status,
        page,
        limit: 8,
      });
      setJobs(res.data.jobs);
      setPagination(res.data.pagination);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [debouncedSearch, department, debouncedLoc, status, page]);

  useEffect(() => {
    loadJobs();
  }, [loadJobs]);

  const handleSave = async (payload) => {
    setSaving(true);
    try {
      if (editingJob) {
        await jobService.update(editingJob._id, payload);
        addToast('Job updated successfully.');
      } else {
        await jobService.create(payload);
        addToast('Job created successfully.');
      }
      setModalOpen(false);
      setEditingJob(null);
      loadJobs();
    } catch (err) {
      addToast(getErrorMessage(err), 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleArchive = async () => {
    if (!confirmJob) return;
    setDeleting(true);
    try {
      const res = await jobService.remove(confirmJob._id);
      addToast(res.message || 'Job archived.');
      setConfirmJob(null);
      loadJobs();
    } catch (err) {
      addToast(getErrorMessage(err), 'error');
    } finally {
      setDeleting(false);
    }
  };

  const handleQuickStatus = async (job, nextStatus) => {
    try {
      await jobService.update(job._id, { status: nextStatus });
      addToast(`Job marked as ${nextStatus}.`);
      loadJobs();
    } catch (err) {
      addToast(getErrorMessage(err), 'error');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">Jobs</h1>
          <p className="mt-1 text-sm text-slate-500">Create, publish, close, and manage open requisitions.</p>
        </div>
        <button
          type="button"
          className="btn-primary"
          onClick={() => {
            setEditingJob(null);
            setModalOpen(true);
          }}
        >
          <Plus className="h-4 w-4" /> Add Job
        </button>
      </div>

      {/* Filter Bar */}
      <div className="card grid grid-cols-1 gap-3 p-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            className="input pl-9"
            placeholder="Search title or skill..."
            value={search}
            onChange={(e) => {
              setPage(1);
              setSearch(e.target.value);
            }}
          />
        </div>
        <select
          className="input"
          value={department}
          onChange={(e) => {
            setPage(1);
            setDepartment(e.target.value);
          }}
        >
          <option value="all">All Departments</option>
          {DEPARTMENTS.map((d) => <option key={d} value={d}>{d}</option>)}
        </select>
        <input
          className="input"
          placeholder="Filter location..."
          value={location}
          onChange={(e) => {
            setPage(1);
            setLocation(e.target.value);
          }}
        />
        <select
          className="input"
          value={status}
          onChange={(e) => {
            setPage(1);
            setStatus(e.target.value);
          }}
        >
          <option value="all">All Active Statuses</option>
          {JOB_STATUSES.map((s) => (
            <option key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</option>
          ))}
        </select>
      </div>

      {loading ? (
        <SkeletonTable rows={6} />
      ) : error ? (
        <ErrorState message={error} onRetry={loadJobs} />
      ) : jobs.length === 0 ? (
        <EmptyState
          icon={Briefcase}
          title="No jobs found"
          description="Try clearing filters or create your first job opening."
          action={
            <button type="button" className="btn-primary" onClick={() => setModalOpen(true)}>
              <Plus className="h-4 w-4" /> Create Job
            </button>
          }
        />
      ) : (
        <div className="card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                <tr>
                  <th className="px-5 py-3">Role</th>
                  <th className="px-5 py-3">Location & Type</th>
                  <th className="px-5 py-3">Compensation</th>
                  <th className="px-5 py-3">Applicants</th>
                  <th className="px-5 py-3">Deadline</th>
                  <th className="px-5 py-3">Status</th>
                  <th className="px-5 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {jobs.map((job) => (
                  <tr key={job._id} className="hover:bg-slate-50">
                    <td className="px-5 py-3.5">
                      <Link to={`/jobs/${job._id}`} className="font-semibold text-slate-900 hover:text-indigo-600">
                        {job.title}
                      </Link>
                      <p className="text-xs text-slate-500">{job.department} • {job.experience}</p>
                    </td>
                    <td className="px-5 py-3.5 text-xs text-slate-600">
                      <span className="inline-flex items-center gap-1"><MapPin className="h-3.5 w-3.5" /> {job.location}</span>
                      <p className="mt-0.5 text-slate-400">{job.employmentType}</p>
                    </td>
                    <td className="px-5 py-3.5 text-xs font-medium text-slate-700">
                      {formatSalaryINR(job.salaryRange)}
                    </td>
                    <td className="px-5 py-3.5">
                      <span className="rounded-md bg-slate-100 px-2 py-0.5 text-xs font-semibold text-slate-700">
                        {job.applicantsCount ?? 0}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 text-xs text-slate-500">{formatDate(job.deadline)}</td>
                    <td className="px-5 py-3.5">
                      <select
                        value={job.status}
                        onChange={(e) => handleQuickStatus(job, e.target.value)}
                        className="rounded-full border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 focus:border-indigo-500 focus:outline-none"
                      >
                        {JOB_STATUSES.map((s) => (
                          <option key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</option>
                        ))}
                      </select>
                    </td>
                    <td className="px-5 py-3.5">
                      <div className="flex justify-end gap-1.5">
                        <Link to={`/jobs/${job._id}`} className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-indigo-600" title="View details">
                          <Eye className="h-4 w-4" />
                        </Link>
                        <button
                          type="button"
                          onClick={() => {
                            setEditingJob(job);
                            setModalOpen(true);
                          }}
                          className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-indigo-600"
                          title="Edit job"
                        >
                          <Pencil className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmJob(job)}
                          className="rounded-lg p-1.5 text-slate-500 hover:bg-rose-50 hover:text-rose-600"
                          title="Archive job"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <Pagination
            page={pagination.page}
            totalPages={pagination.totalPages}
            total={pagination.total}
            onChange={setPage}
          />
        </div>
      )}

      <JobModal
        open={modalOpen}
        onClose={() => {
          setModalOpen(false);
          setEditingJob(null);
        }}
        onSubmit={handleSave}
        job={editingJob}
        saving={saving}
      />

      <ConfirmDialog
        open={Boolean(confirmJob)}
        onClose={() => setConfirmJob(null)}
        onConfirm={handleArchive}
        loading={deleting}
        title="Archive Job Opening?"
        message={`"${confirmJob?.title}" will be safely archived so all linked application histories remain preserved.`}
        confirmLabel="Archive Job"
      />
    </div>
  );
}
