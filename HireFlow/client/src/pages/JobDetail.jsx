import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, MapPin, Clock, Users, Calendar, Send } from 'lucide-react';
import { jobService } from '../services/jobService';
import { applicationService } from '../services/applicationService';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import Badge from '../components/Badge';
import ErrorState from '../components/ErrorState';
import Modal from '../components/Modal';
import { formatDate, formatSalaryINR, getErrorMessage } from '../utils/formatters';

export default function JobDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const { addToast } = useToast();
  const navigate = useNavigate();

  const [job, setJob] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [applyOpen, setApplyOpen] = useState(false);
  const [coverNote, setCoverNote] = useState('');
  const [resume, setResume] = useState(null);
  const [applying, setApplying] = useState(false);

  const loadJob = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await jobService.get(id);
      setJob(res.data.job);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadJob();
  }, [id]);

  const handleApply = async (e) => {
    e.preventDefault();
    setApplying(true);
    try {
      await applicationService.apply({ job: job._id, coverNote, resume });
      addToast('Application submitted successfully!');
      setApplyOpen(false);
      navigate('/portal');
    } catch (err) {
      addToast(getErrorMessage(err), 'error');
    } finally {
      setApplying(false);
    }
  };

  if (loading) {
    return <div className="card h-64 animate-pulse bg-slate-100" />;
  }
  if (error || !job) return <ErrorState message={error} onRetry={loadJob} />;

  return (
    <div className="space-y-6">
      <Link
        to={user?.role === 'candidate' ? '/portal' : '/jobs'}
        className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-indigo-600"
      >
        <ArrowLeft className="h-4 w-4" /> Back to jobs
      </Link>

      <div className="card p-6">
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-100 pb-5">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-2xl font-bold text-slate-900">{job.title}</h1>
              <Badge label={job.status} />
            </div>
            <p className="mt-1 text-sm text-slate-500">{job.department}</p>
            <div className="mt-3 flex flex-wrap gap-4 text-xs text-slate-600">
              <span className="inline-flex items-center gap-1"><MapPin className="h-3.5 w-3.5" /> {job.location}</span>
              <span className="inline-flex items-center gap-1"><Clock className="h-3.5 w-3.5" /> {job.employmentType} • {job.experience}</span>
              <span className="inline-flex items-center gap-1"><Users className="h-3.5 w-3.5" /> {job.applicantsCount || 0} applicants</span>
              <span className="inline-flex items-center gap-1"><Calendar className="h-3.5 w-3.5" /> Deadline: {formatDate(job.deadline)}</span>
            </div>
          </div>

          <div className="text-left sm:text-right">
            <p className="text-xs text-slate-500">Compensation Range</p>
            <p className="text-lg font-bold text-slate-900">{formatSalaryINR(job.salaryRange)}</p>
            {user?.role === 'candidate' && job.status === 'published' && (
              <button type="button" className="btn-primary mt-3" onClick={() => setApplyOpen(true)}>
                <Send className="h-4 w-4" /> Apply Now
              </button>
            )}
          </div>
        </div>

        <div className="mt-5 space-y-5">
          <div>
            <h3 className="text-sm font-semibold text-slate-900">Job Description</h3>
            <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-slate-600">
              {job.description}
            </p>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-slate-900">Required Skills</h3>
            <div className="mt-2 flex flex-wrap gap-2">
              {(job.requiredSkills || []).map((skill) => (
                <span key={skill} className="rounded-lg border border-indigo-100 bg-indigo-50 px-2.5 py-1 text-xs font-medium text-indigo-700">
                  {skill}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>

      <Modal open={applyOpen} onClose={() => setApplyOpen(false)} title={`Apply for ${job.title}`} size="md">
        <form onSubmit={handleApply} className="space-y-4">
          <div>
            <label className="label">Attach Resume (optional if already saved on profile)</label>
            <input
              type="file"
              accept=".pdf,.doc,.docx"
              onChange={(e) => setResume(e.target.files?.[0] || null)}
              className="block w-full text-xs text-slate-600 file:mr-3 file:rounded-lg file:border-0 file:bg-indigo-50 file:px-3 file:py-2 file:text-xs file:font-medium file:text-indigo-700"
            />
          </div>
          <div>
            <label className="label">Cover Note</label>
            <textarea
              className="input min-h-[100px]"
              value={coverNote}
              onChange={(e) => setCoverNote(e.target.value)}
              placeholder="Briefly share why you're a strong fit for this role..."
            />
          </div>
          <div className="flex justify-end gap-2">
            <button type="button" className="btn-secondary" onClick={() => setApplyOpen(false)}>Cancel</button>
            <button type="submit" className="btn-primary" disabled={applying}>
              {applying ? 'Submitting...' : 'Submit Application'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
