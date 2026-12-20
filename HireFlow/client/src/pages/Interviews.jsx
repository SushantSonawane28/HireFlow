import React, { useCallback, useEffect, useState } from 'react';
import { Plus, CalendarClock, Video, Pencil, Trash2, Star } from 'lucide-react';
import { interviewService } from '../services/interviewService';
import { candidateService } from '../services/candidateService';
import { jobService } from '../services/jobService';
import { useToast } from '../context/ToastContext';
import Badge from '../components/Badge';
import InterviewModal from '../components/InterviewModal';
import FeedbackModal from '../components/FeedbackModal';
import ConfirmDialog from '../components/ConfirmDialog';
import { SkeletonTable } from '../components/Skeleton';
import EmptyState from '../components/EmptyState';
import ErrorState from '../components/ErrorState';
import { INTERVIEW_TYPES, INTERVIEW_STATUSES } from '../utils/constants';
import { formatDateTime, getErrorMessage } from '../utils/formatters';

export default function Interviews() {
  const { addToast } = useToast();
  const [interviews, setInterviews] = useState([]);
  const [candidates, setCandidates] = useState([]);
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [typeFilter, setTypeFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [feedbackTarget, setFeedbackTarget] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [saving, setSaving] = useState(false);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [ivRes, candRes, jobRes] = await Promise.all([
        interviewService.list({ type: typeFilter, status: statusFilter }),
        candidateService.list({ limit: 50 }),
        jobService.list({ limit: 50 }),
      ]);
      setInterviews(ivRes.data.interviews);
      setCandidates(candRes.data.candidates);
      setJobs(jobRes.data.jobs);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [typeFilter, statusFilter]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleSave = async (payload) => {
    setSaving(true);
    try {
      if (editing) {
        await interviewService.update(editing._id, payload);
        addToast('Interview updated.');
      } else {
        await interviewService.create(payload);
        addToast('Interview scheduled.');
      }
      setModalOpen(false);
      setEditing(null);
      loadData();
    } catch (err) {
      addToast(getErrorMessage(err), 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleFeedback = async (payload) => {
    if (!feedbackTarget) return;
    setSaving(true);
    try {
      await interviewService.saveFeedback(feedbackTarget._id, payload);
      addToast('Interview feedback saved.');
      setFeedbackTarget(null);
      loadData();
    } catch (err) {
      addToast(getErrorMessage(err), 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setSaving(true);
    try {
      await interviewService.remove(deleteTarget._id);
      addToast('Interview deleted.');
      setDeleteTarget(null);
      loadData();
    } catch (err) {
      addToast(getErrorMessage(err), 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">Interviews</h1>
          <p className="mt-1 text-sm text-slate-500">Schedule Technical, HR, and Managerial rounds with feedback tracking.</p>
        </div>
        <button
          type="button"
          className="btn-primary"
          onClick={() => {
            setEditing(null);
            setModalOpen(true);
          }}
        >
          <Plus className="h-4 w-4" /> Schedule Interview
        </button>
      </div>

      <div className="card grid grid-cols-1 gap-3 p-4 sm:grid-cols-2">
        <select className="input" value={typeFilter} onChange={(e) => setTypeFilter(e.target.value)}>
          <option value="all">All Interview Types</option>
          {INTERVIEW_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
        </select>
        <select className="input" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
          <option value="all">All Statuses</option>
          {INTERVIEW_STATUSES.map((s) => (
            <option key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</option>
          ))}
        </select>
      </div>

      {loading ? (
        <SkeletonTable rows={5} />
      ) : error ? (
        <ErrorState message={error} onRetry={loadData} />
      ) : interviews.length === 0 ? (
        <EmptyState
          icon={CalendarClock}
          title="No interviews scheduled"
          description="Schedule your first candidate round to populate the calendar."
          action={
            <button type="button" className="btn-primary" onClick={() => setModalOpen(true)}>
              <Plus className="h-4 w-4" /> Schedule Interview
            </button>
          }
        />
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {interviews.map((iv) => (
            <div key={iv._id} className="card flex flex-col justify-between p-5">
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="text-sm font-semibold text-slate-900">{iv.candidate?.fullName || 'Candidate'}</h3>
                    <p className="text-xs text-slate-500">{iv.job?.title}</p>
                  </div>
                  <div className="flex gap-1.5">
                    <Badge label={iv.type} />
                    <Badge label={iv.status} />
                  </div>
                </div>
                <div className="mt-3 space-y-1 text-xs text-slate-600">
                  <p><strong className="text-slate-700">When:</strong> {formatDateTime(iv.scheduledAt)} ({iv.durationMinutes} min)</p>
                  <p><strong className="text-slate-700">Interviewer:</strong> {iv.interviewerName}</p>
                  {iv.meetingLink && (
                    <a href={iv.meetingLink} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 pt-1 font-medium text-indigo-600 hover:underline">
                      <Video className="h-3.5 w-3.5" /> Join Meeting Link
                    </a>
                  )}
                </div>
                {iv.feedback?.rating && (
                  <div className="mt-3 rounded-lg bg-emerald-50 p-2.5 text-xs text-emerald-800">
                    <p className="font-semibold">Feedback: {iv.feedback.rating}/5 • {iv.feedback.recommendation}</p>
                    {iv.feedback.strengths && <p className="mt-0.5">{iv.feedback.strengths}</p>}
                  </div>
                )}
              </div>

              <div className="mt-4 flex flex-wrap items-center justify-end gap-2 border-t border-slate-100 pt-3">
                <button
                  type="button"
                  onClick={() => setFeedbackTarget(iv)}
                  className="btn-secondary px-2.5 py-1.5 text-xs"
                >
                  <Star className="h-3.5 w-3.5" /> Feedback
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setEditing(iv);
                    setModalOpen(true);
                  }}
                  className="btn-secondary px-2.5 py-1.5 text-xs"
                >
                  <Pencil className="h-3.5 w-3.5" /> Reschedule
                </button>
                <button
                  type="button"
                  onClick={() => setDeleteTarget(iv)}
                  className="rounded-lg p-1.5 text-slate-500 hover:bg-rose-50 hover:text-rose-600"
                  title="Delete"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <InterviewModal
        open={modalOpen}
        onClose={() => {
          setModalOpen(false);
          setEditing(null);
        }}
        onSubmit={handleSave}
        interview={editing}
        candidates={candidates}
        jobs={jobs}
        saving={saving}
      />

      <FeedbackModal
        open={Boolean(feedbackTarget)}
        onClose={() => setFeedbackTarget(null)}
        onSubmit={handleFeedback}
        interview={feedbackTarget}
        saving={saving}
      />

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        loading={saving}
        title="Delete Interview?"
        message="This removes the interview record permanently. Use Reschedule to mark it cancelled instead."
        confirmLabel="Delete"
      />
    </div>
  );
}
