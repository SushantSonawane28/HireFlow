import React, { useCallback, useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Briefcase, FileSpreadsheet, CalendarClock, UserCircle2, Search, MapPin, Upload, Video, Send } from 'lucide-react';
import { jobService } from '../services/jobService';
import { candidateService } from '../services/candidateService';
import { applicationService } from '../services/applicationService';
import { interviewService } from '../services/interviewService';
import { useToast } from '../context/ToastContext';
import useDebounce from '../hooks/useDebounce';
import Badge from '../components/Badge';
import Modal from '../components/Modal';
import EmptyState from '../components/EmptyState';
import { getAssetUrl } from '../utils/constants';
import { formatDate, formatDateTime, formatSalaryINR, getErrorMessage } from '../utils/formatters';

export default function CandidatePortal() {
  const { addToast } = useToast();
  const [searchParams] = useSearchParams();
  const [tab, setTab] = useState('jobs');

  const [jobs, setJobs] = useState([]);
  const [applications, setApplications] = useState([]);
  const [interviews, setInterviews] = useState([]);
  const [profile, setProfile] = useState(null);
  const [skillsText, setSkillsText] = useState('');
  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [loading, setLoading] = useState(true);

  const [applyJob, setApplyJob] = useState(null);
  const [coverNote, setCoverNote] = useState('');
  const [applyResume, setApplyResume] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const debouncedSearch = useDebounce(search, 300);

  const loadAll = useCallback(async () => {
    setLoading(true);
    try {
      const [jobsRes, appsRes, ivRes, profRes] = await Promise.all([
        jobService.list({ search: debouncedSearch, limit: 30 }),
        applicationService.list(),
        interviewService.list(),
        candidateService.getMe(),
      ]);
      setJobs(jobsRes.data.jobs);
      setApplications(appsRes.data.applications);
      setInterviews(ivRes.data.interviews);
      setProfile(profRes.data.candidate);
      setSkillsText((profRes.data.candidate?.skills || []).join(', '));
    } catch (err) {
      addToast(getErrorMessage(err), 'error');
    } finally {
      setLoading(false);
    }
  }, [debouncedSearch, addToast]);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const appliedJobIds = new Set(applications.map((a) => a.job?._id || a.job));

  const handleApply = async (e) => {
    e.preventDefault();
    if (!applyJob) return;
    setSubmitting(true);
    try {
      await applicationService.apply({ job: applyJob._id, coverNote, resume: applyResume });
      addToast(`Applied for ${applyJob.title}!`);
      setApplyJob(null);
      setCoverNote('');
      setApplyResume(null);
      loadAll();
    } catch (err) {
      addToast(getErrorMessage(err), 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await candidateService.updateMe({
        ...profile,
        skills: skillsText.split(',').map((s) => s.trim()).filter(Boolean),
      });
      setProfile(res.data.candidate);
      addToast('Candidate profile updated.');
    } catch (err) {
      addToast(getErrorMessage(err), 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleResumeUpload = async (file) => {
    if (!file) return;
    try {
      const res = await candidateService.uploadMyResume(file);
      setProfile(res.data.candidate);
      addToast('Resume uploaded successfully.');
    } catch (err) {
      addToast(getErrorMessage(err), 'error');
    }
  };

  const tabs = [
    { id: 'jobs', label: `Open Jobs (${jobs.length})`, icon: Briefcase },
    { id: 'applications', label: `My Applications (${applications.length})`, icon: FileSpreadsheet },
    { id: 'interviews', label: `My Interviews (${interviews.length})`, icon: CalendarClock },
    { id: 'profile', label: 'My Profile', icon: UserCircle2 },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">Candidate Portal</h1>
        <p className="mt-1 text-sm text-slate-500">Explore open roles, apply with your resume, and track every stage live.</p>
      </div>

      <div className="flex flex-wrap gap-2 border-b border-slate-200 pb-3">
        {tabs.map((t) => {
          const Icon = t.icon;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-xs font-semibold transition ${
                tab === t.id
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
              }`}
            >
              <Icon className="h-4 w-4" /> {t.label}
            </button>
          );
        })}
      </div>

      {loading ? (
        <div className="card h-56 animate-pulse bg-slate-100" />
      ) : tab === 'jobs' ? (
        <div className="space-y-4">
          <div className="relative max-w-md">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input className="input pl-9" placeholder="Search role, skill, or location..." value={search} onChange={(e) => setSearch(e.target.value)} />
          </div>
          {jobs.length === 0 ? (
            <EmptyState icon={Briefcase} title="No open roles right now" description="Check back soon for new openings." />
          ) : (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {jobs.map((job) => {
                const applied = appliedJobIds.has(job._id);
                return (
                  <div key={job._id} className="card flex flex-col justify-between p-5">
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <Link to={`/jobs/${job._id}`} className="text-base font-semibold text-slate-900 hover:text-indigo-600">
                          {job.title}
                        </Link>
                        <span className="rounded bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600">{job.employmentType}</span>
                      </div>
                      <p className="mt-1 text-xs text-slate-500">{job.department} • <MapPin className="inline h-3 w-3" /> {job.location}</p>
                      <p className="mt-2 line-clamp-2 text-xs text-slate-600">{job.description}</p>
                      <div className="mt-3 flex flex-wrap gap-1.5">
                        {(job.requiredSkills || []).slice(0, 4).map((s) => (
                          <span key={s} className="rounded bg-indigo-50 px-2 py-0.5 text-[11px] font-medium text-indigo-700">{s}</span>
                        ))}
                      </div>
                    </div>
                    <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3">
                      <span className="text-xs font-semibold text-slate-800">{formatSalaryINR(job.salaryRange)}</span>
                      <div className="flex gap-2">
                        <Link to={`/jobs/${job._id}`} className="btn-secondary px-3 py-1.5 text-xs">Details</Link>
                        {applied ? (
                          <span className="rounded-lg bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-700">Applied</span>
                        ) : (
                          <button type="button" className="btn-primary px-3 py-1.5 text-xs" onClick={() => setApplyJob(job)}>
                            <Send className="h-3.5 w-3.5" /> Apply
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      ) : tab === 'applications' ? (
        applications.length === 0 ? (
          <EmptyState icon={FileSpreadsheet} title="No applications submitted" description="Browse open jobs and submit your first application." />
        ) : (
          <div className="card divide-y divide-slate-100 overflow-hidden">
            {applications.map((a) => (
              <div key={a._id} className="flex flex-wrap items-center justify-between gap-3 px-5 py-4">
                <div>
                  <p className="text-sm font-semibold text-slate-900">{a.job?.title || 'Archived Role'}</p>
                  <p className="text-xs text-slate-500">{a.job?.department} • Applied {formatDate(a.appliedAt)}</p>
                </div>
                <Badge label={a.status} />
              </div>
            ))}
          </div>
        )
      ) : tab === 'interviews' ? (
        interviews.length === 0 ? (
          <EmptyState icon={CalendarClock} title="No interviews scheduled yet" description="Scheduled Technical, HR, or Managerial rounds appear here." />
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {interviews.map((iv) => (
              <div key={iv._id} className="card p-5">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-sm font-semibold text-slate-900">{iv.job?.title}</p>
                    <p className="text-xs text-slate-500">{formatDateTime(iv.scheduledAt)}</p>
                  </div>
                  <div className="flex gap-1.5">
                    <Badge label={iv.type} />
                    <Badge label={iv.status} />
                  </div>
                </div>
                <p className="mt-2 text-xs text-slate-600">Interviewer: {iv.interviewerName}</p>
                {iv.meetingLink && (
                  <a href={iv.meetingLink} target="_blank" rel="noreferrer" className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-600 hover:underline">
                    <Video className="h-3.5 w-3.5" /> Join Interview Link
                  </a>
                )}
              </div>
            ))}
          </div>
        )
      ) : (
        profile && (
          <form onSubmit={handleSaveProfile} className="card max-w-3xl space-y-4 p-6">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
              <div>
                <h2 className="text-base font-semibold text-slate-900">Your Candidate Profile</h2>
                <p className="text-xs text-slate-500">Keep skills and resume updated for better job matches.</p>
              </div>
              <label className="btn-secondary cursor-pointer text-xs">
                <Upload className="h-3.5 w-3.5" /> Upload Resume
                <input type="file" accept=".pdf,.doc,.docx" className="hidden" onChange={(e) => handleResumeUpload(e.target.files?.[0])} />
              </label>
            </div>
            {profile.resume?.url && (
              <p className="text-xs text-emerald-700">
                Current resume:{' '}
                <a href={getAssetUrl(profile.resume.url)} target="_blank" rel="noreferrer" className="font-semibold underline">
                  {profile.resume.originalName}
                </a>
              </p>
            )}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="label">Full Name</label>
                <input className="input" value={profile.fullName || ''} onChange={(e) => setProfile((p) => ({ ...p, fullName: e.target.value }))} />
              </div>
              <div>
                <label className="label">Phone</label>
                <input className="input" value={profile.phone || ''} onChange={(e) => setProfile((p) => ({ ...p, phone: e.target.value }))} />
              </div>
              <div>
                <label className="label">Location</label>
                <input className="input" value={profile.location || ''} onChange={(e) => setProfile((p) => ({ ...p, location: e.target.value }))} />
              </div>
              <div>
                <label className="label">Experience (Years)</label>
                <input className="input" type="number" step="0.5" min="0" value={profile.experienceYears ?? 0} onChange={(e) => setProfile((p) => ({ ...p, experienceYears: e.target.value }))} />
              </div>
              <div>
                <label className="label">Current Title</label>
                <input className="input" value={profile.currentTitle || ''} onChange={(e) => setProfile((p) => ({ ...p, currentTitle: e.target.value }))} />
              </div>
              <div>
                <label className="label">Education</label>
                <input className="input" value={profile.education || ''} onChange={(e) => setProfile((p) => ({ ...p, education: e.target.value }))} />
              </div>
              <div className="sm:col-span-2">
                <label className="label">Skills (comma-separated)</label>
                <input className="input" value={skillsText} onChange={(e) => setSkillsText(e.target.value)} />
              </div>
              <div className="sm:col-span-2">
                <label className="label">Summary</label>
                <textarea className="input min-h-[80px]" value={profile.summary || ''} onChange={(e) => setProfile((p) => ({ ...p, summary: e.target.value }))} />
              </div>
            </div>
            <div className="flex justify-end">
              <button type="submit" className="btn-primary" disabled={submitting}>
                {submitting ? 'Saving...' : 'Save Profile'}
              </button>
            </div>
          </form>
        )
      )}

      <Modal open={Boolean(applyJob)} onClose={() => setApplyJob(null)} title={applyJob ? `Apply for ${applyJob.title}` : ''} size="md">
        <form onSubmit={handleApply} className="space-y-4">
          <div>
            <label className="label">Resume (PDF/DOC/DOCX — optional if uploaded in profile)</label>
            <input
              type="file"
              accept=".pdf,.doc,.docx"
              onChange={(e) => setApplyResume(e.target.files?.[0] || null)}
              className="block w-full text-xs text-slate-600 file:mr-3 file:rounded-lg file:border-0 file:bg-indigo-50 file:px-3 file:py-2 file:text-xs file:font-medium file:text-indigo-700"
            />
          </div>
          <div>
            <label className="label">Cover Note</label>
            <textarea className="input min-h-[95px]" value={coverNote} onChange={(e) => setCoverNote(e.target.value)} placeholder="Share a quick note about your relevant experience..." />
          </div>
          <div className="flex justify-end gap-2">
            <button type="button" className="btn-secondary" onClick={() => setApplyJob(null)}>Cancel</button>
            <button type="submit" className="btn-primary" disabled={submitting}>
              {submitting ? 'Submitting...' : 'Submit Application'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
