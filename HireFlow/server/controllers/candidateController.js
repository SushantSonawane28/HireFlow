const Candidate = require('../models/Candidate');
const Application = require('../models/Application');
const Interview = require('../models/Interview');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');

const normalizeSkills = (skills) => {
  if (Array.isArray(skills)) return skills.map((s) => String(s).trim()).filter(Boolean);
  if (typeof skills === 'string') {
    return skills.split(',').map((s) => s.trim()).filter(Boolean);
  }
  return [];
};

const ensureCandidateProfile = async (user) => {
  let candidate = await Candidate.findOne({ $or: [{ user: user._id }, { email: user.email }] });
  if (!candidate) {
    candidate = await Candidate.create({
      user: user._id,
      fullName: user.name,
      email: user.email,
      phone: user.phone || '',
      source: 'Portal',
    });
  } else if (!candidate.user) {
    candidate.user = user._id;
    await candidate.save();
  }
  return candidate;
};

// GET /api/candidates/me (Candidate Portal)
const getMyProfile = asyncHandler(async (req, res) => {
  const candidate = await ensureCandidateProfile(req.user);
  res.status(200).json({ success: true, data: { candidate } });
});

// PUT /api/candidates/me (Candidate Portal)
const updateMyProfile = asyncHandler(async (req, res) => {
  const candidate = await ensureCandidateProfile(req.user);
  const fields = ['fullName', 'phone', 'location', 'currentTitle', 'currentCompany', 'education', 'summary', 'portfolioUrl', 'linkedinUrl'];
  for (const field of fields) {
    if (req.body[field] !== undefined) candidate[field] = String(req.body[field]).trim();
  }
  if (req.body.experienceYears !== undefined) {
    candidate.experienceYears = Math.max(0, Number(req.body.experienceYears) || 0);
  }
  if (req.body.skills !== undefined) {
    candidate.skills = normalizeSkills(req.body.skills);
  }
  await candidate.save();
  res.status(200).json({ success: true, message: 'Candidate profile saved.', data: { candidate } });
});

// POST /api/candidates/me/resume
const uploadMyResume = asyncHandler(async (req, res, next) => {
  if (!req.file) return next(new AppError('Please attach a resume file (PDF, DOC, or DOCX).', 400));
  const candidate = await ensureCandidateProfile(req.user);
  candidate.resume = {
    originalName: req.file.originalname,
    filename: req.file.filename,
    url: `/uploads/resumes/${req.file.filename}`,
    mimeType: req.file.mimetype,
    size: req.file.size,
    uploadedAt: new Date(),
  };
  await candidate.save();
  res.status(200).json({
    success: true,
    message: 'Resume uploaded successfully.',
    data: { candidate },
  });
});

// GET /api/candidates (Admin / Recruiter)
const getCandidates = asyncHandler(async (req, res) => {
  const { search = '', skill = '', minExp = '', includeArchived = 'false', page = 1, limit = 10 } = req.query;
  const query = {};
  if (includeArchived !== 'true') query.isArchived = false;

  if (search.trim()) {
    const regex = new RegExp(search.trim(), 'i');
    query.$or = [
      { fullName: regex },
      { email: regex },
      { currentTitle: regex },
      { skills: regex },
      { location: regex },
    ];
  }
  if (skill.trim()) query.skills = new RegExp(skill.trim(), 'i');
  if (minExp !== '') query.experienceYears = { $gte: Number(minExp) || 0 };

  const pageNum = Math.max(1, Number(page) || 1);
  const limitNum = Math.min(50, Math.max(1, Number(limit) || 10));

  const [candidates, total] = await Promise.all([
    Candidate.find(query)
      .sort({ createdAt: -1 })
      .skip((pageNum - 1) * limitNum)
      .limit(limitNum)
      .lean(),
    Candidate.countDocuments(query),
  ]);

  const candIds = candidates.map((c) => c._id);
  const counts = await Application.aggregate([
    { $match: { candidate: { $in: candIds } } },
    { $group: { _id: '$candidate', count: { $sum: 1 } } },
  ]);
  const countMap = {};
  for (const c of counts) countMap[String(c._id)] = c.count;

  res.status(200).json({
    success: true,
    data: {
      candidates: candidates.map((c) => ({ ...c, applicationsCount: countMap[String(c._id)] || 0 })),
      pagination: {
        page: pageNum,
        limit: limitNum,
        total,
        totalPages: Math.max(1, Math.ceil(total / limitNum)),
      },
    },
  });
});

// GET /api/candidates/:id
const getCandidateById = asyncHandler(async (req, res, next) => {
  const candidate = await Candidate.findById(req.params.id).lean();
  if (!candidate) return next(new AppError('Candidate not found.', 404));

  const [applications, interviews] = await Promise.all([
    Application.find({ candidate: candidate._id })
      .sort({ createdAt: -1 })
      .populate('job', 'title department location status')
      .lean(),
    Interview.find({ candidate: candidate._id })
      .sort({ scheduledAt: -1 })
      .populate('job', 'title department')
      .lean(),
  ]);

  res.status(200).json({
    success: true,
    data: { candidate, applications, interviews },
  });
});

// POST /api/candidates
const createCandidate = asyncHandler(async (req, res, next) => {
  const exists = await Candidate.findOne({ email: req.body.email.toLowerCase() });
  if (exists) {
    return next(new AppError('A candidate with this email already exists.', 409));
  }

  const candidate = await Candidate.create({
    fullName: req.body.fullName,
    email: req.body.email,
    phone: req.body.phone || '',
    location: req.body.location || '',
    currentTitle: req.body.currentTitle || '',
    currentCompany: req.body.currentCompany || '',
    education: req.body.education || '',
    experienceYears: Number(req.body.experienceYears || 0),
    skills: normalizeSkills(req.body.skills),
    summary: req.body.summary || '',
    portfolioUrl: req.body.portfolioUrl || '',
    linkedinUrl: req.body.linkedinUrl || '',
    source: req.body.source || 'Direct',
    addedBy: req.user._id,
  });

  res.status(201).json({
    success: true,
    message: 'Candidate added successfully.',
    data: { candidate },
  });
});

// PUT /api/candidates/:id
const updateCandidate = asyncHandler(async (req, res, next) => {
  const candidate = await Candidate.findById(req.params.id);
  if (!candidate) return next(new AppError('Candidate not found.', 404));

  const fields = ['fullName', 'email', 'phone', 'location', 'currentTitle', 'currentCompany', 'education', 'summary', 'portfolioUrl', 'linkedinUrl', 'source', 'isArchived'];
  for (const field of fields) {
    if (req.body[field] !== undefined) candidate[field] = req.body[field];
  }
  if (req.body.experienceYears !== undefined) candidate.experienceYears = Number(req.body.experienceYears) || 0;
  if (req.body.skills !== undefined) candidate.skills = normalizeSkills(req.body.skills);

  await candidate.save();
  res.status(200).json({
    success: true,
    message: 'Candidate updated successfully.',
    data: { candidate },
  });
});

// POST /api/candidates/:id/resume
const uploadCandidateResume = asyncHandler(async (req, res, next) => {
  if (!req.file) return next(new AppError('Please attach a resume file.', 400));
  const candidate = await Candidate.findById(req.params.id);
  if (!candidate) return next(new AppError('Candidate not found.', 404));

  candidate.resume = {
    originalName: req.file.originalname,
    filename: req.file.filename,
    url: `/uploads/resumes/${req.file.filename}`,
    mimeType: req.file.mimetype,
    size: req.file.size,
    uploadedAt: new Date(),
  };
  await candidate.save();
  res.status(200).json({
    success: true,
    message: 'Resume uploaded successfully.',
    data: { candidate },
  });
});

// DELETE /api/candidates/:id (archives candidate to preserve history)
const deleteCandidate = asyncHandler(async (req, res, next) => {
  const candidate = await Candidate.findById(req.params.id);
  if (!candidate) return next(new AppError('Candidate not found.', 404));

  candidate.isArchived = true;
  await candidate.save();
  res.status(200).json({
    success: true,
    message: 'Candidate archived safely. Application history preserved.',
    data: { candidate },
  });
});

module.exports = {
  getMyProfile,
  updateMyProfile,
  uploadMyResume,
  getCandidates,
  getCandidateById,
  createCandidate,
  updateCandidate,
  uploadCandidateResume,
  deleteCandidate,
  ensureCandidateProfile,
};
