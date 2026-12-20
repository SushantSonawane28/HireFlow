const Application = require('../models/Application');
const Job = require('../models/Job');
const Candidate = require('../models/Candidate');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');
const { computeSkillMatch } = require('../services/dashboardService');
const { createNotification, notifyStaff } = require('../services/notificationService');
const { ensureCandidateProfile } = require('./candidateController');

// GET /api/applications
const getApplications = asyncHandler(async (req, res) => {
  const { search = '', job = '', status = '', page = 1, limit = 50 } = req.query;
  const query = {};

  if (req.user.role === 'candidate') {
    const candidate = await ensureCandidateProfile(req.user);
    query.candidate = candidate._id;
  }

  if (job && job !== 'all') query.job = job;
  if (status && status !== 'all') query.status = status;

  const pageNum = Math.max(1, Number(page) || 1);
  const limitNum = Math.min(100, Math.max(1, Number(limit) || 50));

  let applications = await Application.find(query)
    .sort({ createdAt: -1 })
    .populate('candidate', 'fullName email phone skills experienceYears currentTitle location resume user')
    .populate('job', 'title department location employmentType status requiredSkills')
    .populate('notes.author', 'name role')
    .populate('statusHistory.changedBy', 'name role')
    .lean();

  if (search.trim()) {
    const term = search.trim().toLowerCase();
    applications = applications.filter(
      (a) =>
        (a.candidate?.fullName || '').toLowerCase().includes(term) ||
        (a.candidate?.email || '').toLowerCase().includes(term) ||
        (a.job?.title || '').toLowerCase().includes(term) ||
        (a.job?.department || '').toLowerCase().includes(term)
    );
  }

  const total = applications.length;
  const paged = applications.slice((pageNum - 1) * limitNum, pageNum * limitNum);

  res.status(200).json({
    success: true,
    data: {
      applications: paged,
      pagination: {
        page: pageNum,
        limit: limitNum,
        total,
        totalPages: Math.max(1, Math.ceil(total / limitNum)),
      },
    },
  });
});

// POST /api/applications
const createApplication = asyncHandler(async (req, res, next) => {
  const job = await Job.findById(req.body.job);
  if (!job) return next(new AppError('Selected job does not exist.', 404));
  if (req.user.role === 'candidate' && job.status !== 'published') {
    return next(new AppError('This job is no longer accepting applications.', 400));
  }

  let candidate;
  if (req.user.role === 'candidate') {
    candidate = await ensureCandidateProfile(req.user);
  } else if (req.body.candidate) {
    candidate = await Candidate.findById(req.body.candidate);
    if (!candidate) return next(new AppError('Selected candidate not found.', 404));
  } else {
    return next(new AppError('Candidate ID is required.', 400));
  }

  const duplicate = await Application.findOne({ job: job._id, candidate: candidate._id });
  if (duplicate) {
    return next(new AppError('An application for this job already exists.', 409));
  }

  const matchScore = computeSkillMatch(candidate.skills, job.requiredSkills);

  const application = await Application.create({
    job: job._id,
    candidate: candidate._id,
    coverNote: req.body.coverNote || '',
    resumeUrl: req.file ? `/uploads/resumes/${req.file.filename}` : candidate.resume?.url || '',
    resumeName: req.file ? req.file.originalname : candidate.resume?.originalName || '',
    matchScore,
    statusHistory: [
      { status: 'Applied', changedBy: req.user._id, note: 'Application submitted' },
    ],
  });

  if (req.file) {
    candidate.resume = {
      originalName: req.file.originalname,
      filename: req.file.filename,
      url: `/uploads/resumes/${req.file.filename}`,
      mimeType: req.file.mimetype,
      size: req.file.size,
      uploadedAt: new Date(),
    };
    await candidate.save();
  }

  await notifyStaff({
    type: 'application_received',
    title: 'New Application Received',
    message: `${candidate.fullName} applied for ${job.title}.`,
    relatedModel: 'Application',
    relatedId: application._id,
  });

  const populated = await Application.findById(application._id)
    .populate('candidate', 'fullName email skills experienceYears currentTitle resume')
    .populate('job', 'title department location status')
    .lean();

  res.status(201).json({
    success: true,
    message: 'Application submitted successfully.',
    data: { application: populated },
  });
});

// PATCH /api/applications/:id/status
const updateApplicationStatus = asyncHandler(async (req, res, next) => {
  const { status, note = '' } = req.body;
  const application = await Application.findById(req.params.id)
    .populate('candidate', 'fullName user')
    .populate('job', 'title');

  if (!application) return next(new AppError('Application not found.', 404));

  const previousStatus = application.status;
  application.status = status;
  application.statusHistory.push({
    status,
    changedBy: req.user._id,
    note: note || `Moved from ${previousStatus} to ${status}`,
    changedAt: new Date(),
  });
  await application.save();

  if (application.candidate?.user) {
    await createNotification({
      recipient: application.candidate.user,
      type: 'status_changed',
      title: `Application Status Updated: ${status}`,
      message: `Your application for ${application.job?.title || 'a role'} moved to "${status}".`,
      relatedModel: 'Application',
      relatedId: application._id,
    });
  }

  const updated = await Application.findById(application._id)
    .populate('candidate', 'fullName email phone skills experienceYears currentTitle resume')
    .populate('job', 'title department location status')
    .populate('notes.author', 'name role')
    .populate('statusHistory.changedBy', 'name role')
    .lean();

  res.status(200).json({
    success: true,
    message: `Application status updated to ${status}.`,
    data: { application: updated },
  });
});

// POST /api/applications/:id/notes
const addApplicationNote = asyncHandler(async (req, res, next) => {
  const application = await Application.findById(req.params.id);
  if (!application) return next(new AppError('Application not found.', 404));

  application.notes.push({
    text: req.body.text,
    author: req.user._id,
    createdAt: new Date(),
  });
  await application.save();

  const updated = await Application.findById(application._id)
    .populate('candidate', 'fullName email currentTitle')
    .populate('job', 'title department')
    .populate('notes.author', 'name role')
    .lean();

  res.status(201).json({
    success: true,
    message: 'Recruiter note added.',
    data: { application: updated },
  });
});

module.exports = {
  getApplications,
  createApplication,
  updateApplicationStatus,
  addApplicationNote,
};
