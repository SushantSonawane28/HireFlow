const mongoose = require('mongoose');

const feedbackSchema = new mongoose.Schema(
  {
    rating: { type: Number, min: 1, max: 5, default: null },
    strengths: { type: String, trim: true, default: '' },
    concerns: { type: String, trim: true, default: '' },
    recommendation: {
      type: String,
      enum: ['Strong Hire', 'Hire', 'Hold', 'No Hire', ''],
      default: '',
    },
    notes: { type: String, trim: true, default: '' },
    submittedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
    submittedAt: { type: Date, default: null },
  },
  { _id: false }
);

const interviewSchema = new mongoose.Schema(
  {
    application: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Application',
      default: null,
    },
    candidate: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Candidate',
      required: [true, 'Candidate is required'],
    },
    job: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Job',
      required: [true, 'Job is required'],
    },
    scheduledAt: {
      type: Date,
      required: [true, 'Interview date and time are required'],
    },
    durationMinutes: {
      type: Number,
      default: 45,
      min: 15,
      max: 240,
    },
    type: {
      type: String,
      enum: ['Technical', 'HR', 'Managerial'],
      default: 'Technical',
    },
    interviewerName: {
      type: String,
      required: [true, 'Interviewer name is required'],
      trim: true,
    },
    interviewerEmail: {
      type: String,
      trim: true,
      lowercase: true,
      default: '',
    },
    meetingLink: {
      type: String,
      trim: true,
      default: '',
    },
    notes: {
      type: String,
      trim: true,
      default: '',
    },
    status: {
      type: String,
      enum: ['scheduled', 'rescheduled', 'completed', 'cancelled'],
      default: 'scheduled',
    },
    feedback: {
      type: feedbackSchema,
      default: () => ({}),
    },
    scheduledBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
  },
  { timestamps: true }
);

interviewSchema.index({ scheduledAt: 1, status: 1 });
interviewSchema.index({ candidate: 1 });
interviewSchema.index({ job: 1 });

module.exports = mongoose.model('Interview', interviewSchema);
