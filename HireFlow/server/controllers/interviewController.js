const Interview = require('../models/Interview');
const Application = require('../models/Application');
const Candidate = require('../models/Candidate');
const Job = require('../models/Job');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');
const { createNotification } = require('../services/notificationService');
const { ensureCandidateProfile } = require('./candidateController');

// GET /api/interviews
const getInterviews = asyncHandler(async (req, res) => {
  const { status = '', type = '', search = '' } = req.query;
  const query = {};

  if (req.user.role === 'candidate') {
    const candidate = await ensureCandidateProfile(req.user);
    query.candidate = candidate._id;
  }

  if (status && status !== 'all') query.status = status;
  if (type && type !== 'all') query.type = type;

  let interviews = await Interview.find(query)
    .sort({ scheduledAt: 1 })
    .populate('candidate', 'fullName email phone currentTitle user')
    .populate('job', 'title department location')
    .populate('scheduledBy', 'name role')
    .lean();

  if (search.trim()) {
    const term = search.trim().toLowerCase();
    interviews = interviews.filter(
      (i) =>
        (i.candidate?.fullName || '').toLowerCase().includes(term) ||
        (i.job?.title || '').toLowerCase().includes(term) ||
        (i.interviewerName || '').toLowerCase().includes(term)
    );
  }

  res.status(200).json({ success: true, data: { interviews } });
});

// POST /api/interviews
const createInterview = asyncHandler(async (req, res, next) => {
  const [candidate, job] = await Promise.all([
    Candidate.findById(req.body.candidate),
    Job.findById(req.body.job),
  ]);
  if (!candidate) return next(new AppError('Selected candidate not found.', 404));
  if (!job) return next(new AppError('Selected job not found.', 404));

  let appId = req.body.application || null;
  if (!appId) {
    const linked = await Application.findOne({ candidate: candidate._id, job: job._id });
    if (linked) appId = linked._id;
  }

  const interview = await Interview.create({
    application: appId,
    candidate: candidate._id,
    job: job._id,
    scheduledAt: req.body.scheduledAt,
    durationMinutes: Number(req.body.durationMinutes || 45),
    type: req.body.type,
    interviewerName: req.body.interviewerName,
    interviewerEmail: req.body.interviewerEmail || '',
    meetingLink: req.body.meetingLink || '',
    notes: req.body.notes || '',
    status: 'scheduled',
    scheduledBy: req.user._id,
  });

  if (appId) {
    const app = await Application.findById(appId);
    if (app && !['Selected', 'Rejected', 'Interview'].includes(app.status)) {
      app.status = 'Interview';
      app.statusHistory.push({
        status: 'Interview',
        changedBy: req.user._id,
        note: `${req.body.type} interview scheduled`,
      });
      await app.save();
    }
  }

  if (candidate.user) {
    await createNotification({
      recipient: candidate.user,
      type: 'interview_scheduled',
      title: `${req.body.type} Interview Scheduled`,
      message: `Your ${req.body.type} interview for ${job.title} is set for ${new Date(req.body.scheduledAt).toLocaleString('en-IN')}.`,
      relatedModel: 'Interview',
      relatedId: interview._id,
    });
  }

  const populated = await Interview.findById(interview._id)
    .populate('candidate', 'fullName email currentTitle')
    .populate('job', 'title department location')
    .lean();

  res.status(201).json({
    success: true,
    message: 'Interview scheduled successfully.',
    data: { interview: populated },
  });
});

// PUT /api/interviews/:id
const updateInterview = asyncHandler(async (req, res, next) => {
  const interview = await Interview.findById(req.params.id)
    .populate('candidate', 'fullName user')
    .populate('job', 'title');
  if (!interview) return next(new AppError('Interview not found.', 404));

  const timeChanged =
    req.body.scheduledAt &&
    new Date(req.body.scheduledAt).getTime() !== new Date(interview.scheduledAt).getTime();

  const updatable = ['scheduledAt', 'durationMinutes', 'type', 'interviewerName', 'interviewerEmail', 'meetingLink', 'notes', 'status'];
  for (const field of updatable) {
    if (req.body[field] !== undefined) interview[field] = req.body[field];
  }
  if (timeChanged && !req.body.status) {
    interview.status = 'rescheduled';
  }
  await interview.save();

  if (interview.candidate?.user && (timeChanged || req.body.status === 'cancelled')) {
    await createNotification({
      recipient: interview.candidate.user,
      type: req.body.status === 'cancelled' ? 'interview_cancelled' : 'interview_rescheduled',
      title:
        req.body.status === 'cancelled' ? 'Interview Cancelled' : 'Interview Rescheduled',
      message:
        req.body.status === 'cancelled'
          ? `Your interview for ${interview.job?.title || 'the role'} has been cancelled.`
          : `Your ${interview.type} interview for ${interview.job?.title || 'the role'} was moved to ${new Date(interview.scheduledAt).toLocaleString('en-IN')}.`,
      relatedModel: 'Interview',
      relatedId: interview._id,
    });
  }

  const updated = await Interview.findById(interview._id)
    .populate('candidate', 'fullName email currentTitle')
    .populate('job', 'title department location')
    .lean();

  res.status(200).json({
    success: true,
    message: 'Interview updated successfully.',
    data: { interview: updated },
  });
});

// PATCH /api/interviews/:id/feedback
const saveFeedback = asyncHandler(async (req, res, next) => {
  const interview = await Interview.findById(req.params.id);
  if (!interview) return next(new AppError('Interview not found.', 404));

  interview.feedback = {
    rating: Number(req.body.rating),
    strengths: req.body.strengths || '',
    concerns: req.body.concerns || '',
    recommendation: req.body.recommendation || '',
    notes: req.body.notes || '',
    submittedBy: req.user._id,
    submittedAt: new Date(),
  };
  interview.status = 'completed';
  await interview.save();

  const updated = await Interview.findById(interview._id)
    .populate('candidate', 'fullName email currentTitle')
    .populate('job', 'title department location')
    .lean();

  res.status(200).json({
    success: true,
    message: 'Interview feedback saved.',
    data: { interview: updated },
  });
});

// DELETE /api/interviews/:id
const deleteInterview = asyncHandler(async (req, res, next) => {
  const interview = await Interview.findById(req.params.id);
  if (!interview) return next(new AppError('Interview not found.', 404));

  await interview.deleteOne();
  res.status(200).json({
    success: true,
    message: 'Interview removed successfully.',
  });
});

module.exports = {
  getInterviews,
  createInterview,
  updateInterview,
  saveFeedback,
  deleteInterview,
};
