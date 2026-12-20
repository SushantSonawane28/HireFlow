const Job = require('../models/Job');
const Candidate = require('../models/Candidate');
const Application = require('../models/Application');
const Interview = require('../models/Interview');

const monthLabel = (year, month) => {
  const d = new Date(year, month - 1, 1);
  return d.toLocaleString('en-IN', { month: 'short', year: '2-digit' });
};

const getOverviewStats = async () => {
  const [
    totalJobs,
    activeJobs,
    totalCandidates,
    totalApplications,
    interviewsScheduled,
    selectedCandidates,
    rejectedApplications,
    statusBreakdownAgg,
    monthlyAgg,
    recentApplications,
    upcomingInterviews,
  ] = await Promise.all([
    Job.countDocuments({ status: { $ne: 'archived' } }),
    Job.countDocuments({ status: 'published' }),
    Candidate.countDocuments({ isArchived: false }),
    Application.countDocuments(),
    Interview.countDocuments({
      status: { $in: ['scheduled', 'rescheduled'] },
      scheduledAt: { $gte: new Date(Date.now() - 24 * 60 * 60 * 1000) },
    }),
    Application.countDocuments({ status: 'Selected' }),
    Application.countDocuments({ status: 'Rejected' }),
    Application.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]),
    Application.aggregate([
      {
        $match: {
          appliedAt: { $gte: new Date(new Date().setMonth(new Date().getMonth() - 5)) },
        },
      },
      {
        $group: {
          _id: { year: { $year: '$appliedAt' }, month: { $month: '$appliedAt' } },
          applications: { $sum: 1 },
          selected: { $sum: { $cond: [{ $eq: ['$status', 'Selected'] }, 1, 0] } },
          interviewed: { $sum: { $cond: [{ $eq: ['$status', 'Interview'] }, 1, 0] } },
        },
      },
      { $sort: { '_id.year': 1, '_id.month': 1 } },
    ]),
    Application.find()
      .sort({ createdAt: -1 })
      .limit(6)
      .populate('candidate', 'fullName email currentTitle')
      .populate('job', 'title department location')
      .lean(),
    Interview.find({ status: { $in: ['scheduled', 'rescheduled'] } })
      .sort({ scheduledAt: 1 })
      .limit(5)
      .populate('candidate', 'fullName email')
      .populate('job', 'title department')
      .lean(),
  ]);

  const statusMap = {};
  for (const row of statusBreakdownAgg) statusMap[row._id] = row.count;

  const funnel = Application.STATUSES.map((status) => ({
    stage: status,
    count: statusMap[status] || 0,
  }));

  // Ensure last 6 months always render cleanly in chart even with zero records in a month
  const monthlyMap = {};
  for (const row of monthlyAgg) {
    monthlyMap[`${row._id.year}-${row._id.month}`] = row;
  }
  const trends = [];
  const now = new Date();
  for (let i = 5; i >= 0; i -= 1) {
    const dt = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const key = `${dt.getFullYear()}-${dt.getMonth() + 1}`;
    const entry = monthlyMap[key];
    trends.push({
      month: monthLabel(dt.getFullYear(), dt.getMonth() + 1),
      applications: entry ? entry.applications : 0,
      interviewed: entry ? entry.interviewed : 0,
      selected: entry ? entry.selected : 0,
    });
  }

  // Recent recruitment activity feed composed from real collections
  const activity = [];
  for (const app of recentApplications.slice(0, 4)) {
    activity.push({
      id: `app-${app._id}`,
      type: 'application',
      title: `${app.candidate?.fullName || 'Candidate'} applied for ${app.job?.title || 'a role'}`,
      status: app.status,
      timestamp: app.createdAt,
    });
  }
  for (const iv of upcomingInterviews.slice(0, 4)) {
    activity.push({
      id: `iv-${iv._id}`,
      type: 'interview',
      title: `${iv.type} interview scheduled with ${iv.candidate?.fullName || 'Candidate'}`,
      status: iv.status,
      timestamp: iv.updatedAt || iv.createdAt,
    });
  }
  activity.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));

  return {
    kpis: {
      totalJobs,
      activeJobs,
      totalCandidates,
      totalApplications,
      interviewsScheduled,
      selectedCandidates,
      rejectedApplications,
    },
    funnel,
    trends,
    recentApplications,
    upcomingInterviews,
    recentActivity: activity.slice(0, 6),
  };
};

const getAnalyticsData = async () => {
  const overview = await getOverviewStats();

  const [applicationsByJob, applicationsByDept, interviewTypeStats] = await Promise.all([
    Application.aggregate([
      { $group: { _id: '$job', count: { $sum: 1 }, selected: { $sum: { $cond: [{ $eq: ['$status', 'Selected'] }, 1, 0] } }, rejected: { $sum: { $cond: [{ $eq: ['$status', 'Rejected'] }, 1, 0] } } } },
      { $lookup: { from: 'jobs', localField: '_id', foreignField: '_id', as: 'jobDoc' } },
      { $unwind: { path: '$jobDoc', preserveNullAndEmptyArrays: true } },
      {
        $project: {
          jobTitle: { $ifNull: ['$jobDoc.title', 'Archived Role'] },
          department: { $ifNull: ['$jobDoc.department', 'General'] },
          applications: '$count',
          selected: 1,
          rejected: 1,
        },
      },
      { $sort: { applications: -1 } },
      { $limit: 10 },
    ]),
    Application.aggregate([
      { $lookup: { from: 'jobs', localField: 'job', foreignField: '_id', as: 'jobDoc' } },
      { $unwind: { path: '$jobDoc', preserveNullAndEmptyArrays: true } },
      { $group: { _id: { $ifNull: ['$jobDoc.department', 'Other'] }, count: { $sum: 1 } } },
      { $project: { name: '$_id', value: '$count', _id: 0 } },
      { $sort: { value: -1 } },
    ]),
    Interview.aggregate([
      { $group: { _id: '$type', count: { $sum: 1 } } },
      { $project: { name: '$_id', value: '$count', _id: 0 } },
    ]),
  ]);

  const totalApps = overview.kpis.totalApplications || 0;
  const reachedInterview = overview.funnel
    .filter((f) => ['Interview', 'Selected'].includes(f.stage))
    .reduce((acc, item) => acc + item.count, 0);

  const interviewConversionRate =
    totalApps > 0 ? Number(((reachedInterview / totalApps) * 100).toFixed(1)) : 0;
  const selectionRate =
    totalApps > 0 ? Number(((overview.kpis.selectedCandidates / totalApps) * 100).toFixed(1)) : 0;

  return {
    ...overview,
    metrics: {
      interviewConversionRate,
      selectionRate,
      rejectionRate:
        totalApps > 0 ? Number(((overview.kpis.rejectedApplications / totalApps) * 100).toFixed(1)) : 0,
    },
    applicationsByJob,
    applicationsByDept,
    interviewTypeStats,
  };
};

const computeSkillMatch = (candidateSkills = [], jobSkills = []) => {
  if (!jobSkills.length) return 60;
  const candSet = new Set(candidateSkills.map((s) => s.trim().toLowerCase()).filter(Boolean));
  const jobClean = jobSkills.map((s) => s.trim().toLowerCase()).filter(Boolean);
  if (!jobClean.length) return 60;
  let matched = 0;
  for (const s of jobClean) {
    if (candSet.has(s)) matched += 1;
  }
  return Math.min(100, Math.round((matched / jobClean.length) * 100));
};

module.exports = { getOverviewStats, getAnalyticsData, computeSkillMatch };
