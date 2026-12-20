import React, { useEffect, useState } from 'react';
import Modal from './Modal';
import { DEPARTMENTS, EMPLOYMENT_TYPES, JOB_STATUSES } from '../utils/constants';

const initialForm = {
  title: '',
  department: 'Engineering',
  description: '',
  requiredSkills: '',
  experience: '1-3 years',
  location: 'Navi Mumbai',
  employmentType: 'Full-time',
  salaryMin: '',
  salaryMax: '',
  deadline: '',
  openings: 1,
  status: 'published',
};

export default function JobModal({ open, onClose, onSubmit, job, saving }) {
  const [form, setForm] = useState(initialForm);

  useEffect(() => {
    if (job) {
      setForm({
        title: job.title || '',
        department: job.department || 'Engineering',
        description: job.description || '',
        requiredSkills: (job.requiredSkills || []).join(', '),
        experience: job.experience || '',
        location: job.location || '',
        employmentType: job.employmentType || 'Full-time',
        salaryMin: job.salaryRange?.min ?? '',
        salaryMax: job.salaryRange?.max ?? '',
        deadline: job.deadline ? new Date(job.deadline).toISOString().split('T')[0] : '',
        openings: job.openings || 1,
        status: job.status || 'published',
      });
    } else {
      const nextMonth = new Date(Date.now() + 30 * 86400000).toISOString().split('T')[0];
      setForm({ ...initialForm, deadline: nextMonth });
    }
  }, [job, open]);

  const set = (key) => (e) => setForm((prev) => ({ ...prev, [key]: e.target.value }));

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit({
      title: form.title,
      department: form.department,
      description: form.description,
      requiredSkills: form.requiredSkills
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      experience: form.experience,
      location: form.location,
      employmentType: form.employmentType,
      salaryRange: {
        min: Number(form.salaryMin || 0),
        max: Number(form.salaryMax || 0),
        currency: 'INR',
      },
      deadline: form.deadline,
      openings: Number(form.openings || 1),
      status: form.status,
    });
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={job ? 'Edit Job Opening' : 'Create Job Opening'}
      subtitle="Published roles are visible to candidates inside the Candidate Portal."
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label className="label">Job Title *</label>
            <input className="input" required value={form.title} onChange={set('title')} placeholder="e.g. Senior React Developer" />
          </div>
          <div>
            <label className="label">Department *</label>
            <select className="input" value={form.department} onChange={set('department')}>
              {DEPARTMENTS.map((d) => <option key={d} value={d}>{d}</option>)}
            </select>
          </div>
          <div>
            <label className="label">Location *</label>
            <input className="input" required value={form.location} onChange={set('location')} placeholder="e.g. Navi Mumbai / Remote" />
          </div>
          <div>
            <label className="label">Employment Type</label>
            <select className="input" value={form.employmentType} onChange={set('employmentType')}>
              {EMPLOYMENT_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
            </select>
          </div>
          <div>
            <label className="label">Experience *</label>
            <input className="input" required value={form.experience} onChange={set('experience')} placeholder="e.g. 2-4 years" />
          </div>
          <div>
            <label className="label">Min Salary (₹ Annual)</label>
            <input className="input" type="number" min="0" value={form.salaryMin} onChange={set('salaryMin')} placeholder="800000" />
          </div>
          <div>
            <label className="label">Max Salary (₹ Annual)</label>
            <input className="input" type="number" min="0" value={form.salaryMax} onChange={set('salaryMax')} placeholder="1400000" />
          </div>
          <div>
            <label className="label">Application Deadline *</label>
            <input className="input" type="date" required value={form.deadline} onChange={set('deadline')} />
          </div>
          <div>
            <label className="label">Status</label>
            <select className="input" value={form.status} onChange={set('status')}>
              {JOB_STATUSES.map((s) => (
                <option key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="label">Openings</label>
            <input className="input" type="number" min="1" value={form.openings} onChange={set('openings')} />
          </div>
          <div>
            <label className="label">Required Skills (comma-separated)</label>
            <input className="input" value={form.requiredSkills} onChange={set('requiredSkills')} placeholder="React, Node.js, MongoDB" />
          </div>
          <div className="sm:col-span-2">
            <label className="label">Job Description *</label>
            <textarea className="input min-h-[110px]" required value={form.description} onChange={set('description')} placeholder="Outline responsibilities, stack, and expectations..." />
          </div>
        </div>
        <div className="flex justify-end gap-2 border-t border-slate-100 pt-4">
          <button type="button" className="btn-secondary" onClick={onClose}>Cancel</button>
          <button type="submit" className="btn-primary" disabled={saving}>
            {saving ? 'Saving...' : job ? 'Save Changes' : 'Create Job'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
