const Application = require('../models/Application');
const asyncHandler = require('../utils/asyncHandler');
const { getOverviewStats, getAnalyticsData } = require('../services/dashboardService');

const csvCell = (value) => {
  let str = value === null || value === undefined ? '' : String(value);
  if (/^[=+\-@\t\r]/.test(str)) {
    str = `'${str}`;
  }
  return `"${str.replace(/"/g, '""')}"`;
};

// GET /api/dashboard/stats
const getDashboardStats = asyncHandler(async (_req, res) => {
  const data = await getOverviewStats();
  res.status(200).json({ success: true, data });
});

// GET /api/dashboard/analytics
const getAnalytics = asyncHandler(async (_req, res) => {
  const data = await getAnalyticsData();
  res.status(200).json({ success: true, data });
});

// GET /api/dashboard/export-csv
const exportApplicationsCSV = asyncHandler(async (_req, res) => {
  const applications = await Application.find()
    .sort({ createdAt: -1 })
    .populate('candidate', 'fullName email phone experienceYears currentTitle')
    .populate('job', 'title department location employmentType')
    .lean();

  const headers = [
    'Application ID',
    'Candidate Name',
    'Email',
    'Phone',
    'Experience (Years)',
    'Job Title',
    'Department',
    'Location',
    'Status',
    'Skill Match (%)',
    'Applied Date',
  ];

  const rows = applications.map((a) => [
    a._id,
    a.candidate?.fullName || '',
    a.candidate?.email || '',
    a.candidate?.phone || '',
    a.candidate?.experienceYears ?? 0,
    a.job?.title || '',
    a.job?.department || '',
    a.job?.location || '',
    a.status,
    a.matchScore ?? 0,
    a.appliedAt ? new Date(a.appliedAt).toISOString().split('T')[0] : '',
  ]);

  const csv = [headers.map(csvCell).join(','), ...rows.map((r) => r.map(csvCell).join(','))].join('\n');
  res.setHeader('Content-Type', 'text/csv; charset=utf-8');
  res.setHeader('Content-Disposition', 'attachment; filename="hireflow-recruitment-report.csv"');
  res.status(200).send(csv);
});

module.exports = { getDashboardStats, getAnalytics, exportApplicationsCSV };
