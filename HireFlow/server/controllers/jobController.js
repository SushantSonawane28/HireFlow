const Job = require('../models/Job');
const Application = require('../models/Application');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');

const normalizeSkills = (skills) => {
  if (Array.isArray(skills)) return skills.map((s) => String(s).trim()).filter(Boolean);
  if (typeof skills === 'string') {
    return skills.split(',').map((s) => s.trim()).filter(Boolean);
  }
  return [];
};

// GET /api/jobs
const getJobs = asyncHandler(async (req, res) => {
  const { search = '', department = '', location = '', status = '', employmentType = '', page = 1, limit = 10 } = req.query;
  const query = {};

  const isStaff = req.user && ['admin', 'recruiter'].includes(req.user.role);
  if (!isStaff) {
    query.status = 'published';
  } else if (status && status !== 'all') {
    query.status = status;
  } else {
    query.status = { $ne: 'archived' };
  }

  if (department && department !== 'all') query.department = department;
  if (location && location !== 'all') query.location = new RegExp(location.trim(), 'i');
  if (employmentType && employmentType !== 'all') query.employmentType = employmentType;

  if (search.trim()) {
    const regex = new RegExp(search.trim(), 'i');
    query.$or = [
      { title: regex },
      { department: regex },
      { location: regex },
      { requiredSkills: regex },
    ];
  }

  const pageNum = Math.max(1, Number(page) || 1);
  const limitNum = Math.min(50, Math.max(1, Number(limit) || 10));
  const skip = (pageNum - 1) * limitNum;

  const [jobs, total, departments, locations] = await Promise.all([
    Job.find(query)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limitNum)
      .populate('createdBy', 'name email role')
      .lean(),
    Job.countDocuments(query),
    Job.distinct('department'),
    Job.distinct('location'),
  ]);

  // Attach application count per job
  const jobIds = jobs.map((j) => j._id);
  const counts = await Application.aggregate([
    { $match: { job: { $in: jobIds } } },
    { $group: { _id: '$job', count: { $sum: 1 } } },
  ]);
  const countMap = {};
  for (const c of counts) countMap[String(c._id)] = c.count;

  const enriched = jobs.map((j) => ({
    ...j,
    applicantsCount: countMap[String(j._id)] || 0,
  }));

  res.status(200).json({
    success: true,
    data: {
      jobs: enriched,
      filters: { departments: departments.sort(), locations: locations.sort() },
      pagination: {
        page: pageNum,
        limit: limitNum,
        total,
        totalPages: Math.max(1, Math.ceil(total / limitNum)),
      },
    },
  });
});

// GET /api/jobs/:id
const getJobById = asyncHandler(async (req, res, next) => {
  const job = await Job.findById(req.params.id).populate('createdBy', 'name email').lean();
  if (!job) {
    return next(new AppError('Job not found.', 404));
  }

  const isStaff = req.user && ['admin', 'recruiter'].includes(req.user.role);
  if (!isStaff && job.status !== 'published') {
    return next(new AppError('This job posting is not currently open.', 404));
  }

  const applicantsCount = await Application.countDocuments({ job: job._id });
  res.status(200).json({
    success: true,
    data: { job: { ...job, applicantsCount } },
  });
});

// POST /api/jobs
const createJob = asyncHandler(async (req, res) => {
  const payload = {
    title: req.body.title,
    department: req.body.department,
    description: req.body.description,
    requiredSkills: normalizeSkills(req.body.requiredSkills),
    experience: req.body.experience,
    location: req.body.location,
    employmentType: req.body.employmentType || 'Full-time',
    salaryRange: {
      min: Number(req.body.salaryRange?.min ?? req.body.salaryMin ?? 0),
      max: Number(req.body.salaryRange?.max ?? req.body.salaryMax ?? 0),
      currency: req.body.salaryRange?.currency || 'INR',
    },
    deadline: req.body.deadline,
    openings: Number(req.body.openings || 1),
    status: req.body.status || 'published',
    createdBy: req.user._id,
  };

  const job = await Job.create(payload);
  res.status(201).json({
    success: true,
    message: 'Job created successfully.',
    data: { job },
  });
});

// PUT /api/jobs/:id
const updateJob = asyncHandler(async (req, res, next) => {
  const job = await Job.findById(req.params.id);
  if (!job) return next(new AppError('Job not found.', 404));

  const updatable = ['title', 'department', 'description', 'experience', 'location', 'employmentType', 'deadline', 'status', 'openings'];
  for (const field of updatable) {
    if (req.body[field] !== undefined) job[field] = req.body[field];
  }
  if (req.body.requiredSkills !== undefined) {
    job.requiredSkills = normalizeSkills(req.body.requiredSkills);
  }
  if (req.body.salaryRange || req.body.salaryMin !== undefined || req.body.salaryMax !== undefined) {
    job.salaryRange = {
      min: Number(req.body.salaryRange?.min ?? req.body.salaryMin ?? job.salaryRange.min),
      max: Number(req.body.salaryRange?.max ?? req.body.salaryMax ?? job.salaryRange.max),
      currency: req.body.salaryRange?.currency || job.salaryRange.currency || 'INR',
    };
  }

  await job.save();
  res.status(200).json({
    success: true,
    message: 'Job updated successfully.',
    data: { job },
  });
});

// DELETE /api/jobs/:id — archives job safely to preserve application history
const deleteJob = asyncHandler(async (req, res, next) => {
  const job = await Job.findById(req.params.id);
  if (!job) return next(new AppError('Job not found.', 404));

  const linkedApps = await Application.countDocuments({ job: job._id });
  if (req.query.permanent === 'true' && linkedApps === 0) {
    await job.deleteOne();
    return res.status(200).json({
      success: true,
      message: 'Job permanently deleted.',
    });
  }

  job.status = 'archived';
  await job.save();
  res.status(200).json({
    success: true,
    message: linkedApps > 0
      ? `Job archived safely. ${linkedApps} application record(s) preserved.`
      : 'Job archived successfully.',
    data: { job },
  });
});

module.exports = { getJobs, getJobById, createJob, updateJob, deleteJob };
