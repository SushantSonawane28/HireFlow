const User = require('../models/User');
const Candidate = require('../models/Candidate');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');
const { generateToken } = require('../utils/tokenUtils');

// POST /api/auth/register — public registration creates candidate accounts only (prevents role escalation)
const register = asyncHandler(async (req, res, next) => {
  const { name, email, password, phone = '' } = req.body;

  const existing = await User.findOne({ email: email.toLowerCase() });
  if (existing) {
    return next(new AppError('An account with this email already exists.', 409));
  }

  const user = await User.create({
    name,
    email,
    password,
    phone,
    role: 'candidate',
  });

  // Link or create corresponding Candidate profile so self-registered candidates can apply immediately
  const existingCand = await Candidate.findOne({ email: email.toLowerCase() });
  if (existingCand && !existingCand.user) {
    existingCand.user = user._id;
    await existingCand.save();
  } else if (!existingCand) {
    await Candidate.create({
      user: user._id,
      fullName: name,
      email,
      phone,
      source: 'Portal',
    });
  }

  const token = generateToken(user._id, user.role);
  res.status(201).json({
    success: true,
    message: 'Account registered successfully.',
    data: { token, user: user.toSafeObject() },
  });
});

// POST /api/auth/login
const login = asyncHandler(async (req, res, next) => {
  const { email, password } = req.body;

  const user = await User.findOne({ email: email.toLowerCase() }).select('+password');
  if (!user || !(await user.comparePassword(password))) {
    return next(new AppError('Invalid email or password.', 401));
  }
  if (!user.isActive) {
    return next(new AppError('Your account has been deactivated. Contact an administrator.', 403));
  }

  user.lastLoginAt = new Date();
  await user.save({ validateBeforeSave: false });

  const token = generateToken(user._id, user.role);
  res.status(200).json({
    success: true,
    message: 'Logged in successfully.',
    data: { token, user: user.toSafeObject() },
  });
});

// GET /api/auth/me
const getMe = asyncHandler(async (req, res) => {
  res.status(200).json({
    success: true,
    data: { user: req.user },
  });
});

// PUT /api/auth/profile
const updateProfile = asyncHandler(async (req, res) => {
  const { name, phone, department, jobTitle } = req.body;
  const updates = {};
  if (name !== undefined && name.trim()) updates.name = name.trim();
  if (phone !== undefined) updates.phone = phone.trim();
  if (department !== undefined) updates.department = department.trim();
  if (jobTitle !== undefined) updates.jobTitle = jobTitle.trim();

  const user = await User.findByIdAndUpdate(req.user._id, updates, {
    new: true,
    runValidators: true,
  }).select('-password');

  if (req.user.role === 'candidate') {
    await Candidate.findOneAndUpdate(
      { user: req.user._id },
      { ...(updates.name ? { fullName: updates.name } : {}), ...(updates.phone !== undefined ? { phone: updates.phone } : {}) }
    );
  }

  res.status(200).json({
    success: true,
    message: 'Profile updated successfully.',
    data: { user },
  });
});

// PUT /api/auth/change-password
const changePassword = asyncHandler(async (req, res, next) => {
  const { currentPassword, newPassword } = req.body;
  const user = await User.findById(req.user._id).select('+password');

  if (!(await user.comparePassword(currentPassword))) {
    return next(new AppError('Current password is incorrect.', 400));
  }

  user.password = newPassword;
  await user.save();

  res.status(200).json({
    success: true,
    message: 'Password updated successfully.',
  });
});

module.exports = { register, login, getMe, updateProfile, changePassword };
