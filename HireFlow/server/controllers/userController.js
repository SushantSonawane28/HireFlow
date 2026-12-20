const User = require('../models/User');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');

// GET /api/users (Admin)
const getUsers = asyncHandler(async (req, res) => {
  const { search = '', role = '' } = req.query;
  const query = {};
  if (role && role !== 'all') query.role = role;
  if (search.trim()) {
    const regex = new RegExp(search.trim(), 'i');
    query.$or = [{ name: regex }, { email: regex }, { department: regex }];
  }
  const users = await User.find(query).select('-password').sort({ createdAt: -1 }).lean();
  res.status(200).json({ success: true, data: { users } });
});

// PATCH /api/users/:id/role (Admin)
const updateUserRole = asyncHandler(async (req, res, next) => {
  const { role } = req.body;
  if (!['admin', 'recruiter', 'candidate'].includes(role)) {
    return next(new AppError('Invalid role selected.', 400));
  }
  if (String(req.params.id) === String(req.user._id) && role !== 'admin') {
    return next(new AppError('You cannot remove your own admin access.', 400));
  }

  const user = await User.findByIdAndUpdate(
    req.params.id,
    { role },
    { new: true, runValidators: true }
  ).select('-password');
  if (!user) return next(new AppError('User not found.', 404));

  res.status(200).json({
    success: true,
    message: `Role updated to ${role}.`,
    data: { user },
  });
});

// PATCH /api/users/:id/status (Admin)
const toggleUserStatus = asyncHandler(async (req, res, next) => {
  if (String(req.params.id) === String(req.user._id)) {
    return next(new AppError('You cannot deactivate your own account.', 400));
  }
  const user = await User.findById(req.params.id).select('-password');
  if (!user) return next(new AppError('User not found.', 404));

  user.isActive = typeof req.body.isActive === 'boolean' ? req.body.isActive : !user.isActive;
  await user.save({ validateBeforeSave: false });

  res.status(200).json({
    success: true,
    message: user.isActive ? 'User account activated.' : 'User account deactivated.',
    data: { user },
  });
});

module.exports = { getUsers, updateUserRole, toggleUserStatus };
