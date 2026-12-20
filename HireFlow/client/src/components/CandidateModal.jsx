import React, { useEffect, useState } from 'react';
import Modal from './Modal';
import { CANDIDATE_SOURCES } from '../utils/constants';

const initialForm = {
  fullName: '',
  email: '',
  phone: '',
  location: '',
  currentTitle: '',
  currentCompany: '',
  education: '',
  experienceYears: '',
  skills: '',
  source: 'Direct',
  summary: '',
};

export default function CandidateModal({ open, onClose, onSubmit, candidate, saving }) {
  const [form, setForm] = useState(initialForm);
  const [resumeFile, setResumeFile] = useState(null);

  useEffect(() => {
    setResumeFile(null);
    if (candidate) {
      setForm({
        fullName: candidate.fullName || '',
        email: candidate.email || '',
        phone: candidate.phone || '',
        location: candidate.location || '',
        currentTitle: candidate.currentTitle || '',
        currentCompany: candidate.currentCompany || '',
        education: candidate.education || '',
        experienceYears: candidate.experienceYears ?? '',
        skills: (candidate.skills || []).join(', '),
        source: candidate.source || 'Direct',
        summary: candidate.summary || '',
      });
    } else {
      setForm(initialForm);
    }
  }, [candidate, open]);

  const set = (key) => (e) => setForm((prev) => ({ ...prev, [key]: e.target.value }));

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit(
      {
        ...form,
        experienceYears: Number(form.experienceYears || 0),
        skills: form.skills
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
      },
      resumeFile
    );
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={candidate ? 'Edit Candidate' : 'Add Candidate'}
      subtitle="Attach a PDF, DOC, or DOCX resume (up to 5 MB)."
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="label">Full Name *</label>
            <input className="input" required value={form.fullName} onChange={set('fullName')} />
          </div>
          <div>
            <label className="label">Email *</label>
            <input className="input" type="email" required value={form.email} onChange={set('email')} />
          </div>
          <div>
            <label className="label">Phone</label>
            <input className="input" value={form.phone} onChange={set('phone')} placeholder="+91 98..." />
          </div>
          <div>
            <label className="label">Location</label>
            <input className="input" value={form.location} onChange={set('location')} placeholder="Pune / Mumbai" />
          </div>
          <div>
            <label className="label">Current Title</label>
            <input className="input" value={form.currentTitle} onChange={set('currentTitle')} />
          </div>
          <div>
            <label className="label">Current Company</label>
            <input className="input" value={form.currentCompany} onChange={set('currentCompany')} />
          </div>
          <div>
            <label className="label">Experience (Years)</label>
            <input className="input" type="number" step="0.5" min="0" value={form.experienceYears} onChange={set('experienceYears')} />
          </div>
          <div>
            <label className="label">Source</label>
            <select className="input" value={form.source} onChange={set('source')}>
              {CANDIDATE_SOURCES.map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
          </div>
          <div className="sm:col-span-2">
            <label className="label">Education</label>
            <input className="input" value={form.education} onChange={set('education')} placeholder="B.E. Computer Engineering" />
          </div>
          <div className="sm:col-span-2">
            <label className="label">Skills (comma-separated)</label>
            <input className="input" value={form.skills} onChange={set('skills')} placeholder="React, Node.js, MongoDB, SQL" />
          </div>
          <div className="sm:col-span-2">
            <label className="label">Resume (PDF/DOC/DOCX)</label>
            <input
              type="file"
              accept=".pdf,.doc,.docx"
              onChange={(e) => setResumeFile(e.target.files?.[0] || null)}
              className="block w-full text-xs text-slate-600 file:mr-3 file:rounded-lg file:border-0 file:bg-indigo-50 file:px-3 file:py-2 file:text-xs file:font-medium file:text-indigo-700 hover:file:bg-indigo-100"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="label">Summary</label>
            <textarea className="input min-h-[80px]" value={form.summary} onChange={set('summary')} />
          </div>
        </div>
        <div className="flex justify-end gap-2 border-t border-slate-100 pt-4">
          <button type="button" className="btn-secondary" onClick={onClose}>Cancel</button>
          <button type="submit" className="btn-primary" disabled={saving}>
            {saving ? 'Saving...' : candidate ? 'Save Changes' : 'Add Candidate'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
