const Notification = require('../models/Notification');
const User = require('../models/User');

const createNotification = async ({ recipient, type, title, message, relatedModel = '', relatedId = null }) => {
  if (!recipient) return null;
  try {
    return await Notification.create({
      recipient,
      type,
      title,
      message,
      relatedModel,
      relatedId,
    });
  } catch (err) {
    console.error('Notification creation error:', err.message);
    return null;
  }
};

const notifyStaff = async ({ type, title, message, relatedModel = '', relatedId = null }) => {
  try {
    const staff = await User.find({ role: { $in: ['admin', 'recruiter'] }, isActive: true }).select('_id');
    if (!staff.length) return;
    await Notification.insertMany(
      staff.map((u) => ({
        recipient: u._id,
        type,
        title,
        message,
        relatedModel,
        relatedId,
      }))
    );
  } catch (err) {
    console.error('Staff notification error:', err.message);
  }
};

module.exports = { createNotification, notifyStaff };
