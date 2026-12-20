import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Mail, Phone, MapPin, FileText, Briefcase, CalendarClock } from 'lucide-react';
import { candidateService } from '../services/candidateService';
import Badge from '../components/Badge';
import ErrorState from '../components/ErrorState';
import { getAssetUrl } from '../utils/constants';
import { formatDate, formatDateTime, getErrorMessage, getInitials } from '../utils/formatters';

export default function CandidateDetail() {
  const { id } = useParams();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await candidateService.get(id);
      setData(res.data);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, [id]);

  if (loading) return <div className="card h-64 animate-pulse bg-slate-100" />;
  if (error || !data?.candidate) return <ErrorState message={error} onRetry={load} />;

  const { candidate: c, applications, interviews } = data;

  return (
    <div className="space-y-6">
      <Link to="/candidates" className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-indigo-600">
        <ArrowLeft className="h-4 w-4" /> Back to candidates
      </Link>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="card p-6 lg:col-span-1">
          <div className="flex items-center gap-3">
            <div className="flex h-14 w-14 items-center justify-center rounded-full bg-indigo-100 text-lg font-bold text-indigo-700">
              {getInitials(c.fullName)}
            </div>
            <div>
              <h1 className="text-lg font-bold text-slate-900">{c.fullName}</h1>
              <p className="text-xs text-slate-500">{c.currentTitle || 'Candidate'} {c.currentCompany ? `at ${c.currentCompany}` : ''}</p>
            </div>
          </div>

          <div className="mt-5 space-y-2.5 border-t border-slate-100 pt-4 text-xs text-slate-600">
            <p className="flex items-center gap-2"><Mail className="h-4 w-4 text-slate-400" /> {c.email}</p>
            {c.phone && <p className="flex items-center gap-2"><Phone className="h-4 w-4 text-slate-400" /> {c.phone}</p>}
            {c.location && <p className="flex items-center gap-2"><MapPin className="h-4 w-4 text-slate-400" /> {c.location}</p>}
            <p><strong className="text-slate-700">Experience:</strong> {c.experienceYears} years</p>
            {c.education && <p><strong className="text-slate-700">Education:</strong> {c.education}</p>}
            <p><strong className="text-slate-700">Source:</strong> {c.source}</p>
          </div>

          {c.resume?.url && (
            <a
              href={getAssetUrl(c.resume.url)}
              target="_blank"
              rel="noreferrer"
              className="btn-secondary mt-5 w-full"
            >
              <FileText className="h-4 w-4" /> Open Resume ({c.resume.originalName || 'PDF'})
            </a>
          )}

          <div className="mt-5 border-t border-slate-100 pt-4">
            <h3 className="text-xs font-semibold uppercase tracking-wide text-slate-500">Skills</h3>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {(c.skills || []).map((s) => (
                <span key={s} className="rounded-md bg-indigo-50 px-2 py-0.5 text-xs font-medium text-indigo-700">{s}</span>
              ))}
            </div>
          </div>

          {c.summary && (
            <div className="mt-5 border-t border-slate-100 pt-4">
              <h3 className="text-xs font-semibold uppercase tracking-wide text-slate-500">Summary</h3>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-600">{c.summary}</p>
            </div>
          )}
        </div>

        <div className="space-y-6 lg:col-span-2">
          <div className="card p-5">
            <div className="mb-4 flex items-center gap-2">
              <Briefcase className="h-4 w-4 text-indigo-600" />
              <h2 className="text-sm font-semibold text-slate-900">Application History ({applications.length})</h2>
            </div>
            {applications.length === 0 ? (
              <p className="text-xs text-slate-500">No job applications recorded yet.</p>
            ) : (
              <div className="space-y-3">
                {applications.map((a) => (
                  <div key={a._id} className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-100 bg-slate-50 p-3.5">
                    <div>
                      <p className="text-sm font-semibold text-slate-900">{a.job?.title || 'Archived Role'}</p>
                      <p className="text-xs text-slate-500">
                        {a.job?.department} • Applied {formatDate(a.appliedAt)} • Skill match: {a.matchScore ?? 0}%
                      </p>
                    </div>
                    <Badge label={a.status} />
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="card p-5">
            <div className="mb-4 flex items-center gap-2">
              <CalendarClock className="h-4 w-4 text-indigo-600" />
              <h2 className="text-sm font-semibold text-slate-900">Interviews ({interviews.length})</h2>
            </div>
            {interviews.length === 0 ? (
              <p className="text-xs text-slate-500">No interviews scheduled yet.</p>
            ) : (
              <div className="space-y-3">
                {interviews.map((iv) => (
                  <div key={iv._id} className="rounded-lg border border-slate-100 bg-slate-50 p-3.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="text-sm font-semibold text-slate-900">{iv.job?.title} — {iv.type}</p>
                      <Badge label={iv.status} />
                    </div>
                    <p className="mt-1 text-xs text-slate-500">
                      {formatDateTime(iv.scheduledAt)} • Interviewer: {iv.interviewerName}
                    </p>
                    {iv.feedback?.rating && (
                      <p className="mt-2 text-xs text-slate-700">
                        <strong>Feedback ({iv.feedback.rating}/5 • {iv.feedback.recommendation}):</strong> {iv.feedback.strengths}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
