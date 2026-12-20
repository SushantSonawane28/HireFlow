export const APPLICATION_STATUSES = [
  'Applied',
  'Under Review',
  'Shortlisted',
  'Interview',
  'Selected',
  'Rejected',
];

export const JOB_STATUSES = ['draft', 'published', 'closed', 'archived'];

export const EMPLOYMENT_TYPES = [
  'Full-time',
  'Part-time',
  'Contract',
  'Internship',
  'Remote',
];

export const INTERVIEW_TYPES = ['Technical', 'HR', 'Managerial'];

export const INTERVIEW_STATUSES = ['scheduled', 'rescheduled', 'completed', 'cancelled'];

export const DEPARTMENTS = [
  'Engineering',
  'Design',
  'Product',
  'Analytics',
  'Quality',
  'Human Resources',
  'Sales',
  'Marketing',
];

export const CANDIDATE_SOURCES = ['Portal', 'Referral', 'LinkedIn', 'Agency', 'Direct'];

export const getAssetUrl = (path) => {
  if (!path) return '';
  if (/^https?:\/\//i.test(path)) return path;
  const base = import.meta.env.VITE_ASSET_URL || '';
  return `${base}${path}`;
};
