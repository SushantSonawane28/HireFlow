import React, { useEffect, useState } from 'react';
import Modal from './Modal';
import { INTERVIEW_TYPES, INTERVIEW_STATUSES } from '../utils/constants';
import { toDateTimeLocalInput } from '../utils/formatters';

export default function InterviewModal({ open, onClose, onSubmit, interview, candidates = [], jobs = [], saving }) {
  const [form, setForm] = useState({
    candidate: '',
    job: '',
    scheduledAt: '',
    durationMinutes: 45,
    type: 'Technical',
    interviewerName: '',
    interviewerEmail: '',
    meetingLink: '',
    notes: '',
    status: 'scheduled',
  });

  useEffect(() => {
    if (interview) {
      setForm({
        candidate: interview.candidate?._id || interview.candidate || '',
        job: interview.job?._id || interview.job || '',
        scheduledAt: toDateTimeLocalInput(interview.scheduledAt),
        durationMinutes: interview.durationMinutes || 45,
        type: interview.type || 'Technical',
        interviewerName: interview.interviewerName || '',
        interviewerEmail: interview.interviewerEmail || '',
        meetingLink: interview.meetingLink || '',
        notes: interview.notes || '',
        status: interview.status || 'scheduled',
      });
    } else {
      const tomorrow = new Date(Date.now() + 86400000);
      tomorrow.setHours(11, 0, 0, 0);
      setForm({
        candidate: candidates[0]?._id || '',
        job: jobs[0]?._id || '',
        scheduledAt: toDateTimeLocalInput(tomorrow.toISOString()),
        durationMinutes: 45,
        type: 'Technical',
        interviewerName: '',
        interviewerEmail: '',
        meetingLink: '',
        notes: '',
        status: 'scheduled',
      });
    }
  }, [interview, open, candidates, jobs]);

  const set = (key) => (e) => setForm((prev) => ({ ...prev, [key]: e.target.value }));

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit({
      ...form,
      durationMinutes: Number(form.durationMinutes || 45),
      scheduledAt: new Date(form.scheduledAt).toISOString(),
    });
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={interview ? 'Reschedule / Edit Interview' : 'Schedule Interview'}
      subtitle="Candidates receive an automatic in-app notification upon scheduling."
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="label">Candidate *</label>
            <select className="input" required value={form.candidate} onChange={set('candidate')} disabled={Boolean(interview)}>
              <option value="">Select candidate</option>
              {candidates.map((c) => <option key={c._id} value={c._id}>{c.fullName} ({c.email})</option>)}
            </select>
          </div>
          <div>
            <label className="label">Job Opening *</label>
            <select className="input" required value={form.job} onChange={set('job')} disabled={Boolean(interview)}>
              <option value="">Select job</option>
              {jobs.map((j) => <option key={j._id} value={j._id}>{j.title}</option>)}
            </select>
          </div>
          <div>
            <label className="label">Date & Time *</label>
            <input className="input" type="datetime-local" required value={form.scheduledAt} onChange={set('scheduledAt')} />
          </div>
          <div>
            <label className="label">Interview Type *</label>
            <select className="input" value={form.type} onChange={set('type')}>
              {INTERVIEW_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
            </select>
          </div>
          <div>
            <label className="label">Interviewer Name *</label>
            <input className="input" required value={form.interviewerName} onChange={set('interviewerName')} placeholder="e.g. Vikrant Rao" />
          </div>
          <div>
            <label className="label">Interviewer Email</label>
            <input className="input" type="email" value={form.interviewerEmail} onChange={set('interviewerEmail')} />
          </div>
          <div>
            <label className="label">Duration (minutes)</label>
            <input className="input" type="number" min="15" max="240" value={form.durationMinutes} onChange={set('durationMinutes')} />
          </div>
          {interview && (
            <div>
              <label className="label">Status</label>
              <select className="input" value={form.status} onChange={set('status')}>
                {INTERVIEW_STATUSES.map((s) => (
                  <option key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</option>
                ))}
              </select>
            </div>
          )}
          <div className="sm:col-span-2">
            <label className="label">Meeting Link</label>
            <input className="input" value={form.meetingLink} onChange={set('meetingLink')} placeholder="https://meet.google.com/..." />
          </div>
          <div className="sm:col-span-2">
            <label className="label">Notes / Agenda</label>
            <textarea className="input min-h-[75px]" value={form.notes} onChange={set('notes')} placeholder="Topics to cover..." />
          </div>
        </div>
        <div className="flex justify-end gap-2 border-t border-slate-100 pt-4">
          <button type="button" className="btn-secondary" onClick={onClose}>Cancel</button>
          <button type="submit" className="btn-primary" disabled={saving}>
            {saving ? 'Saving...' : interview ? 'Save Changes' : 'Schedule Interview'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
