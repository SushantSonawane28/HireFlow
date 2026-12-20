import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Search, Users, Eye, Pencil, Archive, FileText } from 'lucide-react';
import { candidateService } from '../services/candidateService';
import { useToast } from '../context/ToastContext';
import useDebounce from '../hooks/useDebounce';
import CandidateModal from '../components/CandidateModal';
import ConfirmDialog from '../components/ConfirmDialog';
import Pagination from '../components/Pagination';
import { SkeletonTable } from '../components/Skeleton';
import EmptyState from '../components/EmptyState';
import ErrorState from '../components/ErrorState';
import { getAssetUrl } from '../utils/constants';
import { getErrorMessage, getInitials } from '../utils/formatters';

export default function Candidates() {
  const { addToast } = useToast();
  const [candidates, setCandidates] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1, total: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [search, setSearch] = useState('');
  const [skill, setSkill] = useState('');
  const [page, setPage] = useState(1);

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [saving, setSaving] = useState(false);
  const [archiveTarget, setArchiveTarget] = useState(null);
  const [archiving, setArchiving] = useState(false);

  const debouncedSearch = useDebounce(search, 300);
  const debouncedSkill = useDebounce(skill, 300);

  const loadCandidates = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await candidateService.list({
        search: debouncedSearch,
        skill: debouncedSkill,
        page,
        limit: 8,
      });
      setCandidates(res.data.candidates);
      setPagination(res.data.pagination);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [debouncedSearch, debouncedSkill, page]);

  useEffect(() => {
    loadCandidates();
  }, [loadCandidates]);

  const handleSave = async (payload, resumeFile) => {
    setSaving(true);
    try {
      let saved;
      if (editing) {
        const res = await candidateService.update(editing._id, payload);
        saved = res.data.candidate;
        addToast('Candidate updated.');
      } else {
        const res = await candidateService.create(payload);
        saved = res.data.candidate;
        addToast('Candidate added.');
      }
      if (resumeFile && saved?._id) {
        await candidateService.uploadResume(saved._id, resumeFile);
        addToast('Resume attached.');
      }
      setModalOpen(false);
      setEditing(null);
      loadCandidates();
    } catch (err) {
      addToast(getErrorMessage(err), 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleArchive = async () => {
    if (!archiveTarget) return;
    setArchiving(true);
    try {
      await candidateService.archive(archiveTarget._id);
      addToast('Candidate archived safely.');
      setArchiveTarget(null);
      loadCandidates();
    } catch (err) {
      addToast(getErrorMessage(err), 'error');
    } finally {
      setArchiving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">Candidates</h1>
          <p className="mt-1 text-sm text-slate-500">Manage talent profiles, skills, resumes, and application history.</p>
        </div>
        <button
          type="button"
          className="btn-primary"
          onClick={() => {
            setEditing(null);
            setModalOpen(true);
          }}
        >
          <Plus className="h-4 w-4" /> Add Candidate
        </button>
      </div>

      <div className="card grid grid-cols-1 gap-3 p-4 sm:grid-cols-2">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            className="input pl-9"
            placeholder="Search name, email, role, or location..."
            value={search}
            onChange={(e) => {
              setPage(1);
              setSearch(e.target.value);
            }}
          />
        </div>
        <input
          className="input"
          placeholder="Filter by skill (e.g. React, Node.js)..."
          value={skill}
          onChange={(e) => {
            setPage(1);
            setSkill(e.target.value);
          }}
        />
      </div>

      {loading ? (
        <SkeletonTable rows={6} />
      ) : error ? (
        <ErrorState message={error} onRetry={loadCandidates} />
      ) : candidates.length === 0 ? (
        <EmptyState
          icon={Users}
          title="No candidates found"
          description="Add candidates directly or wait for candidates to register through the portal."
          action={
            <button type="button" className="btn-primary" onClick={() => setModalOpen(true)}>
              <Plus className="h-4 w-4" /> Add Candidate
            </button>
          }
        />
      ) : (
        <div className="card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                <tr>
                  <th className="px-5 py-3">Candidate</th>
                  <th className="px-5 py-3">Skills</th>
                  <th className="px-5 py-3">Experience</th>
                  <th className="px-5 py-3">Resume</th>
                  <th className="px-5 py-3">Apps</th>
                  <th className="px-5 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {candidates.map((c) => (
                  <tr key={c._id} className="hover:bg-slate-50">
                    <td className="px-5 py-3.5">
                      <Link to={`/candidates/${c._id}`} className="flex items-center gap-3">
                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-indigo-50 text-xs font-semibold text-indigo-700">
                          {getInitials(c.fullName)}
                        </div>
                        <div>
                          <p className="font-semibold text-slate-900 hover:text-indigo-600">{c.fullName}</p>
                          <p className="text-xs text-slate-500">{c.currentTitle || c.email}</p>
                        </div>
                      </Link>
                    </td>
                    <td className="px-5 py-3.5">
                      <div className="flex flex-wrap gap-1">
                        {(c.skills || []).slice(0, 3).map((s) => (
                          <span key={s} className="rounded bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-700">{s}</span>
                        ))}
                        {(c.skills || []).length > 3 && (
                          <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[11px] text-slate-500">+{c.skills.length - 3}</span>
                        )}
                      </div>
                    </td>
                    <td className="px-5 py-3.5 text-xs text-slate-600">{c.experienceYears} yrs</td>
                    <td className="px-5 py-3.5 text-xs">
                      {c.resume?.url ? (
                        <a href={getAssetUrl(c.resume.url)} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 font-medium text-indigo-600 hover:underline">
                          <FileText className="h-3.5 w-3.5" /> View
                        </a>
                      ) : (
                        <span className="text-slate-400">None</span>
                      )}
                    </td>
                    <td className="px-5 py-3.5">
                      <span className="rounded-md bg-slate-100 px-2 py-0.5 text-xs font-semibold text-slate-700">{c.applicationsCount ?? 0}</span>
                    </td>
                    <td className="px-5 py-3.5">
                      <div className="flex justify-end gap-1.5">
                        <Link to={`/candidates/${c._id}`} className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-indigo-600" title="View profile">
                          <Eye className="h-4 w-4" />
                        </Link>
                        <button
                          type="button"
                          onClick={() => {
                            setEditing(c);
                            setModalOpen(true);
                          }}
                          className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-indigo-600"
                          title="Edit"
                        >
                          <Pencil className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setArchiveTarget(c)}
                          className="rounded-lg p-1.5 text-slate-500 hover:bg-rose-50 hover:text-rose-600"
                          title="Archive"
                        >
                          <Archive className="h-4 w-4" />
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

      <CandidateModal
        open={modalOpen}
        onClose={() => {
          setModalOpen(false);
          setEditing(null);
        }}
        onSubmit={handleSave}
        candidate={editing}
        saving={saving}
      />

      <ConfirmDialog
        open={Boolean(archiveTarget)}
        onClose={() => setArchiveTarget(null)}
        onConfirm={handleArchive}
        loading={archiving}
        title="Archive Candidate?"
        message={`Archive "${archiveTarget?.fullName}"? Their past applications and interview history remain intact.`}
        confirmLabel="Archive"
      />
    </div>
  );
}
