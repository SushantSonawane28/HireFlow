import React from 'react';

const STATUS_STYLES = {
  // Application statuses
  Applied: 'bg-sky-50 text-sky-700 border-sky-200',
  'Under Review': 'bg-amber-50 text-amber-700 border-amber-200',
  Shortlisted: 'bg-indigo-50 text-indigo-700 border-indigo-200',
  Interview: 'bg-purple-50 text-purple-700 border-purple-200',
  Selected: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  Rejected: 'bg-rose-50 text-rose-700 border-rose-200',
  // Job statuses
  published: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  draft: 'bg-slate-100 text-slate-600 border-slate-200',
  closed: 'bg-amber-50 text-amber-700 border-amber-200',
  archived: 'bg-slate-100 text-slate-500 border-slate-200',
  // Interview statuses
  scheduled: 'bg-indigo-50 text-indigo-700 border-indigo-200',
  rescheduled: 'bg-amber-50 text-amber-700 border-amber-200',
  completed: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  cancelled: 'bg-rose-50 text-rose-700 border-rose-200',
  // Roles
  admin: 'bg-indigo-50 text-indigo-700 border-indigo-200',
  recruiter: 'bg-sky-50 text-sky-700 border-sky-200',
  candidate: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  // Types
  Technical: 'bg-blue-50 text-blue-700 border-blue-200',
  HR: 'bg-pink-50 text-pink-700 border-pink-200',
  Managerial: 'bg-violet-50 text-violet-700 border-violet-200',
};

export default function Badge({ label, variant }) {
  const key = variant || label;
  const cls = STATUS_STYLES[key] || 'bg-slate-100 text-slate-600 border-slate-200';
  const text = typeof label === 'string' ? label.charAt(0).toUpperCase() + label.slice(1) : label;
  return (
    <span className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium whitespace-nowrap ${cls}`}>
      {text}
    </span>
  );
}
